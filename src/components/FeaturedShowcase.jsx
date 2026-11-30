import React, { useState } from "react";
import { MoveHorizontal, ArrowDown } from "lucide-react";
import { portfolioItems } from "../data/portfolio";
import { scrollToSection } from "../utils/scrollToSection";
import PinnedFilmstrip from "./PinnedFilmstrip";
import LightboxModal from "./LightboxModal";

export default function FeaturedShowcase() {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const scrollToPortfolio = () => {
    scrollToSection("#work");
  };

  const handleSelectFrame = (index) => {
    setSelectedIndex(index);
    setLightboxOpen(true);
  };

  return (
    <section
      id="showcase"
      className="relative bg-[#f7f5ee] border-t border-[#d9d8d0] scroll-mt-20"
    >
      <div className="max-w-[1200px] mx-auto px-6 md:px-10 py-20 md:py-28">
        {/* Asymmetric 12-Column Split Section Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end mb-12 md:mb-14">
          <div className="lg:col-span-7 text-left">
            <span className="font-mono text-xs text-[#85837d] block mb-2.5">
              01 / Featured Archive
            </span>
            <h2 className="font-display font-semibold text-3xl md:text-5xl tracking-[-0.02em] leading-[1.12] text-[#3d3826]">
              Spatial Motion &amp; Archival Stills
            </h2>
          </div>

          <div className="lg:col-span-5 lg:self-end text-left">
            <p className="font-serif text-base md:text-lg leading-[1.65] text-[#525044] max-w-[46ch]">
              A gliding 35mm contact strip across our latest cinema motion reels and medium-format photography.
            </p>
          </div>
        </div>

        {/* Bounded Filmstrip Container */}
        <div className="relative w-full h-[62vh] sm:h-[68vh] min-h-[420px] max-h-[620px] rounded-[10px] overflow-hidden border border-[#d9d8d0] bg-[#ede8d9] shadow-[0_1px_3px_rgba(61,56,38,0.06)]">
          {/* Subtle Warm Edge Fades */}
          <div className="absolute inset-y-0 left-0 w-12 sm:w-16 bg-gradient-to-r from-[#ede8d9] to-transparent pointer-events-none z-20" />
          <div className="absolute inset-y-0 right-0 w-12 sm:w-16 bg-gradient-to-l from-[#ede8d9] to-transparent pointer-events-none z-20" />

          {/* Top Bar Cue */}
          <div className="absolute top-4 inset-x-4 sm:inset-x-6 z-30 flex items-center justify-between pointer-events-none">
            <span className="inline-flex items-center gap-2 text-xs font-mono text-[#525044] bg-[#fcfcfc]/95 px-3 py-1.5 rounded-md border border-[#d9d8d0] shadow-[0_1px_3px_rgba(61,56,38,0.06)]">
              <MoveHorizontal className="w-3.5 h-3.5 text-[#cb6441]" />
              <span>Drag to scrub frames</span>
            </span>

            <span className="hidden sm:inline-block text-xs font-mono text-[#85837d] bg-[#fcfcfc]/95 px-3 py-1.5 rounded-md border border-[#d9d8d0]">
              Click any frame to open reel
            </span>
          </div>

          {/* The Filmstrip Component */}
          <PinnedFilmstrip items={portfolioItems} onSelectItem={handleSelectFrame} />

          {/* Bottom Bar Actions */}
          <div className="absolute inset-x-4 sm:inset-x-6 bottom-4 z-30 flex items-center justify-between pointer-events-none">
            <span className="text-xs font-mono text-[#525044] bg-[#fcfcfc]/95 px-3 py-1.5 rounded-md border border-[#d9d8d0]">
              35mm Contact Strip
            </span>

            <button
              type="button"
              onClick={scrollToPortfolio}
              aria-label="Scroll to Selected Works"
              className="pointer-events-auto inline-flex items-center gap-2 text-sm font-sans font-medium text-[#525044] hover:text-[#3d3826] bg-[#fcfcfc]/95 hover:bg-[#e7e4dd] px-4 py-2 rounded-md border border-[#d9d8d0] transition-colors cursor-pointer shadow-[0_1px_3px_rgba(61,56,38,0.06)]"
            >
              <span>Explore Works Grid</span>
              <ArrowDown className="w-3.5 h-3.5 text-[#cb6441]" />
            </button>
          </div>
        </div>
      </div>

      {/* Lightbox Viewer for Filmstrip Frames */}
      <LightboxModal
        isOpen={lightboxOpen}
        items={portfolioItems}
        currentIndex={selectedIndex}
        onClose={() => setLightboxOpen(false)}
        onNavigate={(newIdx) => setSelectedIndex(newIdx)}
      />
    </section>
  );
}
