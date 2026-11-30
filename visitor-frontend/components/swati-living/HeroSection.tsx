"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronDown } from "lucide-react";
import { HERO_CONTENT } from "@/lib/constants";
import VisitorFormQrCard from "@/components/shared/VisitorFormQrCard";

export default function HeroSection() {
  const [showQrModal, setShowQrModal] = useState(false);
  const [showPanel, setShowPanel] = useState(false);

  // Show Swati Logo first, and after 1 second reveal the Panel lineup
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("tab") === "qr") {
        setShowQrModal(true);
      }
    }
    const timer = setTimeout(() => {
      setShowPanel(true);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <section className="relative bg-white pt-8 sm:pt-12 lg:pt-16 pb-10 sm:pb-14 lg:pb-16 flex flex-col justify-between overflow-x-clip">
      <div className="max-w-7xl xl:max-w-[1440px] 2xl:max-w-[1520px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 w-full relative z-10">
        {/* ===================================================================== */}
        {/* TOP ROW: 2-COLUMN RESPONSIVE GRID (LEFT HEADLINE + RIGHT PLANT IMAGE) */}
        {/* ===================================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 xl:gap-20 items-center">
          {/* Left Column: Heading, Subtitle & Action Buttons */}
          <div className="lg:col-span-6 flex flex-col items-start justify-center text-left space-y-6 sm:space-y-7 z-20">
            <h1 className="text-left text-3xl sm:text-4xl lg:text-[40px] xl:text-[46px] font-medium text-slate-900 tracking-[-0.005em] leading-[1.28] sm:leading-[1.25] max-w-xl">
              {HERO_CONTENT.headingLine1} {HERO_CONTENT.headingLine2}
            </h1>

            <p className="text-left text-sm sm:text-base lg:text-lg text-slate-500 max-w-xl leading-[1.75] font-normal">
              {HERO_CONTENT.subtitle}
            </p>

            {/* Action Buttons */}
            <div className="pt-3 sm:pt-4 flex flex-row flex-wrap items-center justify-start gap-3 sm:gap-4 w-full text-left">
              <Link
                href={HERO_CONTENT.primaryCta.href}
                className="inline-flex items-center justify-center min-h-[44px] px-6 sm:px-7 py-3 rounded-full text-xs sm:text-sm font-semibold text-white bg-[#EF4444] hover:bg-[#DC2626] transition-all shadow-[0_6px_20px_rgba(239,68,68,0.35)] hover:shadow-[0_8px_24px_rgba(239,68,68,0.45)] active:scale-95 flex-shrink-0"
              >
                <span>{HERO_CONTENT.primaryCta.label}</span>
              </Link>

              <button
                type="button"
                onClick={() => setShowQrModal(true)}
                className="inline-flex items-center justify-center min-h-[44px] px-5 sm:px-6 py-3 rounded-full text-xs sm:text-sm font-semibold text-slate-800 bg-white border border-slate-200 hover:bg-slate-50 transition-all shadow-sm space-x-2 active:scale-95 flex-shrink-0"
              >
                <span>{HERO_CONTENT.secondaryCta.label}</span>
                <ChevronDown className="w-4 h-4 text-slate-400" />
              </button>
            </div>
          </div>

          {/* Right Column: Swati Plant Facility Image (Clean Borderless Responsive Container) */}
          <div className="lg:col-span-6 w-full">
            <div className="relative w-full aspect-[4/3] sm:aspect-[16/11] overflow-hidden bg-white select-none">
              <Image
                src={HERO_CONTENT.plantImage.src}
                alt={HERO_CONTENT.plantImage.alt}
                fill
                priority
                unoptimized
                quality={100}
                sizes="(max-width: 1023px) 100vw, 50vw"
                className="object-cover object-center"
              />
              {/* Soft edge fade to blend studio backdrop seamlessly into white */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  boxShadow: "inset 0 0 28px 18px #ffffff",
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* BOTTOM / DOWNSIDE: RESPONSIVE TABLET DISPLAY MOCKUP                  */}
      {/* ===================================================================== */}
      <div className="relative w-full flex justify-center items-end mt-10 sm:mt-14 z-20 pointer-events-auto px-4">
        
        {/* Responsive Tablet Mockup (Uploaded Bezel + Stylus Aspect Ratio) */}
        <div className="relative w-full max-w-[340px] sm:max-w-[500px] md:max-w-[600px] lg:max-w-[680px] aspect-[270/215] select-none mx-auto">
          
          {/* Inner Tablet Screen (Clipped to Exact Bezel Perspective Polygon) */}
          <div
            className="absolute inset-0 overflow-hidden bg-white z-10 select-none"
            style={{
              clipPath: "polygon(7.5% 13%, 81% 7.5%, 94.5% 70%, 20.5% 83.5%)",
            }}
          >
            {/* Safe Content Area Centered Inside Visible Screen */}
            <div
              className="absolute overflow-hidden"
              style={{
                left: "16%",
                top: "14%",
                width: "68%",
                height: "61%",
              }}
            >
              
              {/* 1. Splash Screen: Swati Logo First (Initial 1s, Pure White Screen) */}
              <div 
                className={`absolute inset-0 z-10 flex flex-col items-center justify-center p-2 sm:p-4 bg-white transition-all duration-700 ease-in-out ${
                  showPanel ? "opacity-0 pointer-events-none scale-95" : "opacity-100 scale-100"
                }`}
              >
                <div className="relative w-14 h-14 sm:w-20 sm:h-20 flex items-center justify-center animate-pulse">
                  <Image
                    src={HERO_CONTENT.tabletMockup.splashEmblemSrc}
                    alt={HERO_CONTENT.tabletMockup.splashEmblemAlt}
                    width={80}
                    height={80}
                    priority
                    unoptimized
                    className="w-full h-full object-contain filter drop-shadow-[0_8px_20px_rgba(239,68,68,0.25)]"
                  />
                </div>
                <span className="text-base sm:text-xl font-black text-slate-900 tracking-widest mt-2 sm:mt-3">
                  {HERO_CONTENT.tabletMockup.brandName}
                </span>
                <span className="text-[8px] sm:text-[10px] font-semibold text-slate-500 tracking-wider uppercase mt-0.5 text-center">
                  {HERO_CONTENT.tabletMockup.brandSubtext}
                </span>
                <div className="mt-3 flex items-center space-x-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#EF4444] animate-bounce" />
                  <div className="w-1.5 h-1.5 rounded-full bg-[#EF4444] animate-bounce [animation-delay:0.15s]" />
                  <div className="w-1.5 h-1.5 rounded-full bg-[#EF4444] animate-bounce [animation-delay:0.3s]" />
                </div>
              </div>

              {/* 2. Main Screen: Switchgear Panel Lineup (Revealed After 1s, Fully Visible on White) */}
              <div 
                className={`absolute inset-0 flex flex-col justify-between bg-white py-1 sm:py-2 px-2 sm:px-4 transition-all duration-700 ease-in-out ${
                  showPanel ? "opacity-100 scale-100" : "opacity-0 scale-105 pointer-events-none"
                }`}
              >
                {/* Panel Label Pill */}
                <div className="text-center z-10 flex-shrink-0">
                  <span className="inline-block px-2 sm:px-3 py-0.5 rounded-full bg-slate-100 border border-slate-200/90 text-[7px] sm:text-[9px] font-bold text-slate-800 uppercase tracking-wider shadow-2xs">
                    {HERO_CONTENT.tabletMockup.panelBadge}
                  </span>
                </div>

                {/* Switchgear Panel Lineup Image */}
                <div className="relative w-full flex-1 my-1">
                  <Image
                    src={HERO_CONTENT.tabletMockup.panelImageSrc}
                    alt={HERO_CONTENT.tabletMockup.panelImageAlt}
                    fill
                    unoptimized
                    quality={100}
                    sizes="(max-width: 640px) 240px, (max-width: 1024px) 420px, 480px"
                    priority
                    className="object-contain object-center filter contrast-[1.08] brightness-[1.0]"
                  />
                </div>

                {/* Clean Bottom Label Bar */}
                <div className="text-center text-[7px] sm:text-[9px] text-slate-500 font-semibold tracking-wide z-10 flex-shrink-0">
                  <span>{HERO_CONTENT.tabletMockup.panelFooter}</span>
                </div>
              </div>

            </div>
          </div>

          {/* Tablet Frame Overlay Image (Uploaded Bezel + Kickstand + Stylus) */}
          <div className="absolute inset-0 pointer-events-none select-none z-30">
            <Image
              src={HERO_CONTENT.tabletMockup.frameOverlaySrc}
              alt={HERO_CONTENT.tabletMockup.frameOverlayAlt}
              fill
              priority
              unoptimized
              className="w-full h-full object-contain drop-shadow-[0_16px_32px_rgba(0,0,0,0.14)]"
            />
          </div>

        </div>

      </div>

      {/* QR Code Modal View */}
      {showQrModal && (
        <VisitorFormQrCard onClose={() => setShowQrModal(false)} />
      )}

    </section>
  );
}