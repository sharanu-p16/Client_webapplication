import React, { useRef, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Play } from "lucide-react";

const optimizeThumbUrl = (url) => {
  if (!url || typeof url !== "string") return url;
  return url.includes("images.unsplash.com")
    ? url.replace(/w=\d+/, "w=900").replace(/q=\d+/, "q=80")
    : url;
};

/**
 * Lightweight 35mm horizontal filmstrip archive.
 * Desktop: GPU-accelerated infinite smooth drift + drag-to-scrub (never blocks page scroll).
 * Mobile: native horizontal touch snap-scroll strip.
 */
export default function PinnedFilmstrip({ items = [], onSelectItem }) {
  const containerRef = useRef(null);
  const trackRef = useRef(null);
  const offsetRef = useRef(0);
  const velocityRef = useRef(0);
  const isDraggingRef = useRef(false);
  const isHoveredRef = useRef(false);
  const dragMovedRef = useRef(false);
  const lastXRef = useRef(0);
  const [isDesktop, setIsDesktop] = useState(true);

  useEffect(() => {
    const check = () => setIsDesktop(window.innerWidth >= 768);
    check();
    window.addEventListener("resize", check, { passive: true });
    return () => window.removeEventListener("resize", check);
  }, []);

  // Desktop GPU-accelerated filmstrip loop (pauses when offscreen or hidden)
  useEffect(() => {
    if (!isDesktop || items.length === 0) return;
    const container = containerRef.current;
    const track = trackRef.current;
    if (!container || !track) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let rafId = 0;
    let lastTime = performance.now();
    let isVisible = true;
    let isTabActive = !document.hidden;

    const step = (now) => {
      if (!isVisible || !isTabActive) {
        rafId = 0;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const halfWidth = track.scrollWidth / 2;
      if (halfWidth > 0) {
        if (!isDraggingRef.current) {
          const baseDrift = isHoveredRef.current || motionQuery.matches ? 0 : 42;
          offsetRef.current -= (baseDrift + velocityRef.current) * dt;
          velocityRef.current *= Math.pow(0.9, dt * 60);
        }

        if (offsetRef.current <= -halfWidth) {
          offsetRef.current += halfWidth;
        } else if (offsetRef.current > 0) {
          offsetRef.current -= halfWidth;
        }

        track.style.transform = `translate3d(${offsetRef.current}px, 0, 0)`;
      }

      rafId = requestAnimationFrame(step);
    };

    const start = () => {
      if (!rafId && isVisible && isTabActive) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(step);
      }
    };

    const stop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) start();
        else stop();
      },
      { threshold: 0.05 }
    );

    const onVisibilityChange = () => {
      isTabActive = !document.hidden;
      if (isTabActive) start();
      else stop();
    };

    observer.observe(container);
    document.addEventListener("visibilitychange", onVisibilityChange);
    start();

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      stop();
    };
  }, [isDesktop, items.length]);

  const handlePointerDown = (e) => {
    isDraggingRef.current = true;
    dragMovedRef.current = false;
    lastXRef.current = e.clientX;
    velocityRef.current = 0;
  };

  const handlePointerMove = (e) => {
    if (!isDraggingRef.current || !trackRef.current) return;
    const dx = e.clientX - lastXRef.current;
    if (Math.abs(dx) > 3) dragMovedRef.current = true;
    lastXRef.current = e.clientX;
    offsetRef.current += dx;
    velocityRef.current = -dx * 8;
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  const nudge = (direction) => {
    velocityRef.current += direction * 900;
  };

  if (items.length === 0) return null;

  // Mobile: native smooth snap-scroll strip
  if (!isDesktop) {
    return (
      <div className="w-full h-full flex items-center px-4 overflow-x-auto snap-x snap-mandatory gap-4 no-scrollbar">
        {items.map((item, idx) => {
          const thumb = optimizeThumbUrl(
            item.mediaType === "video" ? item.posterUrl : item.imageUrl
          );
          return (
            <button
              type="button"
              key={item.id || idx}
              onClick={() => onSelectItem?.(idx)}
              className="relative shrink-0 w-72 h-64 rounded-[10px] overflow-hidden snap-center border border-[#d9d8d0] bg-[#fcfcfc] text-left shadow-[0_1px_3px_rgba(61,56,38,0.06)] flex flex-col"
            >
              <div className="relative flex-1 w-full overflow-hidden bg-[#ede8d9]">
                <img
                  src={thumb}
                  alt={item.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-2.5 left-2.5 text-[11px] font-mono text-[#3d3826] bg-[#faf8f1]/95 border border-[#d9d8d0] px-2 py-0.5 rounded-md">
                  {String(idx + 1).padStart(2, "0")}
                </span>
              </div>
              <div className="p-3 bg-[#fcfcfc] border-t border-[#d9d8d0] w-full">
                <span className="text-[11px] font-mono text-[#85837d] block">
                  {item.categoryLabel}
                </span>
                <p className="text-sm font-display font-semibold text-[#3d3826] truncate">
                  {item.title}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    );
  }

  // Duplicate items once for seamless infinite wrap
  const filmstripItems = [...items, ...items];

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => {
        isHoveredRef.current = true;
      }}
      onMouseLeave={() => {
        isHoveredRef.current = false;
        handlePointerUp();
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      className="relative w-full h-full flex items-center overflow-hidden cursor-grab active:cursor-grabbing select-none"
    >
      {/* Left / Right Nudge Controls */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          nudge(-1);
        }}
        aria-label="Previous filmstrip frames"
        className="absolute left-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-md bg-[#fcfcfc]/95 hover:bg-[#cb6441] text-[#3d3826] hover:text-white border border-[#d9d8d0] flex items-center justify-center transition-colors cursor-pointer shadow-[0_1px_3px_rgba(61,56,38,0.08)]"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          nudge(1);
        }}
        aria-label="Next filmstrip frames"
        className="absolute right-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-md bg-[#fcfcfc]/95 hover:bg-[#cb6441] text-[#3d3826] hover:text-white border border-[#d9d8d0] flex items-center justify-center transition-colors cursor-pointer shadow-[0_1px_3px_rgba(61,56,38,0.08)]"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Contact Strip Track */}
      <div
        ref={trackRef}
        className="flex items-center gap-6 px-6 will-change-transform"
      >
        {filmstripItems.map((item, idx) => {
          const originalIdx = idx % items.length;
          const thumb = optimizeThumbUrl(
            item.mediaType === "video" ? item.posterUrl : item.imageUrl
          );
          const isVideo = item.mediaType === "video";

          return (
            <div
              key={`${item.id || originalIdx}-${idx}`}
              onClick={() => {
                if (!dragMovedRef.current) {
                  onSelectItem?.(originalIdx);
                }
              }}
              className="group/frame relative shrink-0 w-[330px] lg:w-[390px] rounded-[10px] border border-[#d9d8d0] hover:border-[#cb6441]/70 bg-[#fcfcfc] overflow-hidden cursor-pointer transition-colors duration-200 shadow-[0_2px_10px_rgba(61,56,38,0.08)] flex flex-col"
            >
              <div className="relative w-full h-[215px] sm:h-[245px] overflow-hidden bg-[#ede8d9]">
                <img
                  src={thumb}
                  alt={item.title}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover/frame:scale-105 pointer-events-none"
                />

                {/* Frame Number + Media Cue */}
                <div className="absolute top-3 inset-x-3 flex items-center justify-between pointer-events-none">
                  <span className="text-[11px] font-mono text-[#3d3826] bg-[#faf8f1]/95 border border-[#d9d8d0] px-2.5 py-0.5 rounded-md">
                    Frame {String(originalIdx + 1).padStart(2, "0")}
                  </span>
                  {isVideo && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-sans font-medium bg-[#cb6441] text-white px-2.5 py-0.5 rounded-md">
                      <Play className="w-2.5 h-2.5 fill-current" />
                      Reel
                    </span>
                  )}
                </div>
              </div>

              {/* Clean Left-Aligned Caption Plate */}
              <div className="p-4 bg-[#fcfcfc] border-t border-[#d9d8d0] text-left">
                <span className="text-xs font-mono text-[#85837d] block mb-0.5">
                  {item.categoryLabel} • {item.year}
                </span>
                <h3 className="font-display font-semibold text-base text-[#3d3826] truncate">
                  {item.title}
                </h3>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
