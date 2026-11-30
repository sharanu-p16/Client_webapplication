import React, { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  MapPin,
  Camera,
} from "lucide-react";

export default function LightboxModal({
  isOpen,
  items = [],
  currentIndex = 0,
  onClose,
  onNavigate,
}) {
  const currentItem = items[currentIndex];
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState("00:00");
  const [duration, setDuration] = useState("00:00");
  const [showInfo, setShowInfo] = useState(true);

  const formatTime = (seconds) => {
    if (isNaN(seconds)) return "00:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins < 10 ? "0" : ""}${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const resetPlaybackState = useCallback(() => {
    setIsPlaying(true);
    setProgress(0);
    setCurrentTime("00:00");
  }, []);

  const handleNext = useCallback(() => {
    if (items.length === 0) return;
    resetPlaybackState();
    onNavigate((currentIndex + 1) % items.length);
  }, [items.length, currentIndex, onNavigate, resetPlaybackState]);

  const handlePrev = useCallback(() => {
    if (items.length === 0) return;
    resetPlaybackState();
    onNavigate((currentIndex - 1 + items.length) % items.length);
  }, [items.length, currentIndex, onNavigate, resetPlaybackState]);

  const togglePlay = useCallback(() => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play();
      setIsPlaying(true);
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  }, []);

  // Keyboard navigation & body/Lenis scroll lock
  useEffect(() => {
    if (!isOpen) {
      document.body.style.overflow = "";
      window.__lenis?.start();
      return;
    }

    document.body.style.overflow = "hidden";
    window.__lenis?.stop();

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowRight") {
        handleNext();
      } else if (e.key === "ArrowLeft") {
        handlePrev();
      } else if (e.key === " " && currentItem?.mediaType === "video") {
        e.preventDefault();
        togglePlay();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.__lenis?.start();
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose, handleNext, handlePrev, togglePlay, currentItem?.mediaType]);

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    const current = videoRef.current.currentTime;
    const total = videoRef.current.duration || 1;
    setProgress((current / total) * 100);
    setCurrentTime(formatTime(current));
  };

  const handleLoadedMetadata = () => {
    if (!videoRef.current) return;
    setDuration(formatTime(videoRef.current.duration));
  };

  const handleSeek = (e) => {
    if (!videoRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const newProgress = Math.max(0, Math.min(1, clickX / rect.width));
    videoRef.current.currentTime = newProgress * videoRef.current.duration;
  };

  const toggleFullscreen = () => {
    const el = document.getElementById("lightbox-media-viewport");
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else if (el.requestFullscreen) {
      el.requestFullscreen();
    }
  };

  if (typeof document === "undefined") return null;

  const currentNumber = String(currentIndex + 1).padStart(2, "0");
  const totalNumber = String(items.length).padStart(2, "0");
  const activeImageSrc =
    currentItem?.imageUrl || currentItem?.posterUrl || currentItem?.src || "";

  return createPortal(
    <AnimatePresence>
      {isOpen && currentItem && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={currentItem.title || "Photo Lightbox"}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          data-lenis-prevent
          className="fixed inset-0 h-[100dvh] z-[9999] bg-black/95 backdrop-blur-2xl flex flex-col justify-between overflow-hidden select-none"
          onClick={onClose}
        >
          {/* Fixed Top-Right Circular Close Button Always Above Navbar & Page Grain */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            aria-label="Close image"
            className="fixed top-4 right-4 sm:top-5 sm:right-5 z-[10000] flex min-h-[44px] min-w-[44px] h-11 w-11 items-center justify-center rounded-full bg-[#faf8f1] text-[#141413] shadow-lg hover:bg-[#cb6441] hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Top Control Bar */}
          <div
            className="relative z-20 flex items-center justify-between px-4 sm:px-6 md:px-12 py-4 sm:py-5 pr-20 border-b border-white/10 bg-[#050505]/90"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Left: Project Category & Index */}
            <div className="flex items-center gap-3 sm:gap-4">
              <span className="w-2 h-2 rounded-none bg-[#E5A93C] animate-pulse" />
              <div className="flex items-center gap-2 text-xs uppercase tracking-widest font-mono text-[#8A867E]">
                <span className="text-[#E5A93C] font-semibold">
                  {currentItem.categoryLabel}
                </span>
                <span>•</span>
                <span className="text-[#F3EFE6]">
                  {currentNumber} / {totalNumber}
                </span>
              </div>
            </div>

            {/* Right: Toggle Info */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setShowInfo(!showInfo)}
                data-cursor="hover"
                className={`min-h-[40px] text-xs uppercase tracking-wider px-3.5 py-1.5 rounded-none border transition-colors cursor-pointer ${
                  showInfo
                    ? "bg-[#E5A93C]/20 border-[#E5A93C] text-[#E5A93C]"
                    : "bg-white/5 border-white/10 text-[#8A867E] hover:text-[#F3EFE6]"
                }`}
                title="Toggle Project Info"
              >
                {showInfo ? "Hide Details" : "Show Details"}
              </button>
            </div>
          </div>

          {/* Central Media Stage — backdrop clicks outside media close Lightbox */}
          <div
            id="lightbox-media-viewport"
            className="relative flex-1 flex items-center justify-center p-3 sm:p-4 md:p-8 overflow-hidden"
          >
            {/* Prev Button */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handlePrev();
              }}
              data-cursor="hover"
              aria-label="Previous Project (Left Arrow)"
              className="absolute left-2.5 sm:left-4 md:left-8 z-30 min-h-[44px] min-w-[44px] w-11 h-11 sm:w-12 sm:h-12 rounded-none bg-[#0A0A0E]/90 hover:bg-[#E5A93C] text-[#F3EFE6] hover:text-[#050505] border border-white/15 flex items-center justify-center transition-colors duration-200 shadow-xl group cursor-pointer"
            >
              <ChevronLeft className="w-6 h-6 transition-transform group-hover:-translate-x-0.5" />
            </button>

            {/* Next Button */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleNext();
              }}
              data-cursor="hover"
              aria-label="Next Project (Right Arrow)"
              className="absolute right-2.5 sm:right-4 md:right-8 z-30 min-h-[44px] min-w-[44px] w-11 h-11 sm:w-12 sm:h-12 rounded-none bg-[#0A0A0E]/90 hover:bg-[#E5A93C] text-[#F3EFE6] hover:text-[#050505] border border-white/15 flex items-center justify-center transition-colors duration-200 shadow-xl group cursor-pointer"
            >
              <ChevronRight className="w-6 h-6 transition-transform group-hover:translate-x-0.5" />
            </button>

            {/* Media Content with animated transition */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentItem.id}
                onClick={(e) => e.stopPropagation()}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="relative max-h-full max-w-full flex items-center justify-center"
              >
                {currentItem.mediaType === "video" ? (
                  /* Video Player with Custom Cinema Controls */
                  <div className="relative group/player rounded-none overflow-hidden shadow-2xl border border-white/15 bg-[#050505] max-h-[72vh] max-w-[85vw] flex items-center justify-center">
                    <video
                      ref={videoRef}
                      src={currentItem.videoUrl}
                      poster={currentItem.posterUrl}
                      autoPlay
                      playsInline
                      onTimeUpdate={handleTimeUpdate}
                      onLoadedMetadata={handleLoadedMetadata}
                      onEnded={() => setIsPlaying(false)}
                      onClick={togglePlay}
                      className="max-h-[72vh] max-w-[85vw] object-contain cursor-pointer"
                    />

                    {/* Play/Pause overlay */}
                    {!isPlaying && (
                      <div
                        onClick={togglePlay}
                        className="absolute inset-0 flex items-center justify-center bg-black/40 cursor-pointer"
                      >
                        <div className="w-16 h-16 rounded-none bg-[#E5A93C] flex items-center justify-center text-[#050505] shadow-2xl pl-1 hover:scale-105 transition-transform">
                          <Play className="w-7 h-7 fill-current" />
                        </div>
                      </div>
                    )}

                    {/* Bottom Floating Control Bar */}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/60 to-transparent p-4 opacity-0 group-hover/player:opacity-100 transition-opacity duration-300">
                      <div
                        className="w-full h-1 bg-white/20 hover:h-2 rounded-none cursor-pointer mb-2.5 transition-all relative overflow-hidden"
                        onClick={handleSeek}
                        data-cursor="hover"
                      >
                        <div
                          className="h-full bg-[#E5A93C] rounded-none"
                          style={{ width: `${progress}%` }}
                        />
                      </div>

                      <div className="flex items-center justify-between text-xs text-[#F3EFE6]">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={togglePlay}
                            className="hover:text-[#E5A93C] transition-colors cursor-pointer"
                          >
                            {isPlaying ? (
                              <Pause className="w-4 h-4" />
                            ) : (
                              <Play className="w-4 h-4 fill-current" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={toggleMute}
                            className="hover:text-[#E5A93C] transition-colors cursor-pointer"
                          >
                            {isMuted ? (
                              <VolumeX className="w-4 h-4 text-red-400" />
                            ) : (
                              <Volume2 className="w-4 h-4" />
                            )}
                          </button>
                          <span className="font-mono text-[11px] text-[#8A867E]">
                            {currentTime} / {duration}
                          </span>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="text-[10px] uppercase font-mono tracking-wider text-[#8A867E] hidden sm:inline-block">
                            Cinema Reel 4K
                          </span>
                          <button
                            type="button"
                            onClick={toggleFullscreen}
                            className="hover:text-[#E5A93C] transition-colors cursor-pointer"
                            aria-label="Fullscreen"
                          >
                            <Maximize2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* High-Resolution Stills Image Viewer */
                  <div className="relative rounded-none overflow-hidden shadow-2xl border border-white/15 max-h-[72vh] max-w-[85vw] flex items-center justify-center bg-[#050505]">
                    <img
                      src={activeImageSrc}
                      alt={currentItem.title}
                      className="max-h-[72vh] max-w-[85vw] object-contain rounded-none select-none"
                    />
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Bottom Docked Project Information Panel */}
          <AnimatePresence>
            {showInfo && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                transition={{ duration: 0.2 }}
                className="relative z-20 px-4 sm:px-6 md:px-12 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] border-t border-white/10 bg-[#050505]/95"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
                  {/* Left: Title & Description */}
                  <div className="max-w-2xl">
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="font-display font-extrabold text-xl md:text-2xl text-[#F3EFE6] tracking-tight">
                        {currentItem.title}
                      </h3>
                    </div>
                    <p className="text-xs sm:text-sm text-[#8A867E] leading-relaxed line-clamp-2 md:line-clamp-none">
                      {currentItem.description}
                    </p>
                  </div>

                  {/* Right: Metadata Pills (Client, Location, Gear) */}
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#8A867E] shrink-0 font-mono">
                    {currentItem.client && (
                      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-none bg-[#0A0A0E] border border-white/10">
                        <span className="text-[#8A867E]">Client:</span>
                        <span className="text-[#F3EFE6] font-sans font-medium">
                          {currentItem.client}
                        </span>
                      </div>
                    )}
                    {currentItem.location && (
                      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-none bg-[#0A0A0E] border border-white/10">
                        <MapPin className="w-3.5 h-3.5 text-[#E5A93C]" />
                        <span className="text-[#F3EFE6] font-sans">
                          {currentItem.location}
                        </span>
                      </div>
                    )}
                    {currentItem.gear && (
                      <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-none bg-[#0A0A0E] border border-white/10">
                        <Camera className="w-3.5 h-3.5 text-[#E5A93C]" />
                        <span className="text-[#8A867E] text-[11px]">
                          {currentItem.gear}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
