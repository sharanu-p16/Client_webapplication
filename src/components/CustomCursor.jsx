import React, { useEffect, useRef, useState } from "react";

/**
 * Lightweight GPU-composited trailing cursor accent for desktop devices.
 * Keeps the native hardware OS pointer visible for zero-latency tracking while
 * rendering a responsive amber halo and PLAY badge via direct transform updates.
 */
export default function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const ringRef = useRef(null);
  const labelRef = useRef(null);

  useEffect(() => {
    const pointerQuery = window.matchMedia("(pointer: fine)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const updateEnabled = () => {
      const shouldEnable =
        pointerQuery.matches &&
        !motionQuery.matches &&
        window.innerWidth >= 768;
      setEnabled(shouldEnable);
    };

    updateEnabled();
    pointerQuery.addEventListener("change", updateEnabled);
    motionQuery.addEventListener("change", updateEnabled);
    window.addEventListener("resize", updateEnabled, { passive: true });

    return () => {
      pointerQuery.removeEventListener("change", updateEnabled);
      motionQuery.removeEventListener("change", updateEnabled);
      window.removeEventListener("resize", updateEnabled);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const target = { x: -100, y: -100 };
    const current = { x: -100, y: -100 };
    let scaleTarget = 1;
    let scaleCurrent = 1;
    let rafId = 0;
    let isVisible = false;
    let activeType = "default";

    const applyVisualState = (type) => {
      if (type === activeType) return;
      activeType = type;

      const ring = ringRef.current;
      const label = labelRef.current;
      if (!ring) return;

      if (type === "play") {
        scaleTarget = 1.65;
        ring.style.borderColor = "rgba(229, 169, 60, 0.95)";
        ring.style.backgroundColor = "rgba(229, 169, 60, 0.16)";
        if (label) label.style.opacity = "1";
      } else if (type === "hover") {
        scaleTarget = 1.35;
        ring.style.borderColor = "rgba(229, 169, 60, 0.85)";
        ring.style.backgroundColor = "rgba(229, 169, 60, 0.08)";
        if (label) label.style.opacity = "0";
      } else {
        scaleTarget = 1;
        ring.style.borderColor = "rgba(245, 245, 242, 0.35)";
        ring.style.backgroundColor = "transparent";
        if (label) label.style.opacity = "0";
      }

      if (isVisible && !rafId) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const tick = () => {
      const ring = ringRef.current;
      if (!ring) {
        rafId = 0;
        return;
      }

      const dx = target.x - current.x;
      const dy = target.y - current.y;
      const ds = scaleTarget - scaleCurrent;

      // High-responsiveness lerp (~35% per frame) keeps the accent ring snappy
      current.x += dx * 0.38;
      current.y += dy * 0.38;
      scaleCurrent += ds * 0.3;

      const settled =
        Math.abs(dx) < 0.2 &&
        Math.abs(dy) < 0.2 &&
        Math.abs(ds) < 0.01;

      if (settled) {
        current.x = target.x;
        current.y = target.y;
        scaleCurrent = scaleTarget;
      }

      ring.style.transform = `translate3d(${current.x}px, ${current.y}px, 0) translate(-50%, -50%) scale(${scaleCurrent})`;

      if (settled) {
        rafId = 0;
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    const handlePointerMove = (e) => {
      target.x = e.clientX;
      target.y = e.clientY;

      if (!isVisible) {
        isVisible = true;
        current.x = target.x;
        current.y = target.y;
        if (ringRef.current) {
          ringRef.current.style.opacity = "1";
        }
      }

      if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const handlePointerOver = (e) => {
      const el = e.target?.closest?.("button, a, input, select, textarea, [data-cursor]");
      if (el) {
        const custom = el.getAttribute("data-cursor");
        applyVisualState(custom === "play" ? "play" : "hover");
      } else {
        applyVisualState("default");
      }
    };

    const handlePointerLeave = () => {
      isVisible = false;
      if (ringRef.current) {
        ringRef.current.style.opacity = "0";
      }
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerover", handlePointerOver, { passive: true });
    document.addEventListener("mouseleave", handlePointerLeave);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerover", handlePointerOver);
      document.removeEventListener("mouseleave", handlePointerLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={ringRef}
      aria-hidden="true"
      className="fixed top-0 left-0 w-7 h-7 rounded-full border pointer-events-none z-[9999] flex items-center justify-center will-change-transform transition-[border-color,background-color,opacity] duration-150"
      style={{
        opacity: 0,
        borderColor: "rgba(245, 245, 242, 0.35)",
        transform: "translate3d(-100px, -100px, 0) translate(-50%, -50%) scale(1)",
      }}
    >
      <span
        ref={labelRef}
        className="text-[7px] font-display font-bold tracking-widest text-[#E5A93C] uppercase transition-opacity duration-150"
        style={{ opacity: 0 }}
      >
        PLAY
      </span>
    </div>
  );
}
