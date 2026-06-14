import React, { useState, useEffect, useRef } from "react";
import { VIDEO_LESSONS } from "../data";
import { VideoLesson, UserProfile } from "../types";
import { completeVideoDb, fineVideoDb, unlockAchievementDb } from "../firebase";
import { 
  Play, 
  Pause, 
  AlertTriangle, 
  CheckCircle, 
  Tv, 
  Award, 
  Coins, 
  ChevronRight,
  Sparkles,
  Info
} from "lucide-react";

interface TrainingModeProps {
  userProfile: UserProfile | null;
  onProfileUpdated: (updates: Partial<UserProfile>) => void;
  onNotify: (message: string, type: "success" | "error" | "info") => void;
}

export default function TrainingMode({ userProfile, onProfileUpdated, onNotify }: TrainingModeProps) {
  const [activeVideo, setActiveVideo] = useState<VideoLesson | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [showFineAlert, setShowFineAlert] = useState<boolean>(false);
  const [fineAmount, setFineAmount] = useState<number>(0);
  const [customVideos, setCustomVideos] = useState<VideoLesson[]>([]);

  // Use refs to prevent stale interval loops
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const currentVideoIdRef = useRef<string | null>(null);
  const isPlayingRef = useRef<boolean>(false);
  const currentTimeRef = useRef<number>(0);

  useEffect(() => {
    async function loadConfigVideos() {
      try {
        const { getGeneralConfig } = await import("../firebase");
        const cfg = await getGeneralConfig();
        if (cfg?.videoLessons && Array.isArray(cfg.videoLessons)) {
          const mapped = cfg.videoLessons.map((v: any) => ({
            id: v.id,
            title: v.title,
            duration: v.duration || 0,
            thumbnail: v.thumbnail || "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=600&auto=format&fit=crop&q=60",
            embedUrl: v.embedUrl || "",
            advisorQuote: v.advisorQuote || "Ознайомчі матеріали від вашої команди.",
            askiReward: v.askiReward || 10,
            isPreview: !!v.isPreview
          }));
          setCustomVideos(mapped);
        }
      } catch (err) {
        console.warn("Failed to load custom videos for Academy:", err);
      }
    }
    loadConfigVideos();
  }, []);

  const allVideos = [...VIDEO_LESSONS, ...customVideos];

  useEffect(() => {
    currentVideoIdRef.current = activeVideo?.id || null;
    isPlayingRef.current = isPlaying;
    currentTimeRef.current = currentTime;
  }, [activeVideo, isPlaying, currentTime]);

  // Clean interval when unmounting or active video changes
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const handleOpenVideo = (video: VideoLesson) => {
    // If another video was playing, trigger warning or fine
    if (activeVideo && !activeVideo.isPreview && isPlaying && currentTime < activeVideo.duration) {
      applySkipFine(activeVideo.id);
    }
    setActiveVideo(video);
    setCurrentTime(0);
    setIsPlaying(false);
    setShowFineAlert(false);
  };

  const handlePlayToggle = () => {
    if (activeVideo?.isPreview) {
      // Preview lessons don't have timer based playback
      setIsPlaying(!isPlaying);
      return;
    }
    if (isPlaying) {
      setIsPlaying(false);
      if (timerRef.current) clearInterval(timerRef.current);
    } else {
      setIsPlaying(true);
      timerRef.current = setInterval(() => {
        const video = activeVideo;
        if (!video) return;

        if (currentTimeRef.current >= video.duration) {
          // Finished watched successfully!
          handleVideoCompleted(video);
        } else {
          setCurrentTime(prev => prev + 1);
        }
      }, 1000);
    }
  };

  const handleCloseVideo = () => {
    if (activeVideo && !activeVideo.isPreview) {
      if (isPlaying && currentTime < activeVideo.duration) {
        // Exit early, fine them!
        applySkipFine(activeVideo.id);
      } else if (!isPlaying && currentTime > 0 && currentTime < activeVideo.duration) {
        // Exited early while paused, also penalize to avoid loophole
        applySkipFine(activeVideo.id);
      }
    }
    setActiveVideo(null);
    setIsPlaying(false);
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const applySkipFine = async (videoId: string) => {
    if (!userProfile) return;
    const penalty = 50;
    setFineAmount(penalty);
    setShowFineAlert(true);
    onNotify(`Штраф за пропуск треку: -${penalty} ASKI!`, "error");

    if (userProfile.isGuest || userProfile.uid.startsWith("guest")) {
      const nextBalance = Math.max(0, userProfile.balanceASKI - penalty);
      onProfileUpdated({ balanceASKI: nextBalance });
    } else {
      // Persist penalty in DB
      const finalBalance = await fineVideoDb(userProfile.uid, penalty);
      onProfileUpdated({ balanceASKI: finalBalance });
    }
  };

  const handleVideoCompleted = async (video: VideoLesson) => {
    if (timerRef.current) clearInterval(timerRef.current);
    setIsPlaying(false);

    if (!userProfile) return;

    const completed = userProfile.completedVideos || [];
    if (completed.includes(video.id)) {
      onNotify("Ви вже проходили цей урок раніше, повторні бали не нараховуються.", "info");
      setActiveVideo(null);
      return;
    }

    if (userProfile.isGuest || userProfile.uid.startsWith("guest")) {
      const finalBalance = userProfile.balanceASKI + video.askiReward;
      const updatedCompletes = [...completed, video.id];
      onProfileUpdated({
        balanceASKI: finalBalance,
        completedVideos: updatedCompletes
      });
      onNotify(`Вітаємо! Ви повністю переглянули урок та отримали +${video.askiReward} ASKI!`, "success");

      // Check if all lessons are complete to grant scholar achievement
      if (updatedCompletes.length === VIDEO_LESSONS.length) {
        onProfileUpdated({
          balanceASKI: finalBalance + 300,
          achievements: [...(userProfile.achievements || []), "scholar"]
        });
        onNotify("Ура! Ви відкрили нове досягнення: 'Диплом Академії ASKI' (+300 ASKI)!", "success");
      }
    } else {
      // Persist reward in DB
      const result = await completeVideoDb(userProfile.uid, video.id, userProfile.balanceASKI, video.askiReward);
      
      if (result.success) {
        const updatedCompletes = [...userProfile.completedVideos, video.id];
        onProfileUpdated({ 
          balanceASKI: result.finalBalance,
          completedVideos: updatedCompletes
        });
        onNotify(`Вітаємо! Ви повністю переглянули урок та отримали +${video.askiReward} ASKI!`, "success");

        // Check if all lessons are complete to grant scholar achievement
        if (updatedCompletes.length === VIDEO_LESSONS.length) {
          const achResult = await unlockAchievementDb(userProfile.uid, "scholar", 300);
          if (achResult.success) {
            onProfileUpdated({ 
              balanceASKI: achResult.finalBalance,
              achievements: [...(userProfile.achievements || []), "scholar"]
            });
            onNotify("Ура! Ви відкрили нове досягнення: 'Диплом Академії ASKI' (+300 ASKI)!", "success");
          }
        }
      }
    }
    setActiveVideo(null);
  };

  return (
    <div id="learning-section" className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-md">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-display font-bold text-slate-100 flex items-center gap-2">
            <Tv className="w-6 h-6 text-emerald-400" />
            Академія Фінансів і Клубу "ASKI"
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Переглядайте короткі фінансові ролики, щоб заробити ASKI. Будьте уважні: діє суворий контроль проходження треку!
          </p>
        </div>
        <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-xl text-xs text-emerald-400 font-medium">
          <Info className="w-4 h-4" />
          <span>Контроль треку: Пропуск або вихід = Штраф -50 ASKI</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {allVideos.map((lesson) => {
          const isWatched = userProfile?.completedVideos?.includes(lesson.id) || false;

          return (
            <div
              key={lesson.id}
              id={`video-card-${lesson.id}`}
              className="bg-slate-950/50 border border-slate-900 rounded-xl overflow-hidden group hover:border-slate-800 transition-all duration-300 flex flex-col"
            >
              <div className="relative aspect-video bg-slate-900">
                <img
                  src={lesson.thumbnail}
                  alt={lesson.title}
                  className="w-full h-full object-cover opacity-60 group-hover:scale-105 duration-500 transition-transform"
                  referrerPolicy="no-referrer"
                />

                {lesson.isPreview && (
                  <div className="absolute top-3 right-3 bg-emerald-500/20 backdrop-blur border border-emerald-500/40 text-emerald-400 px-2 py-0.5 rounded text-[10px] font-mono font-bold tracking-wider uppercase">
                    👁️ Прев'ю (візуальний)
                  </div>
                )}
                
                {isWatched ? (
                  <div className="absolute inset-0 bg-emerald-950/70 flex flex-col items-center justify-center p-4">
                    <CheckCircle className="w-12 h-12 text-emerald-400 mb-2 drop-shadow" />
                    <span className="text-emerald-300 font-semibold text-sm">Урок переглянуто</span>
                    <span className="text-emerald-500/80 text-xs font-mono mt-1">Отримано +{lesson.askiReward} ASKI</span>
                  </div>
                ) : (
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <button
                      onClick={() => handleOpenVideo(lesson)}
                      className="w-14 h-14 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-full flex items-center justify-center shadow-lg shadow-emerald-500/20 transition-all cursor-pointer transform group-hover:scale-110"
                    >
                      <Play className="w-6 h-6 fill-current ml-1" />
                    </button>
                  </div>
                )}

                <div className="absolute bottom-3 left-3 bg-slate-950/80 px-2 py-0.5 rounded text-[11px] font-mono text-slate-300">
                  {lesson.isPreview ? "Візуальний огляд" : `${lesson.duration} секунд`}
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-slate-200 group-hover:text-emerald-400 transition-colors">
                    {lesson.title}
                  </h3>
                  <p className="text-slate-400 text-xs italic mt-2 line-clamp-2">
                    &ldquo;{lesson.advisorQuote}&rdquo;
                  </p>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-900 flex justify-between items-center text-xs">
                  <span className="text-slate-500 flex items-center gap-1">
                    <Award className="w-4 h-4 text-emerald-400" />
                    {lesson.isPreview ? "Анонс матеріалу" : "Тренер: Фінансовий Коуч"}
                  </span>
                  <span className="text-emerald-400 font-mono font-bold bg-emerald-400/10 px-2 py-1 rounded-lg">
                    +{lesson.askiReward} ASKI
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modern Mock Player Modal with strict Track Control */}
      {activeVideo && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl">
            <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Tv className="w-5 h-5 text-emerald-400" />
                <span className="font-display font-semibold text-slate-200 truncate max-w-sm">
                  {activeVideo.isPreview ? `Прев'ю: ${activeVideo.title}` : activeVideo.title}
                </span>
                {activeVideo.isPreview && (
                  <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[9px] px-2 py-0.5 rounded font-mono font-bold">
                    PREVIEW
                  </span>
                )}
              </div>
              <button
                onClick={handleCloseVideo}
                className="text-slate-400 hover:text-rose-400 transition-colors px-3 py-1 bg-slate-900 border border-slate-800 rounded-lg text-xs"
              >
                Закрити
              </button>
            </div>

            {/* Video Screen Panel */}
            <div className="relative aspect-video bg-slate-950 flex items-center justify-center overflow-hidden">
              <img
                src={activeVideo.thumbnail}
                alt="Lesson player frame"
                className={`w-full h-full object-cover absolute ${isPlaying ? "opacity-30 zoom-in-effect" : "opacity-60"}`}
                referrerPolicy="no-referrer"
              />

              {activeVideo.isPreview ? (
                <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-10">
                  <Sparkles className="w-12 h-12 text-emerald-400 mb-3 animate-pulse" />
                  <p className="text-md font-bold text-white uppercase tracking-wider mb-2">Ознайомче Візуальне Прев'ю</p>
                  <p className="text-xs text-slate-350 max-w-md leading-relaxed mb-4">
                    Це тимчасовий демо-урок для наочності структури Академії. Тут незабаром з'явиться повноцінний тренінг-відеоролик від коуча.
                  </p>
                  
                  {(!userProfile?.completedVideos?.includes(activeVideo.id)) && (
                    <button
                      onClick={() => handleVideoCompleted(activeVideo)}
                      className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg active:scale-95"
                    >
                      👍 Ознайомився, зарахувати +{activeVideo.askiReward} ASKI
                    </button>
                  )}
                </div>
              ) : (
                <>
                  {/* Subtitles simulated representing active Ira Anzhelika coach transcript */}
                  <div className="absolute inset-x-8 bottom-6 text-center z-10 bg-slate-950/80 px-4 py-2 rounded-xl border border-slate-800 backdrop-blur">
                    <p className="text-emerald-400 text-xs font-semibold mb-1">ІРА АНЖЕЛІКА:</p>
                    <p className="text-slate-200 text-sm">
                      {currentTime < 5 && "Вітаю у грі ASKI! Зараз я поділюся головним секретом успішних інвестицій..."}
                      {currentTime >= 5 && currentTime < 15 && "Активи — це ваші помічники, що виплачують пасивний дохід у вигляді дивідендів та оренди."}
                      {currentTime >= 15 && currentTime < 25 && "Будьте дисциплінованими! Складний відсоток творить чудеса лише з тими, хто інвестує регулярно."}
                      {currentTime >= 25 && "Вітаю на виході зі скрутної пастки! Забирайте монети ASKI та підкорюйте гру!"}
                    </p>
                  </div>

                  {/* Center alert overlays */}
                  {showFineAlert && (
                    <div className="absolute top-4 inset-x-4 bg-rose-500/10 border border-rose-500 text-rose-400 px-4 py-3 rounded-xl flex items-center gap-3 animate-bounce shadow-lg shadow-rose-950/50">
                      <AlertTriangle className="w-5 h-5 shrink-0 text-rose-500" />
                      <div className="text-xs">
                        <p className="font-bold">ПОРУШЕННЯ КОНТРОЛЮ ТРЕКУ!</p>
                        <p className="opacity-90">Ви вийшли або намагались пропустити відео. Зараховано штраф -{fineAmount} ASKI.</p>
                      </div>
                    </div>
                  )}

                  {/* Overlay play toggle button */}
                  {!isPlaying && currentTime < activeVideo.duration && (
                    <button
                      onClick={handlePlayToggle}
                      className="absolute z-10 w-16 h-16 bg-emerald-500 text-slate-950 rounded-full flex items-center justify-center hover:scale-105 active:scale-95 duration-200 shadow-xl shadow-emerald-500/20"
                    >
                      <Play className="w-7 h-7 fill-current ml-1" />
                    </button>
                  )}
                </>
              )}
            </div>

            {/* Custom Control Bar with Timer timeline */}
            <div className="p-5 bg-slate-950 border-t border-slate-800">
              <div className="flex items-center gap-4 mb-4">
                <button
                  onClick={handlePlayToggle}
                  className="p-2 ml-1 bg-slate-900 border border-slate-800 rounded-lg hover:text-emerald-400 tracking-wide text-slate-300 transition-colors cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                </button>

                {/* Progress bar mock */}
                <div className="flex-1">
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden relative">
                    <div
                      className="bg-emerald-500 h-full rounded-full transition-all duration-1000"
                      style={{ width: activeVideo.isPreview ? "100%" : `${(currentTime / activeVideo.duration) * 100}%` }}
                    />
                  </div>
                  <div className="flex justify-between items-center text-[10px] text-slate-500 mt-1 font-mono">
                    <span>{activeVideo.isPreview ? "0с" : `${currentTime}с`}</span>
                    <span className="text-emerald-400 font-bold uppercase tracking-wider">
                      {activeVideo.isPreview ? "👁️ ВІЛЬНИЙ ПЕРЕГЛЯД ТА ОГЛЯД • БЕЗ ШТРАФІВ" : "⚠️ КОНТРОЛЮ СТРИМУ АКТИВНИЙ"}
                    </span>
                    <span>{activeVideo.isPreview ? "Прев'ю" : `${activeVideo.duration}с`}</span>
                  </div>
                </div>
              </div>

              <div className="bg-slate-900/60 border border-slate-800/40 p-3.5 rounded-xl flex items-center gap-2.5">
                <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
                <p className="text-slate-300 text-xs leading-relaxed italic">
                  &ldquo;{activeVideo.advisorQuote}&rdquo;
                </p>
              </div>

              <div className="mt-4 text-slate-500 text-[10px] text-center">
                {activeVideo.isPreview 
                  ? "💡 Тимчасова картка для візуальної відповідності на час розробки." 
                  : "⚠️ Якщо ви закриєте вікно або відкриєте інший урок до завершення таймеру, баланс ASKI автоматично зазнає штрафу."}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
