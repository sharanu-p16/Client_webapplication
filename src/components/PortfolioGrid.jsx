import React, { useMemo, useState } from "react";
import { Play, Eye } from "lucide-react";
import { portfolioCategories, portfolioItems } from "../data/portfolio";
import LightboxModal from "./LightboxModal";

export default function PortfolioGrid({ onOpenReel }) {
  const [activeCategory, setActiveCategory] = useState("all");
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const categoryCounts = useMemo(() => {
    const counts = { all: portfolioItems.length };
    portfolioCategories.forEach((cat) => {
      if (cat.id !== "all") {
        counts[cat.id] = portfolioItems.filter(
          (item) => item.category === cat.id
        ).length;
      }
    });
    return counts;
  }, []);

  const filteredItems = useMemo(() => {
    if (activeCategory === "all") return portfolioItems;
    return portfolioItems.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  const photoItems = useMemo(
    () =>
      filteredItems.filter(
        (item) =>
          !item.videoUrl &&
          item.type !== "video" &&
          !item.isVideo &&
          item.mediaType !== "video"
      ),
    [filteredItems]
  );

  const handleItemClick = (item) => {
    const isReel = Boolean(
      item.videoUrl ||
        item.type === "video" ||
        item.isVideo ||
        item.mediaType === "video"
    );

    if (isReel) {
      if (typeof onOpenReel === "function") {
        onOpenReel(item);
      }
      return;
    }

    const photoIndex = photoItems.findIndex((it) => it.id === item.id);
    if (photoIndex !== -1) {
      setSelectedIndex(photoIndex);
      setLightboxOpen(true);
    } else {
      const fallbackIndex = filteredItems.findIndex((it) => it.id === item.id);
      if (fallbackIndex !== -1) {
        setSelectedIndex(fallbackIndex);
        setLightboxOpen(true);
      }
    }
  };

  return (
    <section
      id="work"
      className="relative z-10 w-full bg-[#faf8f1] border-t border-[#d9d8d0] py-20 md:py-28 scroll-mt-24"
    >
      <div className="max-w-[1280px] mx-auto px-6 md:px-10">
        {/* Clean Editorial Header + Category Filter Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 md:pb-8 border-b border-[#d9d8d0]">
          <div className="text-left">
            <div className="flex items-center gap-3 mb-2">
              <span className="font-mono text-xs text-[#85837d]">
                01 / Selected Works
              </span>
              <span className="font-mono text-xs text-[#85837d]">
                · {filteredItems.length} of {portfolioItems.length}
              </span>
            </div>
            <h2 className="font-display font-semibold text-3xl md:text-5xl tracking-[-0.02em] leading-[1.12] text-[#3d3826]">
              Selected Works
            </h2>
            <p className="mt-2 font-serif text-base md:text-lg leading-[1.6] text-[#525044]">
              Recent films, brand reels, and portraits across Karnataka.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {portfolioCategories.map((category) => {
              const isActive = activeCategory === category.id;
              const count = categoryCounts[category.id] || 0;

              return (
                <button
                  type="button"
                  key={category.id}
                  onClick={() => setActiveCategory(category.id)}
                  className={`relative min-h-[40px] px-3.5 py-2 rounded-md text-xs md:text-sm font-sans font-medium border select-none cursor-pointer shrink-0 flex items-center gap-2 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1b7ede] focus-visible:ring-offset-2 focus-visible:ring-offset-[#faf8f1] ${
                    isActive
                      ? "bg-[#cb6441] border-[#cb6441] text-[#faf8f1] shadow-[0_2px_10px_rgba(203,100,65,0.22)]"
                      : "bg-[#e7e4dd] border-[#d9d8d0] text-[#3d3826] hover:bg-[#dfdacf] hover:border-[#b4b1a3]"
                  }`}
                >
                  <span>{category.label}</span>
                  <span
                    className={`text-[11px] font-mono px-1.5 py-0.5 rounded ${
                      isActive
                        ? "bg-[#faf8f1]/20 text-[#faf8f1]"
                        : "bg-[#faf8f1] text-[#85837d]"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Balanced 2-Column Editorial Vertical Grid */}
        <div className="mt-10 md:mt-12 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-12">
          {filteredItems.map((item, index) => {
            const isVideo =
              item.mediaType === "video" ||
              item.type === "video" ||
              Boolean(item.videoUrl);
            const thumbnail = isVideo
              ? item.poster || item.posterUrl || item.imageUrl || ""
              : item.imageUrl || item.posterUrl || item.poster || "";
            const cardNumber = String(index + 1).padStart(2, "0");

            return (
              <button
                type="button"
                key={item.id}
                aria-label={`${item.title} — ${item.categoryLabel}`}
                onClick={() => handleItemClick(item)}
                className="group flex flex-col text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1b7ede] focus-visible:ring-offset-4 focus-visible:ring-offset-[#faf8f1] rounded-[10px]"
              >
                {/* Clean Image Container with Pure Subtle GPU Zoom */}
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[10px] border border-[#d9d8d0] bg-[#ede8d9] shadow-[0_2px_10px_rgba(61,56,38,0.05)] transition-[border-color,box-shadow] duration-300 group-hover:border-[#cb6441]/70 group-hover:shadow-[0_12px_28px_rgba(61,56,38,0.1)]">
                  {isVideo && !thumbnail ? (
                    <video
                      src={`${item.videoUrl}#t=${item.thumbnailTime ?? 2}`}
                      muted
                      playsInline
                      preload="metadata"
                      onLoadedMetadata={(e) => {
                        const seekTime = item.thumbnailTime ?? 2;
                        if (Number.isFinite(e.currentTarget.duration)) {
                          e.currentTarget.currentTime = Math.min(
                            seekTime,
                            Math.max(0.1, e.currentTarget.duration - 0.1)
                          );
                        } else {
                          e.currentTarget.currentTime = seekTime;
                        }
                      }}
                      className="h-full w-full object-cover object-[50%_20%] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] will-change-transform"
                    />
                  ) : (
                    <img
                      src={thumbnail}
                      alt={item.title}
                      loading={index < 4 ? "eager" : "lazy"}
                      decoding="async"
                      className="h-full w-full object-cover object-[50%_20%] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] will-change-transform"
                    />
                  )}

                  {/* Top-Right Film Badge ONLY on Video Reels */}
                  {isVideo && (
                    <div className="pointer-events-none absolute top-3.5 right-3.5 z-10">
                      <span className="inline-flex items-center gap-1 rounded-md bg-[#cb6441] px-2.5 py-1 font-sans text-xs font-medium text-white shadow-sm">
                        <Play className="h-3 w-3 fill-current" />
                        <span>Film</span>
                      </span>
                    </div>
                  )}

                  {/* Clean Center Hover Play / View Badge */}
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#3d3826]/10 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#d9d8d0] bg-[#faf8f1]/95 text-[#cb6441] shadow-md">
                      {isVideo ? (
                        <Play className="ml-0.5 h-4 w-4 fill-current" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </div>
                  </div>
                </div>

                {/* Crisp Mono Category + Sliding Arrow Title Row */}
                <div className="mt-3.5 w-full px-0.5 text-left">
                  <div className="mb-1 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#85837d]">
                    <span className="text-[#cb6441]">{cardNumber}</span>
                    <span>·</span>
                    <span>{item.categoryLabel}</span>
                  </div>

                  <div className="relative flex w-full items-center overflow-hidden">
                    <span
                      aria-hidden="true"
                      className="absolute left-0 font-sans text-base text-[#cb6441] -translate-x-4 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100"
                    >
                      →
                    </span>
                    <h3 className="w-full pr-6 truncate font-display text-lg md:text-xl font-semibold tracking-[-0.02em] text-[#3d3826] transition-transform duration-300 group-hover:translate-x-6 group-hover:text-[#cb6441]">
                      {item.title}
                    </h3>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Full-Screen Interactive Lightbox Modal (Photo Stills) */}
      <LightboxModal
        isOpen={lightboxOpen}
        items={photoItems.length > 0 ? photoItems : filteredItems}
        currentIndex={selectedIndex}
        onClose={() => setLightboxOpen(false)}
        onNavigate={(newIdx) => setSelectedIndex(newIdx)}
      />
    </section>
  );
}
