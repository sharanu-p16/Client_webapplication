import React, { useRef } from "react";
import { motion, useScroll, useSpring } from "framer-motion";

const CONTINUOUS_RIBBON_PATH =
  "M -80 120 C 380 40, 1080 340, 1490 220 C 1220 520, 160 660, 260 1080 C 360 1480, 1260 1420, 1180 1820 C 1120 2050, 620 2120, 720 2220";

/**
 * Multi-section scroll-driven SVG ribbon wrapper spanning Statement, Services, and Process.
 */
export default function ContinuousRibbonZone({ children }) {
  const zoneRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: zoneRef,
    offset: ["start 75%", "end 65%"],
  });

  const pathLength = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 24,
    restDelta: 0.001,
  });

  return (
    <div
      ref={zoneRef}
      className="relative w-full bg-[#faf8f1] border-y border-[#d9d8d0] overflow-x-clip"
    >
      {/* Continuous Vertical S-Curve Cinema Ribbon SVG */}
      <svg
        viewBox="0 0 1440 2200"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full"
      >
        <defs>
          <linearGradient
            id="continuousAuraRibbon"
            x1="0%"
            y1="0%"
            x2="0%"
            y2="100%"
          >
            <stop offset="0%" stopColor="#3d3826" stopOpacity="0.85" />
            <stop offset="18%" stopColor="#cb6441" stopOpacity="0.9" />
            <stop offset="35%" stopColor="#cb6441" stopOpacity="0.28" />
            <stop offset="80%" stopColor="#f4997b" stopOpacity="0.26" />
            <stop offset="100%" stopColor="#cb6441" stopOpacity="0.14" />
          </linearGradient>
        </defs>

        {/* Faint Warm Sand Base Track */}
        <path
          d={CONTINUOUS_RIBBON_PATH}
          stroke="#e7e4dd"
          strokeOpacity="0.65"
          strokeWidth="18"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />

        {/* Animated Terracotta Scroll-Driven Thread */}
        <motion.path
          d={CONTINUOUS_RIBBON_PATH}
          stroke="url(#continuousAuraRibbon)"
          strokeWidth="18"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          style={{ pathLength }}
        />
      </svg>

      {/* Foreground Sections */}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
