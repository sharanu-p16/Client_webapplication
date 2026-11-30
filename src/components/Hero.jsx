import React from "react";
import { Play, ArrowRight } from "lucide-react";
import TiltedGridHero from "./ui/TiltedGridHero";
import Magnetic from "./ui/Magnetic";
import FillButton from "./ui/FillButton";
import { siteConfig } from "../data/siteConfig";
import { heroLocalGallery, portfolioItems } from "../data/portfolio";
import { scrollToSection } from "../utils/scrollToSection";

const FALLBACK_HERO_IMAGES = [
  {
    id: "hero-fallback-1",
    src: "/media/showreel_cover.jpeg",
    imageUrl: "/media/showreel_cover.jpeg",
    title: "Arun Films — Studio Showreel",
    categoryLabel: "Cinematography",
    year: "2026",
  },
  {
    id: "hero-fallback-2",
    src: "/media/wedding_01.jpeg",
    imageUrl: "/media/wedding_01.jpeg",
    title: "The Wedding Courtyard",
    categoryLabel: "Weddings",
    year: "2026",
  },
  {
    id: "hero-fallback-3",
    src: "/media/portrait_01.jpeg",
    imageUrl: "/media/portrait_01.jpeg",
    title: "Evening Portrait Study",
    categoryLabel: "Portraits",
    year: "2026",
  },
  {
    id: "hero-fallback-4",
    src: "/media/prewedding_01.jpeg",
    imageUrl: "/media/prewedding_01.jpeg",
    title: "Golden Hour Pre-Wedding",
    categoryLabel: "Weddings",
    year: "2026",
  },
];

const toSentenceLine = (str = "") =>
  str
    .toLowerCase()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());

export default function Hero({
  onOpenReel,
  onOpenShowreel,
  onBookClick,
  onScrollClick,
  onImageClick,
}) {
  const hero = siteConfig?.hero || {};

  const handleOpenShowreel = () => {
    const showreel = hero.showreel || {};
    const reelPayload = {
      id: "studio-showreel",
      title: showreel.title || "Arun Films — Studio Showreel",
      category: "Studio Showreel",
      categoryLabel: "Studio Showreel",
      type: "video",
      isVideo: true,
      mediaType: "video",
      poster: showreel.poster || hero.bgPoster,
      videoUrl: showreel.videoUrl || hero.bgVideo || "",
      aspectRatio: showreel.aspectRatio || "16/9",
    };

    if (typeof onOpenReel === "function") {
      onOpenReel(reelPayload);
      return;
    }

    if (typeof onOpenShowreel === "function") {
      onOpenShowreel();
    }
  };

  const handleBookClick = () => {
    if (typeof onBookClick === "function") {
      onBookClick();
      return;
    }
    const bookingEl = document.querySelector("#booking") || document.querySelector("#book");
    if (bookingEl) {
      scrollToSection(bookingEl);
    }
  };

  const handleScrollDown = () => {
    if (typeof onScrollClick === "function") {
      onScrollClick();
      return;
    }
    if (typeof window !== "undefined" && window.__lenis) {
      window.__lenis.scrollTo("#work", { duration: 0.55 });
      return;
    }
    window.scrollBy({ top: window.innerHeight, behavior: "smooth" });
  };

  const isImageAssetUrl = (url) => {
    if (!url || typeof url !== "string") return false;
    const trimmed = url.trim();
    if (!trimmed) return false;
    if (/\.(mp4|mov|webm)(\?.*)?$/i.test(trimmed)) return false;
    return /\.(jpe?g|png|webp|avif)(\?.*)?$/i.test(trimmed);
  };

  const seenUrls = new Set();
  const rawPool = [
    ...(Array.isArray(heroLocalGallery) ? heroLocalGallery : []),
    ...(Array.isArray(portfolioItems) ? portfolioItems : []),
  ];

  const extractedImages = rawPool
    .map((item) => {
      const candidate =
        item?.image ||
        item?.imageUrl ||
        item?.poster ||
        item?.posterUrl ||
        item?.src ||
        item?.thumbnail;
      if (!isImageAssetUrl(candidate)) return null;
      const cleanUrl = candidate.trim();
      if (seenUrls.has(cleanUrl)) return null;
      seenUrls.add(cleanUrl);
      return {
        ...item,
        src: cleanUrl,
        imageUrl: cleanUrl,
        title: item?.title || "Selected Work",
      };
    })
    .filter(Boolean);

  if (extractedImages.length < 4) {
    console.warn(
      `Hero 3D strip found only ${extractedImages.length} images; topping up from FALLBACK_HERO_IMAGES.`
    );
  }

  const heroImages =
    extractedImages.length >= 4
      ? extractedImages
      : [...extractedImages, ...FALLBACK_HERO_IMAGES].slice(0, 4);

  const line1 = toSentenceLine(hero.titleLine1 || "Sculpting Time");
  const line2 = toSentenceLine(hero.titleLine2 || "Into Cinema.");

  return (
    <TiltedGridHero
      images={heroImages}
      speed={4.2}
      tileHeight={25}
      aspectRatio={16 / 9}
      gap={18}
      axis={54}
      curve={58}
      fade={12}
      onImageClick={(img, idx) => onImageClick?.(img, idx)}
      className="relative w-full h-[100dvh] min-h-[680px] max-h-[900px] bg-[#faf8f1]"
    >
      {/* Top & Bottom Blocks framing open center where the 3D curved strip glides */}
      <div className="relative z-20 flex h-full w-full flex-col items-center justify-between pt-24 pb-6 sm:pb-8 px-6 text-center pointer-events-none">
        {/* Top Block (above the 3D strip) */}
        <header className="max-w-3xl mx-auto">
          {hero.eyebrow && (
            <p className="text-[10px] sm:text-[11px] font-mono tracking-[0.18em] sm:tracking-[0.22em] uppercase text-[#85837d] mb-2">
              {hero.eyebrow}
            </p>
          )}
          <h1 className="font-display font-semibold text-3xl sm:text-4xl md:text-5xl text-[#3d3826] tracking-[-0.02em] leading-[1.08] max-w-3xl mx-auto">
            <span className="block">{line1}</span>
            <span className="block text-[#cb6441]">{line2}</span>
          </h1>
        </header>

        {/* Bottom Block (cleanly below curved filmstrip) */}
        <div className="max-w-2xl mx-auto flex flex-col items-center w-full">
          {hero.description && (
            <p className="font-serif text-xs sm:text-base leading-[1.6] sm:leading-[1.65] text-[#525044] mb-3.5 sm:mb-4 line-clamp-2 max-w-xl px-2">
              {hero.description}
            </p>
          )}

          <div className="flex flex-wrap justify-center items-center gap-3 sm:gap-3.5 w-full mb-3.5">
            <Magnetic className="pointer-events-auto w-full xs:w-auto sm:w-auto">
              <FillButton
                variant="primary"
                onClick={handleOpenShowreel}
                className="w-full sm:w-auto min-h-[44px] px-5 py-3"
              >
                <Play className="w-3.5 h-3.5 fill-current transition-transform duration-200 group-hover:scale-110" />
                <span>{hero.primaryCta?.label || "Play Showreel"}</span>
                {hero.showreel?.duration && (
                  <span className="text-xs font-mono opacity-85">
                    [{hero.showreel.duration}]
                  </span>
                )}
              </FillButton>
            </Magnetic>

            <Magnetic className="pointer-events-auto w-full xs:w-auto sm:w-auto">
              <FillButton
                variant="secondary"
                onClick={handleBookClick}
                className="w-full sm:w-auto min-h-[44px] px-5 py-3"
              >
                <span>{hero.secondaryCta?.label || "Book a Shoot"}</span>
                <ArrowRight className="w-4 h-4 text-current transition-transform duration-200 group-hover:translate-x-1" />
              </FillButton>
            </Magnetic>
          </div>

          <button
            type="button"
            onClick={handleScrollDown}
            aria-label="Explore Works"
            className="pointer-events-auto inline-flex items-center gap-2 text-[#85837d] hover:text-[#cb6441] transition-colors cursor-pointer rounded-md px-2 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1b7ede] focus-visible:ring-offset-2 focus-visible:ring-offset-[#faf8f1]"
          >
            <span className="text-xs font-sans font-medium tracking-wide">
              Explore Works
            </span>
            <svg
              className="w-3.5 h-3.5 text-[#cb6441] animate-bounce"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>
        </div>
      </div>
    </TiltedGridHero>
  );
}
