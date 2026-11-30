import React, { useRef, useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Play, Pause, Volume2, VolumeX, Maximize } from "lucide-react";
import { siteConfig } from "../data/siteConfig";

export default function ShowreelModal({ isOpen, onClose }) {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState("00:00");
  const [duration, setDuration] = useState("00:00");

  const reel = siteConfig.hero.showreel;

  const formatTime = (seconds) => {
    if (isNaN(seconds)) return "00:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins < 10 ? "0" : ""}${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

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

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
      if (e.key === " " && isOpen) {
        e.preventDefault();
        togglePlay();
      }
    };

    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.__lenis?.stop();
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "";
      window.__lenis?.start();
      if (videoRef.current) {
        videoRef.current.pause();
      }
    }

    return () => {
      document.body.style.overflow = "";
      window.__lenis?.start();
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose, togglePlay]);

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
    if (!videoRef.current) return;
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      const container = document.getElementById("showreel-container");
      if (container && container.requestFullscreen) {
        container.requestFullscreen();
      } else if (videoRef.current.requestFullscreen) {
        videoRef.current.requestFullscreen();
      }
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          data-lenis-prevent
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/92 backdrop-blur-xl p-4 md:p-8"
          onClick={onClose}
        >
          {/* Modal Container */}
          <motion.div
            id="showreel-container"
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.96, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="relative w-full max-w-5xl bg-[#08080A] rounded-none overflow-hidden border border-white/15 shadow-[0_0_80px_rgba(0,0,0,0.8)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Bar */}
            <div className="flex items-center justify-between px-6 py-4 bg-[#050505] border-b border-white/10">
              <div className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-none bg-[#E5A93C] animate-pulse" />
                <div>
                  <h3 className="font-display font-bold text-sm tracking-wide text-[#F3EFE6]">
                    {reel.title}
                  </h3>
                  <p className="text-[11px] text-[#8A867E] tracking-wider uppercase">
                    {siteConfig.studio.name} • 4K Master • {reel.duration}
                  </p>
                </div>
              </div>

              {/* Close Button */}
              <button
                type="button"
                onClick={onClose}
                data-cursor="hover"
                className="w-9 h-9 rounded-none bg-white/5 hover:bg-white/10 text-[#F3EFE6] hover:text-[#E5A93C] flex items-center justify-center transition-colors border border-white/10 cursor-pointer"
                aria-label="Close Showreel"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Video Player */}
            <div className="relative aspect-video w-full bg-black group select-none">
              <video
                ref={videoRef}
                src={reel.videoUrl}
                poster={reel.poster}
                autoPlay
                playsInline
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={handleLoadedMetadata}
                onEnded={() => setIsPlaying(false)}
                onClick={togglePlay}
                className="w-full h-full object-contain cursor-pointer"
              />

              {/* Center Play/Pause indicator on click */}
              {!isPlaying && (
                <div
                  onClick={togglePlay}
                  className="absolute inset-0 flex items-center justify-center bg-black/40 cursor-pointer transition-opacity"
                >
                  <div className="w-20 h-20 rounded-none bg-[#E5A93C] flex items-center justify-center text-[#050505] shadow-2xl transition-transform hover:scale-105 pl-1">
                    <Play className="w-8 h-8 fill-current" />
                  </div>
                </div>
              )}

              {/* Bottom Custom Control Overlay */}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/60 to-transparent p-4 md:p-6 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                {/* Progress Bar */}
                <div
                  className="w-full h-1.5 bg-white/20 hover:h-2.5 rounded-none cursor-pointer mb-3 transition-all relative overflow-hidden"
                  onClick={handleSeek}
                  data-cursor="hover"
                >
                  <div
                    className="h-full bg-[#E5A93C] rounded-none relative"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-xs text-[#F3EFE6]">
                  {/* Left Controls */}
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={togglePlay}
                      className="hover:text-[#E5A93C] transition-colors cursor-pointer"
                      data-cursor="hover"
                    >
                      {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-current" />}
                    </button>

                    <button
                      type="button"
                      onClick={toggleMute}
                      className="hover:text-[#E5A93C] transition-colors cursor-pointer"
                      data-cursor="hover"
                    >
                      {isMuted ? <VolumeX className="w-5 h-5 text-red-400" /> : <Volume2 className="w-5 h-5" />}
                    </button>

                    <span className="font-mono text-[11px] text-[#8A867E]">
                      {currentTime} / {duration}
                    </span>
                  </div>

                  {/* Right Controls */}
                  <div className="flex items-center gap-3">
                    <span className="hidden sm:inline-block text-[11px] uppercase tracking-widest text-[#8A867E]">
                      Cinema Ratio 2.39:1
                    </span>
                    <button
                      type="button"
                      onClick={toggleFullscreen}
                      className="hover:text-[#E5A93C] transition-colors cursor-pointer"
                      data-cursor="hover"
                      aria-label="Toggle Fullscreen"
                    >
                      <Maximize className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Reel Caption */}
            <div className="px-6 py-3.5 bg-[#050505] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#8A867E] border-t border-white/10">
              <p className="line-clamp-1">{reel.description}</p>
              <span className="text-[11px] text-[#E5A93C] font-mono shrink-0">
                ESC to Exit
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
