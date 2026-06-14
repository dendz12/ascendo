// Global Audio & Speech Synthesis Queue helper to prevent audio overlaps

type QueueItem = 
  | { type: "audio"; url: string; volume?: number }
  | { type: "speech"; text: string; lang?: string; rate?: number; pitch?: number };

class AudioQueueManager {
  private queue: QueueItem[] = [];
  private isProcessing = false;
  private currentAudio: HTMLAudioElement | null = null;
  private currentUtterance: SpeechSynthesisUtterance | null = null;

  // Enqueue a sound URL to play sequentially
  public enqueueAudio(url: string, volume: number = 0.8) {
    this.queue.push({ type: "audio", url, volume });
    this.processNext();
  }

  // Enqueue text to read via SpeechSynthesis sequentially
  public enqueueSpeech(text: string, options?: { lang?: string; rate?: number; pitch?: number }) {
    this.queue.push({
      type: "speech",
      text,
      lang: options?.lang || "uk-UA",
      rate: options?.rate || 1.05,
      pitch: options?.pitch || 1.0
    });
    this.processNext();
  }

  // Check and process the next queue item
  private async processNext() {
    if (this.isProcessing) return;
    if (this.queue.length === 0) {
      this.isProcessing = false;
      return;
    }

    this.isProcessing = true;
    const item = this.queue.shift();

    if (!item) {
      this.isProcessing = false;
      this.processNext();
      return;
    }

    try {
      if (item.type === "audio") {
        await this.playAudioItem(item.url, item.volume || 0.8);
      } else if (item.type === "speech") {
        await this.speakSpeechItem(item.text, item);
      }
    } catch (err) {
      console.warn("Error playing queued item:", err);
    } finally {
      this.isProcessing = false;
      this.processNext();
    }
  }

  // Play audio item and wait for its completion
  private playAudioItem(url: string, volume: number): Promise<void> {
    return new Promise((resolve) => {
      let isResolved = false;
      const safeResolve = () => {
        if (!isResolved) {
          isResolved = true;
          this.currentAudio = null;
          resolve();
        }
      };

      try {
        const audio = new Audio(url);
        this.currentAudio = audio;
        audio.volume = volume;

        audio.onended = () => {
          safeResolve();
        };

        audio.onerror = (e) => {
          console.warn("Audio error, skipping queue item:", e);
          safeResolve();
        };

        // Fallback backup timeout of 8 seconds max to avoid freezing the queue
        setTimeout(() => {
          if (this.currentAudio === audio) {
            console.log("Audio play backup timeout triggered.");
            safeResolve();
          }
        }, 8000);

        audio.play().catch((e) => {
          console.warn("Play blocked or failed, skipping:", e);
          safeResolve();
        });
      } catch (err) {
        console.warn("Failed to build Audio object:", err);
        safeResolve();
      }
    });
  }

  // Speak a text item using Web Speech API and wait for it
  private speakSpeechItem(text: string, options: { lang?: string; rate?: number; pitch?: number }): Promise<void> {
    return new Promise((resolve) => {
      if (!window.speechSynthesis) {
        resolve();
        return;
      }

      let isResolved = false;
      const safeResolve = () => {
        if (!isResolved) {
          isResolved = true;
          this.currentUtterance = null;
          resolve();
        }
      };

      try {
        // Clear any stuck synthesis in the browser before triggering a new utterance
        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        this.currentUtterance = utterance;
        utterance.lang = options.lang || "uk-UA";
        utterance.rate = options.rate || 1.05;
        utterance.pitch = options.pitch || 1.0;

        // Try load Ukrainian voice if available
        const voices = window.speechSynthesis.getVoices();
        const ukVoice = voices.find(
          v => v.lang.includes("uk") || v.lang.includes("UA") || v.lang.includes("UK")
        );
        if (ukVoice) {
          utterance.voice = ukVoice;
        }

        utterance.onend = () => {
          safeResolve();
        };

        utterance.onerror = (e) => {
          console.warn("TTS error, skipping:", e);
          safeResolve();
        };

        window.speechSynthesis.speak(utterance);

        // Safari / Chrome TTS bug protection: sometimes SpeechSynthesis gets stuck without firing onend.
        // We set a backup timeout based on average speaking speed.
        const wordCount = text.split(/\s+/).length;
        const backupTimeoutMs = Math.max(3000, wordCount * 600 + 1000);
        
        setTimeout(() => {
          if (this.currentUtterance === utterance) {
            console.log("TTS fallback backup timeout triggered.");
            safeResolve();
          }
        }, backupTimeoutMs);

      } catch (err) {
        console.warn("SpeechSynthesis failed:", err);
        safeResolve();
      }
    });
  }

  // Instantly clear the pending queue and shut down any playing sound
  public clearAndStopAll() {
    this.queue = [];
    this.isProcessing = false;

    if (this.currentAudio) {
      try {
        this.currentAudio.pause();
        this.currentAudio = null;
      } catch (e) {}
    }

    if (window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {}
    }
    this.currentUtterance = null;
  }
}

export const audioQueue = new AudioQueueManager();
