"use client";

import React, { useRef } from "react";
import DeviceCard from "./DeviceCard";
import { ArrowLeftIcon, ArrowRightIcon } from "./InlineIcons";
import { SWATI_CONTENT } from "@/lib/swati-content";

export default function DeviceCarousel() {
  const { devicesSection } = SWATI_CONTENT;
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    if (scrollContainerRef.current) {
      const scrollAmount = direction === "left" ? -360 : 360;
      scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

  return (
    <section id="devices" className="w-full px-3 sm:px-4 lg:px-6 mb-4">
      <div className="max-w-[1520px] mx-auto rounded-[32px] sm:rounded-[40px] bg-white p-6 sm:p-10 lg:p-16 border border-slate-100/60 shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
        
        {/* Header Row: Heading on Left, Round Arrow Buttons on Right */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 sm:mb-12">
          <div className="space-y-1">
            <span className="text-xs sm:text-sm font-bold text-[#EF4444] uppercase tracking-wider block">
              What We Deliver
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-medium text-[#1B1E27] tracking-tight">
              {devicesSection.heading}
            </h2>
          </div>

          {/* Two Round Arrow Buttons (Light Red Theme) */}
          <div className="flex items-center space-x-3 self-end sm:self-auto">
            {/* Previous Button (Soft Light Red Tint) */}
            <button
              type="button"
              onClick={() => scroll("left")}
              aria-label="Previous solutions"
              className="w-12 h-12 rounded-full bg-[#FEE2E2] text-[#EF4444] hover:bg-[#FECACA] transition-all flex items-center justify-center shadow-sm active:scale-95"
            >
              <ArrowLeftIcon className="w-5 h-5" />
            </button>

            {/* Next Button (Light Red with soft glow) */}
            <button
              type="button"
              onClick={() => scroll("right")}
              aria-label="Next solutions"
              className="w-12 h-12 rounded-full bg-[#EF4444] text-white hover:bg-[#DC2626] transition-all flex items-center justify-center shadow-[0_6px_20px_rgba(239,68,68,0.35)] hover:shadow-[0_8px_24px_rgba(239,68,68,0.45)] active:scale-95"
            >
              <ArrowRightIcon className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Horizontal Scroll-Snap Row */}
        <div
          ref={scrollContainerRef}
          className="flex space-x-6 overflow-x-auto pb-4 pt-1 px-1 scroll-smooth snap-x snap-mandatory no-scrollbar"
        >
          {devicesSection.items.map((item) => (
            <DeviceCard
              key={item.id}
              title={item.title}
              subtitle={item.subtitle}
              icon={item.icon}
              features={item.features}
            />
          ))}
        </div>

      </div>
    </section>
  );
}
