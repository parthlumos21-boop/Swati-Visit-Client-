"use client";

import React from "react";
import SectionWrapper from "./SectionWrapper";
import InteractiveMap from "./InteractiveMap";
import { SWATI_CONTENT } from "@/lib/swati-content";

export default function LocationSection() {
  const { location } = SWATI_CONTENT;

  return (
    <SectionWrapper id="location" bgColor="bg-white">
      <div className="w-full space-y-6 sm:space-y-8 lg:space-y-10">
        
        {/* ===================================================================== */}
        {/* 1. CENTERED HEADER SECTION                                            */}
        {/* ===================================================================== */}
        <div className="text-center space-y-2 sm:space-y-3 max-w-3xl mx-auto">
          <div className="inline-flex items-center space-x-1.5 px-3.5 py-1 rounded-full bg-[#EAF5F5] text-[#287D86] text-[10px] xs:text-xs font-bold uppercase tracking-wider">
            <span>{location.badge}</span>
          </div>

          <h2 className="text-2xl xs:text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1C1D26] tracking-tight">
            {location.heading}
          </h2>

          <p className="text-xs xs:text-sm sm:text-base lg:text-lg text-slate-500 leading-relaxed font-normal max-w-2xl mx-auto">
            {location.subtext}
          </p>
        </div>

        {/* ===================================================================== */}
        {/* 2. FULLY RESPONSIVE LIVE INTERACTIVE MAP CONTAINER                    */}
        {/* ===================================================================== */}
        <div className="relative w-full rounded-[24px] sm:rounded-[32px] lg:rounded-[36px] overflow-hidden border border-slate-200/90 shadow-[0_8px_30px_rgba(0,0,0,0.06)] bg-[#1C1D26]">
          
          {/* Main Interactive Map Viewport (Responsive Scaling Across Breakpoints) */}
          <div className="w-full h-[380px] xs:h-[420px] sm:h-[480px] lg:h-[580px] relative">
            <InteractiveMap
              coordinates={location.coordinates}
              companyName={location.companyName}
              address={location.address}
              googleMapsUrl={location.googleMapsUrl}
              contactUrl={location.contactUrl || "/admin/form"}
            />
          </div>

        </div>

      </div>
    </SectionWrapper>
  );
}
