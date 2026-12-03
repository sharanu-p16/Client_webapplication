import React from "react";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { siteConfig } from "../data/siteConfig";
import { scrollToSection } from "../utils/scrollToSection";
import Magnetic from "./ui/Magnetic";
import FillButton from "./ui/FillButton";

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer({ onBookClick }) {
  const { studio, socialLinks } = siteConfig;

  const navLinks = [
    { label: "Selected Work", href: "#work" },
    { label: "Services", href: "#services" },
    { label: "Process", href: "#process" },
    { label: "About", href: "#about" },
    { label: "Book a Shoot", href: "#booking" },
  ];

  const handleLinkClick = (e, href) => {
    e.preventDefault();
    if ((href === "#booking" || href === "#book") && onBookClick) {
      onBookClick();
      return;
    }
    scrollToSection(href);
  };

  const handleBackToTop = () => {
    if (typeof window !== "undefined" && window.__lenis) {
      window.__lenis.scrollTo(0, { duration: 0.9 });
      return;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="sticky bottom-0 z-0 w-full lg:h-[min(460px,calc(100vh-104px))] bg-[#26231c] text-[#faf8f1] pointer-events-auto">
      <div className="mx-auto flex h-full max-w-[1200px] flex-col justify-between px-5 py-6 sm:px-8 sm:py-8 md:px-10 lg:pt-10 lg:pb-7 space-y-4 md:space-y-0 pointer-events-auto">
        {/* Top Row: Compact Mobile 2-Col Split / Desktop 12-Col Editorial Grid */}
        <div className="space-y-4 md:space-y-0 md:grid md:grid-cols-12 md:gap-8 lg:gap-10 text-left">
          {/* Brand, Contact & Terracotta CTA */}
          <div className="md:col-span-5 space-y-2 md:space-y-4">
            <p className="font-serif text-[13px] sm:text-base md:text-lg text-[#faf8f1]/80 max-w-[36ch] leading-[1.35] md:leading-[1.55]">
              {studio.tagline}
            </p>

            <div className="flex flex-col gap-0.5 sm:gap-1 font-mono text-[11px] sm:text-xs text-[#faf8f1]/60 leading-[1.35]">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <a
                  href={`mailto:${studio.email}`}
                  className="pointer-events-auto w-fit hover:text-[#cb6441] transition-colors rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1b7ede] focus-visible:ring-offset-2 focus-visible:ring-offset-[#26231c]"
                >
                  {studio.email}
                </a>
                <span className="text-[#faf8f1]/30">&bull;</span>
                <a
                  href={studio.phoneHref}
                  className="pointer-events-auto w-fit hover:text-[#cb6441] transition-colors rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1b7ede] focus-visible:ring-offset-2 focus-visible:ring-offset-[#26231c]"
                >
                  {studio.phone}
                </a>
              </div>
              <span>{studio.location}</span>
            </div>

            <div className="pt-0.5 md:pt-1">
              <Magnetic>
                <FillButton
                  variant="primary"
                  onClick={onBookClick}
                  className="pointer-events-auto px-3.5 py-1.5 sm:px-5 sm:py-2.5 text-xs sm:text-sm focus-visible:ring-offset-[#26231c]"
                >
                  <span>Start a Project</span>
                  <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </FillButton>
              </Magnetic>
            </div>
          </div>

          {/* NAVIGATION + CONNECT: side-by-side 2-col on mobile, native 12-col columns on md+ */}
          <div className="grid grid-cols-2 gap-4 md:contents">
            {/* Middle: Navigation */}
            <div className="md:col-span-3">
              <h3 className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.18em] sm:tracking-[0.2em] text-[#faf8f1]/45 mb-1.5 md:mb-4">
                Navigation
              </h3>
              <ul className="space-y-1 md:space-y-2.5 text-[13px] sm:text-sm font-sans font-medium leading-[1.35]">
                {navLinks.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      onClick={(e) => handleLinkClick(e, link.href)}
                      className="pointer-events-auto inline-block text-[#faf8f1]/85 hover:text-[#cb6441] transition-colors rounded-md md:py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1b7ede] focus-visible:ring-offset-2 focus-visible:ring-offset-[#26231c]"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right: Connect & Back to Top */}
            <div className="md:col-span-4 flex flex-col justify-between gap-2.5 md:gap-6">
              <div>
                <h3 className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.18em] sm:tracking-[0.2em] text-[#faf8f1]/45 mb-1.5 md:mb-4">
                  Connect
                </h3>

                <div className="flex flex-col sm:flex-row sm:flex-wrap gap-x-5 gap-y-1 sm:gap-y-2 text-[13px] sm:text-sm font-sans font-medium leading-[1.35] mb-1.5 md:mb-4">
                  {socialLinks.map((s) => (
                    <Magnetic key={s.label} strength={0.3}>
                      <a
                        href={s.href}
                        target={s.href.startsWith("mailto:") ? undefined : "_blank"}
                        rel={s.href.startsWith("mailto:") ? undefined : "noreferrer"}
                        className="pointer-events-auto group inline-flex items-center gap-1 text-[#faf8f1]/85 hover:text-[#cb6441] transition-colors rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1b7ede] focus-visible:ring-offset-2 focus-visible:ring-offset-[#26231c]"
                      >
                        <span>{s.label}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 transition-transform duration-200 group-hover:translate-x-0.5" />
                      </a>
                    </Magnetic>
                  ))}
                </div>
              </div>

              <div>
                <Magnetic strength={0.3}>
                  <button
                    type="button"
                    onClick={handleBackToTop}
                    className="pointer-events-auto group inline-flex items-center gap-1.5 sm:gap-2 rounded-md border border-[#faf8f1]/20 bg-[#faf8f1]/10 px-3 py-1.5 sm:px-4 sm:py-2 font-mono text-[11px] sm:text-xs uppercase tracking-[0.12em] sm:tracking-[0.14em] text-[#faf8f1]/90 hover:border-[#cb6441] hover:bg-[#cb6441] hover:text-white transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1b7ede] focus-visible:ring-offset-2 focus-visible:ring-offset-[#26231c] whitespace-nowrap"
                  >
                    <span>Back to top</span>
                    <ArrowUp className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-y-0.5" />
                  </button>
                </Magnetic>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Block: Compact Display Wordmark + Hairline Legal Bar */}
        <div className="pt-1 md:pt-4">
          <div className="font-display font-semibold tracking-[-0.04em] leading-none lg:leading-[0.88] text-[#faf8f1] text-[clamp(2.4rem,12vw,8.5rem)] lg:text-[7.5vw] select-none whitespace-nowrap">
            ARUN FILMS
          </div>

          <div className="border-t border-[#faf8f1]/15 pt-2.5 mt-2 sm:pt-4 sm:mt-3 flex flex-wrap justify-between items-center gap-x-4 gap-y-1 text-[10px] sm:text-xs font-mono text-[#faf8f1]/50">
            <p>&copy; {CURRENT_YEAR} Arun Films &middot; Hubballi–Dharwad, Karnataka</p>
            <div className="flex items-center gap-x-3">
              <span>Film &amp; Photography</span>
              <span aria-hidden="true" className="text-[#faf8f1]/25">&middot;</span>
              <a
                href="/admin"
                className="pointer-events-auto text-[#faf8f1]/45 hover:text-[#cb6441] transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1b7ede] focus-visible:ring-offset-2 focus-visible:ring-offset-[#26231c]"
              >
                Studio Admin
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
