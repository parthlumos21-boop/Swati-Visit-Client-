"use client";

import React from "react";
import SectionWrapper from "./SectionWrapper";
import { SWATI_CONTENT } from "@/lib/swati-content";

export default function AboutSection() {
  const { about } = SWATI_CONTENT;

  return (
    <SectionWrapper id="about" bgColor="bg-[#F1F3F4]">
      <div className="max-w-4xl space-y-6 text-left">
        {/* Section Heading & Subheading */}
        <div className="space-y-2">
          <span className="text-xs sm:text-sm font-bold text-[#EF4444] uppercase tracking-wider block">
            {about.badge}
          </span>
          <h2 className="text-2xl xs:text-3xl sm:text-4xl lg:text-5xl font-medium text-[#1B1E27] tracking-tight leading-snug">
            {about.heading}
          </h2>
        </div>

        {/* Normal Body Paragraphs */}
        <div className="space-y-4 text-sm sm:text-base lg:text-lg text-[#5C6370] leading-relaxed font-normal">
          {about.paragraphs.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>

        {/* 4 Pillars List (Normal text, fully responsive) */}
        <div className="pt-2 sm:pt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {about.pillars.map((item) => (
            <div key={item} className="flex items-center space-x-3 text-slate-800 font-medium text-sm sm:text-base">
              <span className="w-2 h-2 rounded-full bg-[#EF4444] flex-shrink-0" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>
    </SectionWrapper>
  );
}
