import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { siteConfig } from "../data/siteConfig";
import { portfolioItems } from "../data/portfolio";
import { scrollToSection } from "../utils/scrollToSection";
import Magnetic from "./ui/Magnetic";
import FillButton from "./ui/FillButton";

const LUMIO_EASE = [0.76, 0, 0.24, 1];

const FALLBACK_MENU_IMAGES = [
  "/media/showreel_cover.jpeg",
  "/media/portrait_04_girl.jpeg",
  "/media/reel03_coverpage.jpeg",
  "/media/Arun.jpeg",
  "/media/wedding_01.jpeg",
];

const toWordmarkCase = (str = "") =>
  str
    .toLowerCase()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());

export default function Navbar({ onBookClick }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const navMenuItems = useMemo(() => {
    const pickStill = (idx, fallbackIdx) => {
      const item = portfolioItems?.[idx];
      return (
        item?.poster ||
        item?.posterUrl ||
        item?.imageUrl ||
        FALLBACK_MENU_IMAGES[fallbackIdx]
      );
    };

    return [
      {
        id: "work",
        label: "Selected Work",
        href: "#work",
        image: pickStill(0, 0),
        caption: "Wedding Films, Commercials & Visual Essays",
      },
      {
        id: "services",
        label: "Services",
        href: "#services",
        image: pickStill(15, 1),
        caption: "Weddings, Brand Films & Editorial Portraits",
      },
      {
        id: "process",
        label: "Process",
        href: "#process",
        image: pickStill(7, 2),
        caption: "Discovery to Private 4K Online Delivery",
      },
      {
        id: "about",
        label: "About",
        href: "#about",
        image: pickStill(17, 3),
        caption: "Arun Films · Hubballi–Dharwad, Karnataka",
      },
      {
        id: "booking",
        label: "Book a Shoot",
        href: "#booking",
        image: pickStill(2, 4),
        caption: "Booking 2026 / 2027 Production Seasons",
      },
    ];
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setHoveredIndex(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  const closeMenu = () => {
    setMenuOpen(false);
    setHoveredIndex(null);
  };

  const handleNavClick = (e, href) => {
    e.preventDefault();
    closeMenu();
    if ((href === "#booking" || href === "#book") && onBookClick) {
      onBookClick();
      return;
    }
    scrollToSection(href);
  };

  const activePreviewIndex = hoveredIndex ?? 0;
  const activePreview = navMenuItems[activePreviewIndex] || navMenuItems[0];

  return (
    <>
      {/* Dim Clickable Page Backdrop When Editorial Menu Is Open */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            key="editorial-nav-backdrop"
            data-lenis-prevent
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: LUMIO_EASE }}
            onClick={closeMenu}
            aria-hidden="true"
            className="fixed inset-0 z-40 bg-[#3d3826]/35 backdrop-blur-[2px]"
          />
        )}
      </AnimatePresence>

      {/* Fixed Top Bar + Anchored Full-Width Editorial Panel */}
      <div className="fixed top-0 left-0 right-0 z-50">
        <header
          className={`relative z-20 bg-[#faf8f1]/90 backdrop-blur-md border-b border-[#d9d8d0] transition-[padding,box-shadow] duration-200 ${
            scrolled ? "py-3 shadow-[0_1px_3px_rgba(61,56,38,0.06)]" : "py-4"
          }`}
        >
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 md:px-10 flex items-center justify-between sm:grid sm:grid-cols-[1fr_auto_1fr] gap-2 sm:gap-4">
            {/* Left: Clean Poppins Wordmark */}
            <div className="flex items-center min-w-0">
              <a
                href="#"
                onClick={closeMenu}
                className="group text-left rounded-md py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1b7ede] focus-visible:ring-offset-2 focus-visible:ring-offset-[#faf8f1]"
              >
                <span className="font-display font-semibold text-base sm:text-lg text-[#3d3826] tracking-[-0.02em] block whitespace-nowrap group-hover:text-[#cb6441] transition-colors">
                  {toWordmarkCase(siteConfig.studio.name)}
                </span>
              </a>
            </div>

            {/* Center: Tactile Menu / Close Toggle */}
            <div className="flex items-center justify-center shrink-0">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen((prev) => !prev);
                  setHoveredIndex(null);
                }}
                aria-expanded={menuOpen}
                aria-controls="studio-editorial-menu"
                aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
                className="group inline-flex min-h-[44px] items-center gap-2.5 rounded-md border border-[#d9d8d0] bg-[#fcfcfc] hover:bg-[#ede8d9] hover:border-[#b4b1a3] px-3.5 py-2 text-xs font-mono uppercase tracking-[0.16em] text-[#3d3826] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1b7ede] focus-visible:ring-offset-2 focus-visible:ring-offset-[#faf8f1]"
              >
                <span
                  className="relative w-4 h-[12px] flex flex-col justify-between items-center"
                  aria-hidden="true"
                >
                  <motion.span
                    animate={
                      menuOpen
                        ? { rotate: 45, y: 5.25 }
                        : { rotate: 0, y: 0 }
                    }
                    transition={{ duration: 0.32, ease: LUMIO_EASE }}
                    className="block w-4 h-[1.5px] bg-[#3d3826] rounded-full origin-center"
                  />
                  <motion.span
                    animate={
                      menuOpen
                        ? { rotate: -45, y: -5.25 }
                        : { rotate: 0, y: 0 }
                    }
                    transition={{ duration: 0.32, ease: LUMIO_EASE }}
                    className="block w-4 h-[1.5px] bg-[#cb6441] rounded-full origin-center"
                  />
                </span>

                <span className="relative h-4 overflow-hidden flex items-center min-w-[3.1rem] text-left">
                  <motion.span
                    animate={{ y: menuOpen ? "-100%" : "0%" }}
                    transition={{ duration: 0.35, ease: LUMIO_EASE }}
                    className="block"
                  >
                    Menu
                  </motion.span>
                  <motion.span
                    animate={{ y: menuOpen ? "0%" : "100%" }}
                    transition={{ duration: 0.35, ease: LUMIO_EASE }}
                    className="absolute inset-0 flex items-center text-[#cb6441]"
                  >
                    Close
                  </motion.span>
                </span>
              </button>
            </div>

            {/* Right: Magnetic Book a Shoot CTA */}
            <div className="hidden sm:flex items-center justify-end">
              <Magnetic>
                <FillButton
                  variant="primary"
                  href="#booking"
                  onClick={(e) => handleNavClick(e, "#booking")}
                  className="px-4 py-2"
                >
                  <span>{siteConfig.nav.cta.label}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </FillButton>
              </Magnetic>
            </div>
          </div>
        </header>

        {/* Studio Lumio Editorial Dropdown Panel */}
        <AnimatePresence>
          {menuOpen && (
            <motion.nav
              id="studio-editorial-menu"
              data-lenis-prevent
              aria-label="Editorial Studio Navigation"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.48, ease: LUMIO_EASE }}
              className="relative z-10 w-full overflow-hidden bg-[#faf8f1] border-b border-[#d9d8d0] shadow-[0_20px_50px_rgba(61,56,38,0.12)]"
            >
              <div className="max-h-[calc(100dvh-72px)] overflow-y-auto overflow-x-hidden">
                <div className="max-w-[1200px] mx-auto px-6 md:px-10 py-10 md:py-14">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                    {/* Left (7 Cols): Staggered Editorial Links */}
                    <ul
                      className="lg:col-span-7 flex flex-col gap-3 sm:gap-4"
                      onMouseLeave={() => setHoveredIndex(null)}
                    >
                      {navMenuItems.map((item, idx) => {
                        const isHovered = hoveredIndex === idx;
                        const isDimmed = hoveredIndex !== null && !isHovered;

                        return (
                          <motion.li
                            key={item.id}
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: -10, opacity: 0 }}
                            transition={{
                              duration: 0.42,
                              delay: 0.04 * idx,
                              ease: LUMIO_EASE,
                            }}
                          >
                            <a
                              href={item.href}
                              onMouseEnter={() => setHoveredIndex(idx)}
                              onFocus={() => setHoveredIndex(idx)}
                              onBlur={() => setHoveredIndex(null)}
                              onClick={(e) => handleNavClick(e, item.href)}
                              className={`inline-flex min-h-[44px] items-center gap-4 py-1 font-display font-semibold text-3xl sm:text-5xl tracking-[-0.02em] transition-all duration-300 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1b7ede] focus-visible:ring-offset-4 focus-visible:ring-offset-[#faf8f1] ${
                                isHovered
                                  ? "text-[#cb6441] translate-x-2 opacity-100 blur-0"
                                  : isDimmed
                                  ? "text-[#3d3826] opacity-40 blur-[1.5px]"
                                  : "text-[#3d3826] opacity-100 blur-0"
                              }`}
                            >
                              <span className="font-mono text-xs text-[#85837d] tracking-widest">
                                0{idx + 1}
                              </span>
                              <span>{item.label}</span>
                            </a>
                          </motion.li>
                        );
                      })}
                    </ul>

                    {/* Right (5 Cols): Live Crossfading Preview Frame (lg and up only) */}
                    <div className="lg:col-span-5 hidden lg:block">
                      <div className="aspect-[16/10] w-full overflow-hidden rounded-[10px] border border-[#d9d8d0] bg-[#ede8d9] relative shadow-[0_6px_20px_rgba(61,56,38,0.08)]">
                        <AnimatePresence mode="wait">
                          <motion.div
                            key={activePreview.id}
                            initial={{ opacity: 0, scale: 1.03 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.32, ease: LUMIO_EASE }}
                            className="absolute inset-0"
                          >
                            <img
                              src={activePreview.image}
                              alt={activePreview.caption}
                              className="h-full w-full object-cover"
                            />
                          </motion.div>
                        </AnimatePresence>
                      </div>
                      <div className="font-mono text-[11px] text-[#85837d] mt-2.5 flex items-center justify-between gap-4">
                        <span className="truncate">{activePreview.caption}</span>
                        <span className="shrink-0 text-[#cb6441]">
                          0{activePreviewIndex + 1} / 0{navMenuItems.length}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Quiet Bottom Studio Metadata Strip */}
                  <div className="border-t border-[#d9d8d0] mt-8 pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-mono text-xs text-[#85837d]">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                      <span>{siteConfig.studio.location}</span>
                      <span className="hidden sm:inline text-[#d9d8d0]">•</span>
                      <a
                        href={siteConfig.studio.phoneHref}
                        className="hover:text-[#cb6441] transition-colors rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1b7ede]"
                      >
                        {siteConfig.studio.phone}
                      </a>
                      <span className="hidden sm:inline text-[#d9d8d0]">•</span>
                      <span className="inline-flex items-center gap-2 text-[#3d3826]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#cb6441]" />
                        <span>
                          {siteConfig.studio.availabilityBadge ||
                            siteConfig.studio.availability}
                        </span>
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-4">
                      {siteConfig.socialLinks.map((s) => (
                        <a
                          key={s.label}
                          href={s.href}
                          target="_blank"
                          rel="noreferrer"
                          className="hover:text-[#cb6441] transition-colors rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1b7ede]"
                        >
                          {s.label}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
