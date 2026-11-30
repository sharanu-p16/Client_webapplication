import React from "react";
import { siteConfig } from "../data/siteConfig";

export default function AboutSection() {
  const { about } = siteConfig;

  return (
    <section
      id="about"
      className="relative z-10 bg-[#f7f5ee] border-t border-[#d9d8d0] scroll-mt-20"
    >
      <div className="max-w-[1200px] mx-auto px-6 md:px-10 py-20 md:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Column: Studio Still */}
          <div className="lg:col-span-5">
            <div className="rounded-[10px] overflow-hidden border border-[#d9d8d0] bg-[#fcfcfc] shadow-[0_1px_3px_rgba(61,56,38,0.06)]">
              <div className="relative aspect-[4/5] bg-[#ede8d9] overflow-hidden group">
                <img
                  src={about.image || "/media/Arun.jpeg"}
                  alt={about.founderName}
                  loading="eager"
                  decoding="async"
                  className="w-full h-full object-cover object-[50%_72%] transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </div>
            </div>
          </div>

          {/* Right Column: Headline, Bio & 3 Clean Metrics */}
          <div className="lg:col-span-7 text-left space-y-6">
            <div>
              <span className="font-mono text-xs text-[#85837d] block mb-2.5">
                04 / About
              </span>
              <h2 className="font-display font-semibold text-3xl md:text-5xl tracking-[-0.02em] leading-[1.12] text-[#3d3826] max-w-[16ch]">
                {about.heading}
              </h2>
            </div>

            <p className="font-serif text-base sm:text-lg text-[#525044] leading-[1.65] max-w-[56ch]">
              {about.bio}
            </p>

            {/* Clean 3 Stat Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-[#d9d8d0]">
              {about.stats.map((stat) => (
                <div key={stat.label}>
                  <p className="font-display font-semibold text-xl md:text-2xl tracking-[-0.02em] text-[#3d3826]">
                    {stat.value}
                  </p>
                  <p className="font-mono text-xs text-[#85837d] mt-1">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
