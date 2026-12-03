import React, { useState, useEffect } from "react";
import Lenis from "lenis";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import TextParallaxBand from "./components/TextParallaxBand";
import PortfolioGrid from "./components/PortfolioGrid";
import ContinuousRibbonZone from "./components/ContinuousRibbonZone";
import ScrollRibbonStatement from "./components/ScrollRibbonStatement";
import AboutSection from "./components/AboutSection";
import ParallaxCinemaBreak from "./components/ParallaxCinemaBreak";
import BookingSection from "./components/BookingSection";
import ReelWaveModal from "./components/ReelWaveModal";
import LightboxModal from "./components/LightboxModal";
import Footer from "./components/Footer";
import AdminDashboard from "./components/AdminDashboard";
import { siteConfig } from "./data/siteConfig";
import { heroLocalGallery, portfolioItems } from "./data/portfolio";
import { scrollToSection } from "./utils/scrollToSection";
import { ArrowRight } from "lucide-react";

function StudioSite() {
  const [activeReel, setActiveReel] = useState(null);
  const [activeShootType, setActiveShootType] = useState("wedding");
  const [heroLightboxOpen, setHeroLightboxOpen] = useState(false);
  const [heroLightboxItems, setHeroLightboxItems] = useState([]);
  const [heroLightboxIndex, setHeroLightboxIndex] = useState(0);

  // Enable silky Lenis smooth scroll strictly on fine-pointer desktops (>= 1024px)
  useEffect(() => {
    const isDesktopFinePointer =
      typeof window !== "undefined" &&
      window.matchMedia("(pointer: fine)").matches &&
      window.innerWidth >= 1024;

    if (!isDesktopFinePointer) return undefined;

    const lenis = new Lenis({
      duration: 1.2,
      smoothWheel: true,
    });
    window.__lenis = lenis;

    let animationFrameId;
    function raf(time) {
      lenis.raf(time);
      animationFrameId = requestAnimationFrame(raf);
    }
    animationFrameId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(animationFrameId);
      if (window.__lenis === lenis) {
        delete window.__lenis;
      }
      lenis.destroy();
    };
  }, []);

  const handleBookClick = () => {
    const bookingSection =
      document.querySelector("#booking") || document.querySelector("#book");
    if (bookingSection) {
      scrollToSection(bookingSection);
    }
  };

  const handleServiceInquire = (shootTypeKey) => {
    if (shootTypeKey) {
      setActiveShootType(shootTypeKey);
    }
    handleBookClick();
  };

  const handleHeroImageClick = (clickedImg) => {
    const sourcePhotos =
      Array.isArray(heroLocalGallery) && heroLocalGallery.length > 0
        ? heroLocalGallery
        : portfolioItems.filter((item) => item.imageUrl || item.posterUrl);

    const baseItems = sourcePhotos.map((item) => ({
      ...item,
      mediaType: "image",
      imageUrl: item.imageUrl || item.posterUrl || item.src,
    }));

    const clickedTitle = clickedImg?.title;
    const matchIndex = baseItems.findIndex(
      (item) =>
        (clickedImg?.id && item.id === clickedImg.id) ||
        (clickedTitle && item.title === clickedTitle)
    );

    if (matchIndex !== -1) {
      setHeroLightboxItems(baseItems);
      setHeroLightboxIndex(matchIndex);
    } else {
      const fullSrc = clickedImg?.imageUrl || clickedImg?.src;
      const fallbackItem = {
        id: clickedImg?.id || "hero-frame",
        title: clickedImg?.title || "Selected Work",
        categoryLabel: clickedImg?.categoryLabel || "Archive",
        mediaType: "image",
        imageUrl: fullSrc,
        year: clickedImg?.year || "2026",
        description: clickedImg?.description || "Selected still from Arun Films.",
      };
      setHeroLightboxItems([fallbackItem, ...baseItems]);
      setHeroLightboxIndex(0);
    }
    setHeroLightboxOpen(true);
  };

  const handleOpenReel = (item) => {
    if (!item) return;
    const isVertical =
      item.aspectRatio === "9/16" || Boolean(item.aspectRatio?.includes?.("9/16"));
    setActiveReel({
      id: item.id || "selected-reel",
      title: item.title || "Arun Films — Studio Showreel",
      category: item.categoryLabel || item.category || "Cinematography",
      poster: item.poster || item.posterUrl || item.imageUrl || siteConfig?.hero?.bgPoster,
      videoUrl: item.videoUrl || "",
      aspectRatio: isVertical ? "9/16" : "16/9",
    });
  };

  return (
    <div className="relative min-h-screen bg-[#faf8f1] text-[#3d3826] selection:bg-[#f4997b]/40 selection:text-[#3c1c11] overflow-x-clip">
      {/* Subtle analog grain overlay */}
      <div className="film-grain" aria-hidden="true" />

      {/* Sticky Warm Parchment Navbar */}
      <Navbar onBookClick={handleBookClick} />

      {/* Main Content Curtain — slides up over sticky Footer */}
      <div className="relative z-10 bg-[#faf8f1] shadow-[0_16px_40px_rgba(0,0,0,0.18)]">
        <main>
          {/* Full-Screen Editorial Hero */}
          <Hero
            onOpenReel={handleOpenReel}
            onBookClick={handleBookClick}
            onImageClick={handleHeroImageClick}
          />

          {/* 3-Row Bidirectional Horizontal Text & Frame Parallax Band */}
          <TextParallaxBand />

          {/* Selected Works Portfolio Grid & Lightbox */}
          <PortfolioGrid onOpenReel={handleOpenReel} />

          {/* Continuous Scroll-Driven Ribbon Zone (Statement + Services + Process) */}
          <ContinuousRibbonZone>
            {/* Scroll-Driven Editorial Ribbon Statement Band */}
            <ScrollRibbonStatement />

            {/* Services Section */}
            <section
              id="services"
              className="relative bg-transparent scroll-mt-20"
            >
              <div className="max-w-[1200px] mx-auto px-6 md:px-10 py-20 md:py-28">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end mb-12 md:mb-14">
                  <div className="lg:col-span-7 text-left">
                    <span className="font-mono text-xs text-[#85837d] block mb-2.5">
                      02 / Services
                    </span>
                    <h2 className="font-display font-semibold text-3xl md:text-5xl tracking-[-0.02em] leading-[1.12] text-[#3d3826]">
                      Services
                    </h2>
                  </div>

                  <div className="lg:col-span-5 lg:self-end text-left">
                    <p className="font-serif text-base md:text-lg leading-[1.65] text-[#525044] max-w-[46ch]">
                      Tailored motion and photography from Hubballi–Dharwad.
                    </p>
                  </div>
                </div>

                <div className="border-y border-[#d9d8d0] divide-y divide-[#d9d8d0]">
                  {siteConfig.services.map((svc, idx) => (
                    <div
                      key={svc.id}
                      className="grid grid-cols-1 md:grid-cols-12 gap-6 py-8 items-center text-left"
                    >
                      <div className="md:col-span-4 flex items-baseline gap-3">
                        <span className="text-xs font-mono text-[#85837d]">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <h3 className="font-display font-semibold text-xl md:text-2xl text-[#3d3826] tracking-[-0.02em]">
                          {svc.title}
                        </h3>
                      </div>

                      <div className="md:col-span-6">
                        <p className="font-serif text-sm md:text-base text-[#525044] leading-[1.65]">
                          {svc.description}
                        </p>
                      </div>

                      <div className="md:col-span-2 flex md:justify-end">
                        <button
                          type="button"
                          onClick={() => handleServiceInquire(svc.shootTypeKey)}
                          className="group inline-flex items-center gap-2 bg-[#e7e4dd] text-[#3d3826] border border-[#d9d8d0] hover:bg-[#cb6441] hover:border-[#cb6441] hover:text-white hover:-translate-y-[1px] hover:shadow-[0_6px_18px_rgba(203,100,65,0.22)] active:translate-y-0 active:scale-[0.98] rounded-md px-4 py-2 text-sm font-sans font-medium transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1b7ede] focus-visible:ring-offset-2 focus-visible:ring-offset-[#faf8f1]"
                        >
                          <span>Inquire</span>
                          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* 4-Step Process Section */}
            <section
              id="process"
              className="relative bg-transparent border-t border-[#d9d8d0] scroll-mt-20"
            >
              <div className="max-w-[1200px] mx-auto px-6 md:px-10 py-20 md:py-28">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end mb-12 md:mb-14">
                  <div className="lg:col-span-7 text-left">
                    <span className="font-mono text-xs text-[#85837d] block mb-2.5">
                      03 / Process
                    </span>
                    <h2 className="font-display font-semibold text-3xl md:text-5xl tracking-[-0.02em] leading-[1.12] text-[#3d3826]">
                      Process
                    </h2>
                  </div>

                  <div className="lg:col-span-5 lg:self-end text-left">
                    <p className="font-serif text-base md:text-lg leading-[1.65] text-[#525044] max-w-[46ch]">
                      Clear workflow from discovery to private delivery.
                    </p>
                  </div>
                </div>

                <div className="border-y border-[#d9d8d0] divide-y divide-[#d9d8d0]">
                  {siteConfig.processSteps.map((step) => (
                    <div
                      key={step.number}
                      className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 py-7 md:py-8 items-baseline text-left"
                    >
                      <div className="md:col-span-2">
                        <span className="font-mono text-sm font-medium text-[#cb6441]">
                          {step.number}
                        </span>
                      </div>
                      <div className="md:col-span-4">
                        <h4 className="font-display font-semibold text-xl text-[#3d3826] tracking-[-0.02em]">
                          {step.title}
                        </h4>
                      </div>
                      <div className="md:col-span-6">
                        <p className="font-serif text-sm md:text-base text-[#525044] leading-[1.65]">
                          {step.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </ContinuousRibbonZone>

          {/* Studio About Section */}
          <AboutSection />

          {/* Full-Bleed Window-Mask Background Image Parallax Break */}
          <ParallaxCinemaBreak />

          {/* Interactive Booking Section */}
          <BookingSection
            activeShootType={activeShootType}
            onShootTypeChange={setActiveShootType}
          />
        </main>
      </div>

      {/* Sticky Curtain-Reveal Espresso Footer */}
      <Footer onBookClick={handleBookClick} />

      {/* 3D Wave Unfurl -> Normal Playback Reel Modal */}
      <ReelWaveModal
        isOpen={Boolean(activeReel)}
        onClose={() => setActiveReel(null)}
        reel={activeReel}
      />

      {/* Full-Screen Interactive Lightbox Modal for Hero Frames */}
      <LightboxModal
        isOpen={heroLightboxOpen}
        items={heroLightboxItems}
        currentIndex={heroLightboxIndex}
        onClose={() => setHeroLightboxOpen(false)}
        onNavigate={(newIdx) => setHeroLightboxIndex(newIdx)}
      />
    </div>
  );
}

export default function App() {
  const isAdminRoute =
    typeof window !== "undefined" &&
    window.location.pathname.replace(/\/+$/, "") === "/admin";

  if (isAdminRoute) {
    return <AdminDashboard />;
  }

  return <StudioSite />;
}
