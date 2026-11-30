import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { heroLocalGallery } from "../data/portfolio";

const FALLBACK_THUMBS = [
  "/media/wedding_01.jpeg",
  "/media/portrait_02_girl.jpeg",
  "/media/prewedding_01.jpeg",
];

function Phrase({ src, phrase, italicAccent = false }) {
  return (
    <div className="flex items-center gap-4 sm:gap-6 md:gap-8 px-3 sm:px-4 md:px-6 shrink-0">
      <p
        className={
          italicAccent
            ? "font-serif italic font-normal text-[7.5vw] sm:text-[5.5vw] lg:text-[4.6vw] leading-[1.15] text-[#cb6441]"
            : "font-display font-semibold tracking-[-0.03em] text-[7.5vw] sm:text-[5.5vw] lg:text-[4.6vw] leading-[1.15] text-[#3d3826]"
        }
      >
        {phrase}
      </p>
      <span className="relative inline-block h-[9vw] sm:h-[7vw] min-h-[34px] max-h-[68px] aspect-[16/9] overflow-hidden rounded-[8px] border border-[#d9d8d0] bg-[#ede8d9] shrink-0">
        <img
          src={src}
          alt=""
          className="h-full w-full object-cover object-[50%_25%]"
          loading="lazy"
        />
      </span>
    </div>
  );
}

function Slide({
  src,
  phrase,
  direction,
  left,
  progress,
  italicAccent = false,
}) {
  const dir = direction === "left" ? -1 : 1;
  const translateX = useTransform(progress, [0, 1], [-160 * dir, 160 * dir]);

  return (
    <motion.div
      style={{ x: translateX, left }}
      className="relative flex whitespace-nowrap will-change-transform"
    >
      <Phrase src={src} phrase={phrase} italicAccent={italicAccent} />
      <Phrase src={src} phrase={phrase} italicAccent={italicAccent} />
      <Phrase src={src} phrase={phrase} italicAccent={italicAccent} />
    </motion.div>
  );
}

/**
 * Three-row bidirectional horizontal scroll-linked text & frame parallax marquee.
 */
export default function TextParallaxBand() {
  const containerRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const gallery = Array.isArray(heroLocalGallery) ? heroLocalGallery : [];
  const pickThumb = (galleryIdx, fallbackIdx) =>
    gallery[galleryIdx]?.imageUrl ||
    gallery[galleryIdx]?.src ||
    FALLBACK_THUMBS[fallbackIdx] ||
    FALLBACK_THUMBS[0];

  const thumb1 = pickThumb(1, 0);
  const thumb2 = pickThumb(5, 1);
  const thumb3 = pickThumb(3, 2);

  return (
    <section
      ref={containerRef}
      className="relative z-10 w-full overflow-hidden bg-[#faf8f1] border-y border-[#d9d8d0] py-12 md:py-20 select-none"
    >
      <div className="flex flex-col gap-3 md:gap-4">
        <Slide
          src={thumb1}
          phrase="Narrative Cinema"
          direction="left"
          left="-32%"
          progress={scrollYProgress}
        />
        <Slide
          src={thumb2}
          phrase="Editorial Stills"
          direction="right"
          left="-18%"
          progress={scrollYProgress}
          italicAccent={true}
        />
        <Slide
          src={thumb3}
          phrase="35mm & Digital"
          direction="left"
          left="-42%"
          progress={scrollYProgress}
        />
      </div>
    </section>
  );
}
