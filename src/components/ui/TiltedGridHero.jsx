import React, { useEffect, useId, useMemo, useRef, useState } from "react";

const cn = (...classes) => classes.filter(Boolean).join(" ");

const SLICES = 16;
const CAMERA = 2.4;
const MAX_WIDTH = 55;

const FALLBACK_IMAGES = [
  {
    src: "/media/showreel_cover.jpeg",
    title: "Arun Films — Studio Showreel",
  },
  {
    src: "/media/wedding_01.jpeg",
    title: "The Wedding Courtyard",
  },
  {
    src: "/media/portrait_01.jpeg",
    title: "Evening Portrait Study",
  },
  {
    src: "/media/prewedding_01.jpeg",
    title: "Golden Hour Pre-Wedding",
  },
];

const isValidImageSrc = (src) => {
  if (!src || typeof src !== "string") return false;
  const trimmed = src.trim();
  if (!trimmed) return false;
  if (/\.(mp4|mov|webm)(\?.*)?$/i.test(trimmed)) return false;
  return (
    /\.(jpe?g|png|webp|avif)(\?.*)?$/i.test(trimmed) ||
    trimmed.startsWith("data:image/")
  );
};

function arc(t, radius, sweepRad, fadePct) {
  const halfSweep = sweepRad / 2;
  const theta = halfSweep - t * sweepRad;
  const x = radius * Math.sin(theta);
  const z = radius * (1 - Math.cos(theta)) - radius * 0.14;
  const rotateYDeg = (-theta * 180) / Math.PI;

  const fadeEdge = Math.max(0.02, Math.min(0.45, fadePct / 100));
  let opacity = 1;
  if (t < fadeEdge) {
    opacity = t / fadeEdge;
  } else if (t > 1 - fadeEdge) {
    opacity = (1 - t) / fadeEdge;
  }

  return {
    x,
    z,
    rotateYDeg,
    opacity: Math.max(0, Math.min(1, opacity)),
  };
}

function measure(
  rawWidth,
  rawHeight,
  tileHeight,
  aspectRatio,
  gap,
  bend,
  fade,
  speed,
  safeId
) {
  const width = Math.max(320, rawWidth);
  const height = Math.max(480, rawHeight);

  const rawTileHeightPx = (tileHeight / 100) * height;
  const rawTileWidthPx = rawTileHeightPx * aspectRatio;
  const maxTileWidthPx = (MAX_WIDTH / 100) * width;
  const tileWidthPx = Math.min(rawTileWidthPx, maxTileWidthPx);
  const tileHeightPx = tileWidthPx / aspectRatio;

  const tileWCqw = (tileWidthPx / width) * 100;
  const tileHCqh = (tileHeightPx / height) * 100;

  const gapPx = (gap / 100) * tileWidthPx;
  const pitch = Math.max(24, tileWidthPx + gapPx);

  const sweep = width * 0.5 + tileWidthPx * 1.25;
  const columns = Math.min(
    60,
    Math.max(8, Math.ceil((2 * sweep) / Math.max(pitch, 1)) + 2)
  );
  const totalArcPx = columns * pitch;

  const clampedBend = Math.max(5, Math.min(75, bend));
  const halfVisibleRad = ((clampedBend * Math.PI) / 180) * 0.5;
  const minRadiusForViewport =
    (width * 0.5) / Math.max(0.06, Math.sin(halfVisibleRad));
  const radiusPx = Math.max(
    minRadiusForViewport,
    totalArcPx / (Math.PI * 0.72)
  );

  const totalSweepRad = totalArcPx / radiusPx;
  const stepSpeed = Math.max(1.2, speed);
  const duration = columns * stepSpeed;

  const orbit = `tgho${safeId}`;
  const stops = [];
  for (let s = 0; s <= SLICES; s++) {
    const progress = s / SLICES;
    const pct = (progress * 100).toFixed(2);
    const { x, z, rotateYDeg, opacity } = arc(
      progress,
      radiusPx,
      totalSweepRad,
      fade
    );
    stops.push(
      `${pct}% { opacity: ${opacity.toFixed(3)}; transform: translate3d(calc(-50% + ${x.toFixed(
        2
      )}px), -50%, ${z.toFixed(2)}px) rotateY(${rotateYDeg.toFixed(2)}deg); }`
    );
  }

  return {
    width,
    height,
    tileWCqw,
    tileHCqh,
    columns,
    perspectivePx: CAMERA * width,
    duration,
    stepSpeed,
    orbit,
    keyframesCss: `@keyframes ${orbit} {\n${stops.join("\n")}\n}`,
  };
}

export default function TiltedGridHero({
  images = [],
  speed = 4.2,
  tileHeight = 25,
  aspectRatio = 16 / 9,
  gap = 18,
  axis = 54,
  curve = 55,
  bend,
  fade = 12,
  onImageClick,
  className = "",
  style,
  children,
}) {
  const containerRef = useRef(null);
  const safeId = useId().replace(/[^a-zA-Z0-9]/g, "") || "band";
  const resolvedBend = bend ?? curve;

  const [layout, setLayout] = useState(() =>
    measure(
      typeof window !== "undefined" ? window.innerWidth : 1280,
      typeof window !== "undefined"
        ? Math.min(900, Math.max(680, window.innerHeight))
        : 760,
      tileHeight,
      aspectRatio,
      gap,
      resolvedBend,
      fade,
      speed,
      safeId
    )
  );

  const safeImages = useMemo(() => {
    const normalized = (Array.isArray(images) ? images : [])
      .map((item, idx) => {
        if (typeof item === "string") {
          return isValidImageSrc(item)
            ? { src: item, title: `Frame ${idx + 1}` }
            : null;
        }
        const candidate =
          item?.src ||
          item?.image ||
          item?.imageUrl ||
          item?.poster ||
          item?.posterUrl ||
          item?.thumbnail;
        if (item && isValidImageSrc(candidate)) {
          return {
            ...item,
            src: candidate.trim(),
            title: item.title || `Frame ${idx + 1}`,
          };
        }
        return null;
      })
      .filter(Boolean);

    return normalized.length > 0 ? normalized : FALLBACK_IMAGES;
  }, [images]);

  useEffect(() => {
    safeImages.forEach((item) => {
      const img = new Image();
      img.src = item.src;
    });
  }, [safeImages]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;

    const applySize = (w, h) => {
      if (w > 0 && h > 0) {
        setLayout(
          measure(
            w,
            h,
            tileHeight,
            aspectRatio,
            gap,
            resolvedBend,
            fade,
            speed,
            safeId
          )
        );
      }
    };

    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      window.requestAnimationFrame(() => applySize(rect.width, rect.height));
    }

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (!entry) return;
        const { width, height } = entry.contentRect;
        applySize(width, height);
      });
      observer.observe(el);
      return () => observer.disconnect();
    }

    const handleResize = () => {
      const nextRect = el.getBoundingClientRect();
      applySize(nextRect.width, nextRect.height);
    };
    window.addEventListener("resize", handleResize, { passive: true });
    return () => window.removeEventListener("resize", handleResize);
  }, [tileHeight, aspectRatio, gap, resolvedBend, fade, speed, safeId]);

  const [slotImages, setSlotImages] = useState({});
  const nextImageCursorRef = useRef(0);

  const handleTileIteration = (slotIdx) => {
    if (safeImages.length <= 1) return;
    const nextIdx =
      (layout.columns + nextImageCursorRef.current) % safeImages.length;
    nextImageCursorRef.current =
      (nextImageCursorRef.current + 1) % safeImages.length;
    setSlotImages((prev) => ({
      ...prev,
      [slotIdx]: nextIdx,
    }));
  };

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative w-full overflow-hidden bg-[#faf8f1]",
        className || "h-[100dvh] min-h-[680px] max-h-[900px]"
      )}
      style={{ containerType: "size", ...style }}
    >
      <style>{`${layout.keyframesCss}\n.tgh-track:hover .tgh-tile { animation-play-state: paused !important; }`}</style>

      {/* Curved 3D filmstrip band */}
      <div
        className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
        style={{
          perspective: `${layout.perspectivePx}px`,
          perspectiveOrigin: "50% 50%",
        }}
      >
        <div
          className="tgh-track pointer-events-none relative w-full h-full"
          style={{ transformStyle: "preserve-3d" }}
        >
          {Array.from({ length: layout.columns }).map((_, t) => {
            const imgIndex = (slotImages[t] ?? t) % safeImages.length;
            const img = safeImages[imgIndex] || FALLBACK_IMAGES[0];

            return (
              <div
                key={t}
                role="button"
                tabIndex={0}
                aria-label={`View ${img.title || `Frame ${imgIndex + 1}`} in lightbox`}
                onClick={() => onImageClick?.(img, imgIndex)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onImageClick?.(img, imgIndex);
                  }
                }}
                onAnimationIteration={() => handleTileIteration(t)}
                className="tgh-tile group/tile pointer-events-auto cursor-pointer absolute bg-[#ede8d9] border border-[#d9d8d0] hover:border-[#cb6441] rounded-l-md rounded-r-md overflow-hidden shadow-[0_12px_30px_rgba(61,56,38,0.14)] hover:shadow-[0_16px_38px_rgba(203,100,65,0.24)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1b7ede] transition-[border-color,box-shadow] duration-200"
                style={{
                  top: `${axis}%`,
                  left: "50cqw",
                  width: `${layout.tileWCqw.toFixed(3)}cqw`,
                  height: `${layout.tileHCqh.toFixed(3)}cqh`,
                  backfaceVisibility: "hidden",
                  transformStyle: "preserve-3d",
                  willChange: "transform",
                  animation: `${layout.orbit} ${layout.duration}s linear ${(-t * layout.stepSpeed).toFixed(
                    3
                  )}s infinite`,
                }}
              >
                <img
                  src={img.src}
                  alt={img.title || `Frame ${t + 1}`}
                  loading="eager"
                  decoding="async"
                  draggable={false}
                  className="w-full h-full object-cover object-[50%_25%] rounded-l-md rounded-r-md select-none transition-[filter] duration-200 group-hover/tile:brightness-105 group-hover/tile:contrast-[1.06]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#3d3826]/30 via-transparent to-transparent" />
                <span className="pointer-events-none absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-md bg-[#faf8f1]/95 border border-[#cb6441]/60 px-2 py-1 text-[10px] font-mono font-medium text-[#3d3826] shadow-sm opacity-0 translate-y-1 transition-all duration-200 group-hover/tile:opacity-100 group-hover/tile:translate-y-0">
                  View frame &#8599;
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Foreground Hero UI */}
      {children}
    </div>
  );
}
