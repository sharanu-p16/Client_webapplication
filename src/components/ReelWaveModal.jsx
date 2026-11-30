import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { siteConfig } from "../data/siteConfig";

function getInstagramEmbedInfo(url) {
  if (!url || typeof url !== "string") return null;
  const match = url.match(/https?:\/\/(?:www\.)?instagram\.com\/(reel|p)\/([A-Za-z0-9_-]+)/i);
  if (!match) return null;
  const type = match[1].toLowerCase();
  const shortcode = match[2];
  return {
    type,
    shortcode,
    embedUrl: `https://www.instagram.com/${type}/${shortcode}/embed/`,
    permalink: `https://www.instagram.com/${type}/${shortcode}/`,
  };
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}

function ReelWaveStage({ reel, onClose }) {
  const videoRef = useRef(null);
  const scrubRef = useRef(null);

  const [isVideoReady, setIsVideoReady] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [isHudHovered, setIsHudHovered] = useState(false);
  const [detectedOrientation, setDetectedOrientation] = useState(
    reel?.aspectRatio === "9/16" ? "9/16" : "16/9"
  );
  const [isDesktopCursorCapable, setIsDesktopCursorCapable] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(pointer: fine)").matches && window.innerWidth >= 1024
      : true
  );

  const cursorX = useMotionValue(
    typeof window !== "undefined" ? window.innerWidth / 2 : -100
  );
  const cursorY = useMotionValue(
    typeof window !== "undefined" ? window.innerHeight / 2 : -100
  );
  const springX = useSpring(cursorX, { stiffness: 280, damping: 26, mass: 0.35 });
  const springY = useSpring(cursorY, { stiffness: 280, damping: 26, mass: 0.35 });

  const isVertical = detectedOrientation === "9/16";
  const rawVideoUrl = reel?.videoUrl || "";
  const posterUrl = reel?.poster || "";
  const instagramInfo = getInstagramEmbedInfo(rawVideoUrl);
  const hasDirectVideo = Boolean(rawVideoUrl) && !instagramInfo;
  const showFloatingCursor = isDesktopCursorCapable && hasDirectVideo && !videoError;
  const showFallbackClose = !showFloatingCursor;

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const fineMql = window.matchMedia("(pointer: fine)");
    const lgMql = window.matchMedia("(min-width: 1024px)");

    const updateCursorMode = () => {
      setIsDesktopCursorCapable(fineMql.matches && lgMql.matches);
    };

    fineMql.addEventListener("change", updateCursorMode);
    lgMql.addEventListener("change", updateCursorMode);
    return () => {
      fineMql.removeEventListener("change", updateCursorMode);
      lgMql.removeEventListener("change", updateCursorMode);
    };
  }, []);

  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl || !hasDirectVideo || videoError) return undefined;

    let cancelled = false;
    const startPlayback = async () => {
      try {
        await videoEl.play();
        if (!cancelled) {
          setIsPlaying(true);
          setIsMuted(videoEl.muted);
        }
      } catch {
        if (cancelled || !videoRef.current) return;
        videoRef.current.muted = true;
        setIsMuted(true);
        try {
          await videoRef.current.play();
          if (!cancelled) setIsPlaying(true);
        } catch {
          if (!cancelled) setIsPlaying(false);
        }
      }
    };

    startPlayback();
    return () => {
      cancelled = true;
    };
  }, [hasDirectVideo, videoError, rawVideoUrl]);

  const handleMouseMove = (event) => {
    if (!showFloatingCursor) return;
    cursorX.set(event.clientX);
    cursorY.set(event.clientY);
  };

  const handleTogglePlay = (event) => {
    event.stopPropagation();
    const videoEl = videoRef.current;
    if (!videoEl) return;
    if (videoEl.paused) {
      videoEl.play().catch(() => {});
    } else {
      videoEl.pause();
    }
  };

  const handleToggleMute = (event) => {
    event.stopPropagation();
    const videoEl = videoRef.current;
    if (!videoEl) return;
    const nextMuted = !videoEl.muted;
    videoEl.muted = nextMuted;
    setIsMuted(nextMuted);
    if (!nextMuted && videoEl.paused) {
      videoEl.play().catch(() => {});
    }
  };

  const seekToClientX = (clientX) => {
    const trackEl = scrubRef.current;
    const videoEl = videoRef.current;
    if (!trackEl || !videoEl || !Number.isFinite(videoEl.duration) || videoEl.duration <= 0) {
      return;
    }
    const rect = trackEl.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const targetTime = ratio * videoEl.duration;
    videoEl.currentTime = targetTime;
    setCurrentTime(targetTime);
    setProgress(ratio * 100);
  };

  const handleScrubPointerDown = (event) => {
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsScrubbing(true);
    seekToClientX(event.clientX);
  };

  const handleScrubPointerMove = (event) => {
    if (!isScrubbing) return;
    seekToClientX(event.clientX);
  };

  const handleScrubPointerEnd = (event) => {
    event.stopPropagation();
    if (isScrubbing) {
      setIsScrubbing(false);
    }
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onClick={onClose}
      className={`relative flex h-full w-full items-center justify-center overflow-hidden select-none ${
        showFloatingCursor && !isHudHovered ? "cursor-none" : "cursor-auto"
      }`}
    >
      {/* Inner video/poster zoom glide (1.08 -> 1 over 0.78s) */}
      <motion.div
        initial={{ scale: 1.08 }}
        animate={{ scale: 1 }}
        exit={{ scale: 1.04 }}
        transition={{ duration: 0.78, ease: [0.22, 1, 0.36, 1] }}
        className={
          isVertical
            ? "relative h-[min(78dvh,780px)] sm:h-[min(86vh,780px)] max-h-[calc(100dvh-136px)] aspect-[9/16] max-w-[92vw] overflow-hidden rounded-[10px] bg-[#141413] shadow-2xl will-change-transform"
            : "relative h-full w-full overflow-hidden bg-[#141413] will-change-transform"
        }
      >
        {instagramInfo ? (
          <div
            onClick={(event) => event.stopPropagation()}
            className="h-full w-full bg-[#141413]"
          >
            <iframe
              src={instagramInfo.embedUrl}
              title={reel?.title || "Arun Films Instagram Reel"}
              className="h-full w-full border-0"
              allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
        ) : hasDirectVideo && !videoError ? (
          <>
            <video
              ref={videoRef}
              src={rawVideoUrl}
              poster={posterUrl || undefined}
              disablePictureInPicture
              controlsList="nodownload"
              playsInline
              autoPlay
              loop
              preload="auto"
              onCanPlay={() => setIsVideoReady(true)}
              onPlaying={() => {
                setIsVideoReady(true);
                setIsPlaying(true);
              }}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onLoadedMetadata={(event) => {
                const { duration: dur, videoWidth, videoHeight } = event.currentTarget;
                if (Number.isFinite(dur)) setDuration(dur);
                if (videoWidth > 0 && videoHeight > 0) {
                  setDetectedOrientation(videoHeight > videoWidth ? "9/16" : "16/9");
                }
              }}
              onTimeUpdate={(event) => {
                if (isScrubbing) return;
                const el = event.currentTarget;
                setCurrentTime(el.currentTime);
                if (Number.isFinite(el.duration) && el.duration > 0) {
                  setProgress((el.currentTime / el.duration) * 100);
                }
              }}
              onVolumeChange={(event) => {
                setIsMuted(event.currentTarget.muted);
              }}
              onError={() => setVideoError(true)}
              className={
                isVertical
                  ? "h-full w-full bg-[#141413] object-cover"
                  : "h-full w-full bg-[#141413] object-contain"
              }
            />

            {/* Poster fades cleanly out on first decoded playing frame */}
            <AnimatePresence>
              {!isVideoReady && posterUrl && (
                <motion.img
                  src={posterUrl}
                  alt={reel?.title || "Arun Films Reel"}
                  initial={{ opacity: 1 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className={
                    isVertical
                      ? "pointer-events-none absolute inset-0 z-10 h-full w-full object-cover"
                      : "pointer-events-none absolute inset-0 z-10 h-full w-full bg-[#141413] object-contain"
                  }
                />
              )}
            </AnimatePresence>
          </>
        ) : (
          <div className="relative h-full w-full bg-[#141413]">
            {posterUrl && (
              <img
                src={posterUrl}
                alt={reel?.title || "Arun Films Preview"}
                className="h-full w-full object-contain"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#141413]/90 via-transparent to-transparent" />
            <div
              onClick={(event) => event.stopPropagation()}
              className="absolute inset-x-0 bottom-0 z-20 flex flex-wrap items-center justify-between gap-4 px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-6 md:px-12"
            >
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#faf8f1]/80">
                {videoError
                  ? "Stream unavailable — view full highlights on Instagram."
                  : reel?.title || "Arun Films Preview"}
              </p>
              <a
                href={siteConfig.studio.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#cb6441] px-4 py-2 font-mono text-xs uppercase tracking-[0.16em] text-[#faf8f1] transition-opacity hover:opacity-90"
              >
                <span>Open {siteConfig.studio.instagram}</span>
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        )}
      </motion.div>

      {/* Discreet top-left editorial title tag */}
      <div className="pointer-events-none fixed top-5 left-4 right-16 z-[103] flex items-center gap-2.5 sm:left-6 lg:right-auto md:top-7 md:left-12">
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#cb6441]" aria-hidden="true" />
        <span className="truncate font-mono text-[11px] uppercase tracking-[0.16em] sm:tracking-[0.18em] text-[#faf8f1]/85">
          {reel?.title || "Arun Films — Studio Showreel"}
          {reel?.category ? ` · ${reel.category}` : ""}
        </span>
      </div>

      {/* Stage 3 — Minimalist Bottom HUD (touch-friendly + safe-area padded) */}
      {hasDirectVideo && !videoError && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          onMouseEnter={() => setIsHudHovered(true)}
          onMouseLeave={() => setIsHudHovered(false)}
          onClick={(event) => event.stopPropagation()}
          className="cursor-auto absolute inset-x-0 bottom-0 z-[103] flex items-center gap-4 sm:gap-6 bg-gradient-to-t from-[#141413]/85 via-[#141413]/35 to-transparent px-4 sm:px-6 md:px-12 pt-12 pb-[max(1.5rem,env(safe-area-inset-bottom))]"
        >
          <button
            type="button"
            onClick={handleTogglePlay}
            className="min-h-[44px] inline-flex items-center shrink-0 cursor-pointer font-mono text-xs uppercase tracking-[0.18em] text-[#faf8f1] transition-colors hover:text-[#cb6441] focus:outline-none"
          >
            {isPlaying ? "PAUSE" : "PLAY"}
          </button>

          {/* Interactive full-width hairline scrubber with generous vertical touch hit-area */}
          <div
            ref={scrubRef}
            role="slider"
            tabIndex={0}
            aria-label="Seek video timeline"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
            onClick={(event) => event.stopPropagation()}
            onPointerDown={handleScrubPointerDown}
            onPointerMove={handleScrubPointerMove}
            onPointerUp={handleScrubPointerEnd}
            onPointerCancel={handleScrubPointerEnd}
            onKeyDown={(event) => {
              const videoEl = videoRef.current;
              if (!videoEl || !Number.isFinite(videoEl.duration)) return;
              if (event.key === "ArrowRight") {
                videoEl.currentTime = Math.min(videoEl.duration, videoEl.currentTime + 5);
              } else if (event.key === "ArrowLeft") {
                videoEl.currentTime = Math.max(0, videoEl.currentTime - 5);
              }
            }}
            className="group/scrub relative flex flex-1 cursor-pointer items-center py-3 -my-3 touch-none focus:outline-none"
          >
            <div className="relative h-[2px] w-full bg-[#faf8f1]/25">
              <div
                style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
                className="relative h-full bg-[#faf8f1] transition-colors duration-150 group-hover/scrub:bg-[#cb6441]"
              >
                <span className="absolute top-1/2 right-0 h-2.5 w-2.5 -translate-y-1/2 translate-x-1/2 scale-75 rounded-full bg-[#cb6441] opacity-0 transition-all duration-150 group-hover/scrub:scale-100 group-hover/scrub:opacity-100" />
              </div>
            </div>
          </div>

          <span className="hidden font-mono text-[11px] tabular-nums tracking-[0.12em] text-[#faf8f1]/65 sm:inline shrink-0">
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>

          <button
            type="button"
            onClick={handleToggleMute}
            className="min-h-[44px] inline-flex items-center shrink-0 cursor-pointer font-mono text-xs uppercase tracking-[0.18em] text-[#faf8f1] transition-colors hover:text-[#cb6441] focus:outline-none"
          >
            {isMuted ? "UNMUTE" : "MUTE"}
          </button>
        </motion.div>
      )}

      {/* Stage 2 — Lusion Floating Circular Cursor (Desktop fine pointer >= 1024px) */}
      {showFloatingCursor && (
        <motion.div
          aria-hidden="true"
          style={{ x: springX, y: springY }}
          animate={{
            scale: isHudHovered ? 0 : 1,
            opacity: isHudHovered ? 0 : 1,
          }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          className="pointer-events-none fixed top-0 left-0 z-[105] -ml-8 -mt-8 flex h-16 w-16 items-center justify-center rounded-full bg-[#faf8f1] text-[#141413] shadow-[0_12px_36px_rgba(0,0,0,0.35)]"
        >
          <motion.svg
            viewBox="0 0 72 72"
            animate={{ opacity: isVideoReady ? 0 : 1 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="pointer-events-none absolute -inset-1.5 h-[76px] w-[76px]"
          >
            <motion.circle
              cx="36"
              cy="36"
              r="34"
              fill="none"
              stroke="#cb6441"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeDasharray="60 154"
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1.05, ease: "linear" }}
              style={{ transformOrigin: "36px 36px" }}
            />
          </motion.svg>

          <motion.svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            initial={{ rotate: 0, scale: 0.75 }}
            animate={{ rotate: 45, scale: 1 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <path d="M8 2.5v11M2.5 8h11" />
          </motion.svg>
        </motion.div>
      )}

      {/* Touch Devices / < lg / Instagram Fallback Top-Right Circular × Button */}
      {showFallbackClose && (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onClose?.();
          }}
          onMouseEnter={() => setIsHudHovered(true)}
          onMouseLeave={() => setIsHudHovered(false)}
          aria-label="Close video modal"
          className="fixed top-4 right-4 sm:top-5 sm:right-5 md:top-7 md:right-8 z-[110] flex min-h-[44px] min-w-[44px] h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-[#faf8f1] text-[#141413] shadow-[0_12px_36px_rgba(0,0,0,0.35)] transition-colors hover:bg-[#cb6441] hover:text-white focus:outline-none"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M3 3l10 10M13 3L3 13" />
          </svg>
        </button>
      )}
    </div>
  );
}

export default function ReelWaveModal({ isOpen, onClose, reel }) {
  useEffect(() => {
    if (!isOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.__lenis?.stop();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose?.();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.__lenis?.start();
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  const stageKey = `${reel?.id || reel?.title || "showreel"}-${reel?.videoUrl || "still"}`;

  return (
    <AnimatePresence mode="wait">
      {isOpen && reel && (
        <motion.div
          key={stageKey}
          className="fixed inset-0 h-[100dvh] z-[100]"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0.99 }}
          transition={{ duration: 0.72 }}
        >
          {/* Stage 1a — Smooth Dim Backdrop */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="fixed inset-0 h-[100dvh] z-[100] bg-[#141413]/80"
          />

          {/* Stage 1b — Rounded-to-Fullscreen Curtain Expand */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={reel.title || "Arun Films Reel Viewer"}
            data-lenis-prevent
            initial={{ opacity: 0.4, clipPath: "inset(10% 8% 10% 8% round 22px)" }}
            animate={{ opacity: 1, clipPath: "inset(0% 0% 0% 0% round 0px)" }}
            exit={{ opacity: 0, clipPath: "inset(10% 8% 10% 8% round 22px)" }}
            transition={{ duration: 0.72, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 h-[100dvh] z-[101] overflow-hidden bg-[#141413]"
          >
            <ReelWaveStage reel={reel} onClose={onClose} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
