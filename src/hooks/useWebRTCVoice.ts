import { useState, useEffect, useRef } from "react";
import { 
  db 
} from "../firebase";
import { 
  doc, 
  setDoc, 
  deleteDoc, 
  updateDoc, 
  collection, 
  onSnapshot, 
  arrayUnion,
  query,
  where
} from "firebase/firestore";
import { UserProfile } from "../types";

export interface VoicePeerInfo {
  uid: string;
  name: string;
  photoURL: string;
  isMuted: boolean;
  joinedAt: string;
  isSpeaking?: boolean;
}

export function useWebRTCVoice(
  activeRoomId: string | null,
  userProfile: UserProfile | null,
  onNotify: (msg: string, type: "success" | "error" | "info" | "warning") => void
) {
  const [isVoiceConnected, setIsVoiceConnected] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [voiceVolume, setVoiceVolume] = useState<number>(0);
  const [voicePeers, setVoicePeers] = useState<VoicePeerInfo[]>([]);

  const localStreamRef = useRef<MediaStream | null>(null);
  const peerConnectionsRef = useRef<Map<string, RTCPeerConnection>>(new Map());
  const audioElementsRef = useRef<Map<string, HTMLAudioElement>>(new Map());
  const signalingListenersRef = useRef<Map<string, () => void>>(new Map());
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameIdRef = useRef<number | null>(null);

  // Clean values on activeRoomId changes
  useEffect(() => {
    return () => {
      cleanupAllVoice();
    };
  }, [activeRoomId]);

  // Handle local microphone volume analysis (Real-time meter)
  useEffect(() => {
    if (isVoiceConnected && !isMuted && localStreamRef.current) {
      try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioContextClass) {
          const audioContext = new AudioContextClass();
          audioContextRef.current = audioContext;
          const source = audioContext.createMediaStreamSource(localStreamRef.current);
          const analyser = audioContext.createAnalyser();
          analyser.fftSize = 256;
          source.connect(analyser);
          analyserRef.current = analyser;

          const bufferLength = analyser.frequencyBinCount;
          const dataArray = new Uint8Array(bufferLength);

          const checkVolume = () => {
            if (!analyserRef.current) return;
            analyserRef.current.getByteFrequencyData(dataArray);
            let sum = 0;
            for (let i = 0; i < bufferLength; i++) {
              sum += dataArray[i];
            }
            const average = sum / bufferLength;
            // Normalise/scale average to a value between 0 and 100
            const calculatedVol = Math.min(100, Math.floor(average * 2.5));
            setVoiceVolume(calculatedVol);
            animationFrameIdRef.current = requestAnimationFrame(checkVolume);
          };
          animationFrameIdRef.current = requestAnimationFrame(checkVolume);
        }
      } catch (err) {
        console.warn("Could not construct Web Audio analyser context", err);
      }
    } else {
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current);
        animationFrameIdRef.current = null;
      }
      if (audioContextRef.current) {
        audioContextRef.current.close().catch(() => {});
        audioContextRef.current = null;
      }
      setVoiceVolume(0);
    }

    return () => {
      if (animationFrameIdRef.current) {
        cancelAnimationFrame(animationFrameIdRef.current);
        animationFrameIdRef.current = null;
      }
      if (audioContextRef.current) {
        audioContextRef.current.close().catch(() => {});
        audioContextRef.current = null;
      }
    };
  }, [isVoiceConnected, isMuted]);

  // Synchronise mute status with Firestore
  useEffect(() => {
    if (isVoiceConnected && activeRoomId && userProfile) {
      const presenceRef = doc(db, "games", activeRoomId, "voice_peers", userProfile.uid);
      updateDoc(presenceRef, { isMuted }).catch(() => {});
    }
  }, [isMuted, isVoiceConnected, activeRoomId, userProfile]);

  // Monitor room voice presence and construct connections
  useEffect(() => {
    if (!isVoiceConnected || !activeRoomId || !userProfile) {
      setVoicePeers([]);
      return;
    }

    const peersCollectionRef = collection(db, "games", activeRoomId, "voice_peers");
    
    const unsubscribePeers = onSnapshot(peersCollectionRef, (snapshot) => {
      const currentPeers: VoicePeerInfo[] = [];
      snapshot.forEach((docSnap) => {
        const peer = docSnap.data() as VoicePeerInfo;
        if (peer && peer.uid && peer.uid !== userProfile.uid) {
          currentPeers.push(peer);
        }
      });
      
      setVoicePeers(currentPeers);

      // Handle setup of peer connections to WebRTC peers
      currentPeers.forEach((peer) => {
        if (!peerConnectionsRef.current.has(peer.uid)) {
          setupPeerConnection(peer);
        }
      });

      // Cleanup disconnected peers
      peerConnectionsRef.current.forEach((_, peerUid) => {
        const stillInRoom = currentPeers.some(p => p.uid === peerUid);
        if (!stillInRoom) {
          removePeerConnection(peerUid);
        }
      });
    }, (err) => {
      console.error("Voice presence watch error:", err);
    });

    return () => {
      unsubscribePeers();
    };
  }, [isVoiceConnected, activeRoomId, userProfile]);

  // Play incoming remote audio stream
  const playRemoteStream = (peerId: string, stream: MediaStream) => {
    let audio = audioElementsRef.current.get(peerId);
    if (!audio) {
      audio = document.createElement("audio");
      audio.id = `audio-peer-voice-${peerId}`;
      audio.autoplay = true;
      audio.style.display = "none";
      // Let's prevent local loop-backs
      audio.muted = false; 
      document.body.appendChild(audio);
      audioElementsRef.current.set(peerId, audio);
    }
    audio.srcObject = stream;
    audio.play().catch(e => console.warn(`Could not autoplay audio stream for peer ${peerId}:`, e));
  };

  const removePeerConnection = (peerUid: string) => {
    // 1. Close RTCPeerConnection
    const pc = peerConnectionsRef.current.get(peerUid);
    if (pc) {
      pc.close();
      peerConnectionsRef.current.delete(peerUid);
    }

    // 2. Stop audio player
    const audio = audioElementsRef.current.get(peerUid);
    if (audio) {
      audio.pause();
      audio.srcObject = null;
      audio.remove();
      audioElementsRef.current.delete(peerUid);
    }

    // 3. Remove signalling listeners
    const unsubscribe = signalingListenersRef.current.get(peerUid);
    if (unsubscribe) {
      unsubscribe();
      signalingListenersRef.current.delete(peerUid);
    }

    // 4. Delete stale Firestore signalling document (only if we are the Offerer)
    if (activeRoomId && userProfile) {
      const isOfferer = userProfile.uid < peerUid;
      if (isOfferer) {
        const signId = `${userProfile.uid}_to_${peerUid}`;
        const signalingDocRef = doc(db, "games", activeRoomId, "voice_signaling", signId);
        deleteDoc(signalingDocRef).catch(() => {});
      }
    }
  };

  const setupPeerConnection = async (peer: VoicePeerInfo) => {
    if (!activeRoomId || !userProfile || !localStreamRef.current) return;

    const myUid = userProfile.uid;
    const peerUid = peer.uid;
    const isOfferer = myUid < peerUid;
    const signalingId = isOfferer ? `${myUid}_to_${peerUid}` : `${peerUid}_to_${myUid}`;
    
    const configuration = {
      iceServers: [
        { urls: "stun:stun.l.google.com:19302" },
        { urls: "stun:stun1.l.google.com:19302" },
        { urls: "stun:stun2.l.google.com:19302" }
      ]
    };

    const pc = new RTCPeerConnection(configuration);
    peerConnectionsRef.current.set(peerUid, pc);

    // Add local mic track to peer connection
    localStreamRef.current.getTracks().forEach((track) => {
      if (localStreamRef.current) {
        pc.addTrack(track, localStreamRef.current);
      }
    });

    const signalingDocRef = doc(db, "games", activeRoomId, "voice_signaling", signalingId);

    // ICE Candidate publishing
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        if (isOfferer) {
          updateDoc(signalingDocRef, {
            alice_candidates: arrayUnion(event.candidate.toJSON())
          }).catch(() => {});
        } else {
          updateDoc(signalingDocRef, {
            bob_candidates: arrayUnion(event.candidate.toJSON())
          }).catch(() => {});
        }
      }
    };

    // Track remote stream insertion
    pc.ontrack = (event) => {
      const incomingStream = event.streams[0];
      if (incomingStream) {
        playRemoteStream(peerUid, incomingStream);
      }
    };

    if (isOfferer) {
      // Create initial WebRTC offer
      try {
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);

        await setDoc(signalingDocRef, {
          offererUid: myUid,
          receiverUid: peerUid,
          offer: { sdp: offer.sdp, type: offer.type },
          alice_candidates: [],
          bob_candidates: []
        }, { merge: true });

        // Listen for receiver's reply
        const unsub = onSnapshot(signalingDocRef, async (snap) => {
          if (!snap.exists()) return;
          const data = snap.data();
          
          // Set remote answer
          if (data.answer && !pc.currentRemoteDescription) {
            await pc.setRemoteDescription(new RTCSessionDescription(data.answer));
          }

          // Process other user's Candidates
          if (data.bob_candidates && pc.currentRemoteDescription) {
            for (const cand of data.bob_candidates) {
              try {
                await pc.addIceCandidate(new RTCIceCandidate(cand));
              } catch (e) {
                // Silently swallow peer sync edge-cases
              }
            }
          }
        });
        signalingListenersRef.current.set(peerUid, unsub);
      } catch (err) {
        console.error("WebRTC caller connection failed:", err);
      }
    } else {
      // Receivers (answerers) listen to offer
      const unsub = onSnapshot(signalingDocRef, async (snap) => {
        if (!snap.exists()) return;
        const data = snap.data();

        // 1. Process offer & reply with answer
        if (data.offer && !pc.currentRemoteDescription) {
          try {
            await pc.setRemoteDescription(new RTCSessionDescription(data.offer));
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);

            await updateDoc(signalingDocRef, {
              answer: { sdp: answer.sdp, type: answer.type }
            });
          } catch (err) {
            console.error("Failed acknowledging offer:", err);
          }
        }

        // 2. Add candidates written by Offerer
        if (data.alice_candidates && pc.currentRemoteDescription) {
          for (const cand of data.alice_candidates) {
            try {
              await pc.addIceCandidate(new RTCIceCandidate(cand));
            } catch (e) {
              // Silently swallow peer sync edge-cases
            }
          }
        }
      });
      signalingListenersRef.current.set(peerUid, unsub);
    }
  };

  const joinVoice = async () => {
    if (!activeRoomId || !userProfile) {
      onNotify("Необхідно спочатку увійти в кімнату мультиплеєра.", "warning");
      return;
    }

    try {
      // 1. Trigger micro access
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      localStreamRef.current = stream;

      // 2. Save voice profile presence document
      const presenceRef = doc(db, "games", activeRoomId, "voice_peers", userProfile.uid);
      await setDoc(presenceRef, {
        uid: userProfile.uid,
        name: userProfile.displayName || "Геймер",
        photoURL: userProfile.photoURL || `https://api.dicebear.com/7.x/bottts/svg?seed=${userProfile.uid}`,
        isMuted: false,
        joinedAt: new Date().toISOString()
      });

      setIsVoiceConnected(true);
      setIsMuted(false);
      onNotify("Голосовий чат увімкнено! Вас чують інші гравці кімнати.", "success");
    } catch (err: any) {
      console.error("Microphone capture failed:", err);
      onNotify("Не вдалося отримати доступ до мікрофона. Надайте дозвіл у браузері.", "error");
    }
  };

  const leaveVoice = async () => {
    cleanupAllVoice();
    setIsVoiceConnected(false);
    onNotify("Ви вийшли з голосового зв'язку.", "info");
  };

  const toggleMute = () => {
    const nextMute = !isMuted;
    setIsMuted(nextMute);

    if (localStreamRef.current) {
      localStreamRef.current.getAudioTracks().forEach((track) => {
        track.enabled = !nextMute;
      });
    }
    
    onNotify(nextMute ? "Мікрофон вимкнено (Вимк. звук)" : "Мікрофон увімкнено!", "info");
  };

  const cleanupAllVoice = () => {
    // 1. Clear presence doc in database
    if (activeRoomId && userProfile) {
      const presenceRef = doc(db, "games", activeRoomId, "voice_peers", userProfile.uid);
      deleteDoc(presenceRef).catch(() => {});
    }

    // 2. Stop local tracks
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());
      localStreamRef.current = null;
    }

    // 3. Close peer connections
    peerConnectionsRef.current.forEach((pc) => pc.close());
    peerConnectionsRef.current.clear();

    // 4. Remove remote audio nodes
    audioElementsRef.current.forEach((el) => {
      el.pause();
      el.srcObject = null;
      el.remove();
    });
    audioElementsRef.current.clear();

    // 5. Unsubscribe from signaling docs
    signalingListenersRef.current.forEach((unsub) => unsub());
    signalingListenersRef.current.clear();

    // 6. Reset visual states
    setVoiceVolume(0);
    setVoicePeers([]);
  };

  return {
    isVoiceConnected,
    isMuted,
    voiceVolume,
    voicePeers,
    joinVoice,
    leaveVoice,
    toggleMute
  };
}
