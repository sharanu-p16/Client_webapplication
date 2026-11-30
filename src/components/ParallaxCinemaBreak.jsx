import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { siteConfig } from "../data/siteConfig";

const FALLBACK_INTRO_STILL =
  "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=2400&q=85";

const PARALLAX_LANDSCAPE_STILL =
  "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=2000&q=85";

/**
 * Advanced Background Parallax sequence:
 * Frame 1: Scroll-driven downward drift intro image band (Framer Motion -28%..28% parallax on < lg, fixed shutter on lg+).
 * Block A: Oversized editorial typographic statement curtain above the window.
 * Block B: Mountain parallax window (Framer Motion -28%..28% parallax on < lg, fixed shutter on lg+).
 */
export default function ParallaxCinemaBreak() {
  const introRef = useRef(null);
  const containerRef = useRef(null);

  const { scrollYProgress: introProgress } = useScroll({
    target: introRef,
    offset: ["start end", "end start"],
  });
  const introMobileY = useTransform(introProgress, [0, 1], ["-28%", "28%"]);
  const introY = useTransform(introProgress, [0, 1], ["-10%", "10%"]);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });
  const mobileY = useTransform(scrollYProgress, [0, 1], ["-28%", "28%"]);
  const y = useTransform(scrollYProgress, [0, 1], ["-10%", "10%"]);

  const introImageUrl =
    siteConfig?.hero?.showreel?.poster || FALLBACK_INTRO_STILL;

  return (
    <>
      {/* Frame 1 — GPU Scroll Parallax on Mobile & Tablet (< lg); Fixed ClipPath Shutter on Desktop (lg+) */}
      <section
        ref={introRef}
        className="relative h-[58svh] min-h-[320px] lg:flex lg:h-screen lg:min-h-0 lg:items-center lg:justify-center w-full overflow-hidden bg-[#141413] lg:[clip-path:polygon(0%_0,100%_0%,100%_100%,0_100%)]"
      >
        {/* Mobile & Tablet (< lg) GPU Parallax Layer */}
        <motion.img
          src={introImageUrl}
          alt="Arun Films director framing shot on location"
          style={{ y: introMobileY }}
          className="lg:hidden pointer-events-none absolute -top-[30%] left-0 z-0 h-[160%] w-full object-cover will-change-transform grayscale-[45%] contrast-[1.06] brightness-[0.82]"
        />
        <div
          aria-hidden="true"
          className="lg:hidden pointer-events-none absolute inset-0 z-0 bg-gradient-to-b from-[#141413]/25 via-transparent to-[#141413]/45"
        />

        {/* Desktop (lg+) Fixed-Shutter Parallax Layer */}
        <div className="hidden lg:block lg:fixed lg:inset-auto lg:left-0 lg:top-[-10vh] lg:h-[120vh] lg:w-full pointer-events-none">
          <motion.div
            style={{ y: introY }}
            className="relative h-full w-full will-change-transform"
          >
            <img
              src={introImageUrl}
              alt="Arun Films director framing shot on location"
              className="h-full w-full object-cover grayscale-[45%] contrast-[1.06] brightness-[0.82]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-[#141413]/25 via-transparent to-[#141413]/45"
            />
          </motion.div>
        </div>
      </section>

      {/* Block A — Oversized Editorial Statement Band (light curtain above the window) */}
      <section className="relative z-10 flex min-h-[40vh] sm:min-h-[50vh] lg:min-h-[55vh] w-full items-center justify-center bg-[#faf8f1] px-6 py-16 md:py-32 lg:py-36 border-t border-[#d9d8d0]">
        <h2 className="font-display font-semibold text-center uppercase text-[#3d3826] text-[8.5vw] sm:text-[6.5vw] lg:text-[5.2vw] leading-[0.98] tracking-[-0.03em] max-w-[16ch]">
          LIGHT. MOTION. MEMORY.
        </h2>
      </section>

      {/* Block B — GPU Mountain Parallax on Mobile & Tablet (< lg); Fixed ClipPath Shutter on Desktop (lg+) */}
      <section
        ref={containerRef}
        className="relative h-[58svh] min-h-[320px] lg:flex lg:h-screen lg:min-h-0 lg:items-center lg:justify-center w-full overflow-hidden bg-[#141413] lg:[clip-path:polygon(0%_0,100%_0%,100%_100%,0_100%)]"
      >
        {/* Mobile & Tablet (< lg) Mountain GPU Parallax Layer */}
        <motion.img
          src={PARALLAX_LANDSCAPE_STILL}
          alt="Crisp monochrome alpine horizon silhouette"
          style={{ y: mobileY }}
          className="lg:hidden pointer-events-none absolute -top-[30%] left-0 z-0 h-[160%] w-full object-cover will-change-transform grayscale-[80%] sepia-[12%] contrast-[1.08] brightness-[0.72]"
        />
        <div
          aria-hidden="true"
          className="lg:hidden pointer-events-none absolute inset-0 z-0 bg-gradient-to-b from-[#141413]/35 via-transparent to-[#141413]/55"
        />

        {/* Desktop (lg+) Fixed-Shutter Mountain Parallax Layer */}
        <div className="hidden lg:block lg:fixed lg:inset-auto lg:left-0 lg:top-[-10vh] lg:h-[120vh] lg:w-full pointer-events-none">
          <motion.div
            style={{ y }}
            className="relative h-full w-full will-change-transform"
          >
            <img
              src={PARALLAX_LANDSCAPE_STILL}
              alt="Crisp monochrome alpine horizon silhouette"
              className="h-full w-full object-cover grayscale-[80%] sepia-[12%] contrast-[1.08] brightness-[0.72]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-[#141413]/35 via-transparent to-[#141413]/55"
            />
          </motion.div>
        </div>

        {/* Foreground Text Layer */}
        <div className="relative z-10 flex h-full w-full flex-col justify-between px-6 py-8 sm:py-12 lg:px-16 lg:pt-32 lg:pb-16 text-[#faf8f1]">
          <p className="self-end w-full sm:w-[55vw] md:w-[46vw] lg:w-[42vw] text-left font-sans text-sm sm:text-lg lg:text-[1.45vw] uppercase leading-[1.35] tracking-[0.04em] text-[#faf8f1]/95">
            Cinema deserves patience and honest light, even in a world rushing past.
          </p>

          <p className="text-left font-display font-semibold uppercase text-[11vw] sm:text-[8vw] lg:text-[5.2vw] leading-[0.95] tracking-[-0.02em] text-[#faf8f1]">
            ARUN FILMS
          </p>
        </div>
      </section>
    </>
  );
}
