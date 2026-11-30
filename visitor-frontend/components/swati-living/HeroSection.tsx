"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronDown, QrCode } from "lucide-react";
import { HERO_CONTENT } from "@/lib/constants";

export default function HeroSection() {
  const [showQrModal, setShowQrModal] = useState(false);
  const [showPanel, setShowPanel] = useState(false);

  // Show Swati Logo first, and after 1 second reveal the Panel lineup
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowPanel(true);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <section className="relative bg-white pt-6 sm:pt-10 lg:pt-14 pb-10 sm:pb-14 lg:pb-16 flex flex-col justify-between overflow-x-clip">
      <div className="max-w-7xl xl:max-w-[1440px] 2xl:max-w-[1520px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 w-full relative z-10">
        {/* ===================================================================== */}
        {/* TOP ROW: 2-COLUMN RESPONSIVE GRID (LEFT HEADLINE + RIGHT PLANT IMAGE) */}
        {/* ===================================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: Heading, Subtitle & Action Buttons */}
          <div className="lg:col-span-6 flex flex-col items-start justify-center text-left space-y-4 sm:space-y-5 z-20">
            <h1 className="text-left text-3xl sm:text-4xl md:text-[44px] lg:text-[46px] xl:text-[52px] font-bold text-slate-900 tracking-tight leading-[1.12]">
              {HERO_CONTENT.headingLine1} <br className="hidden sm:inline" />
              {HERO_CONTENT.headingLine2}
            </h1>

            <p className="text-left text-sm sm:text-base lg:text-lg text-slate-500 max-w-xl leading-relaxed font-normal">
              {HERO_CONTENT.subtitle}
            </p>

            {/* Action Buttons */}
            <div className="pt-2 flex flex-row flex-wrap items-center justify-start gap-3 sm:gap-4 w-full text-left">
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

          {/* Right Column: Swati Plant Facility Image (Unified Responsive Container) */}
          <div className="lg:col-span-6 w-full">
            <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] rounded-2xl lg:rounded-3xl overflow-hidden shadow-md border border-slate-100 bg-slate-50 select-none">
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
            </div>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* BOTTOM / DOWNSIDE: AUTHENTIC FULL SMARTPHONE                         */}
      {/* ===================================================================== */}
      <div className="relative w-full flex justify-center items-end mt-10 sm:mt-14 z-20 pointer-events-auto px-4">
        
        {/* Full Smartphone Mockup (Authentic Uploaded Bezel & Aspect Ratio) */}
        <div className="relative w-[230px] sm:w-[275px] md:w-[295px] lg:w-[310px] aspect-[385/797] select-none mx-auto drop-shadow-[0_25px_50px_rgba(0,0,0,0.3)]">
          
          {/* Inner Phone Screen (White Background, Non-Clickable) */}
          <div className="absolute inset-x-[3.2%] top-[1.4%] bottom-[1.4%] rounded-[34px] sm:rounded-[42px] overflow-hidden bg-white flex flex-col justify-between z-10 select-none">
            
            {/* Top Status Bar (Time, Authentic Punch-Hole Camera, Battery/5G) */}
            <div className="relative w-full z-20 flex items-center justify-between px-5 pt-3.5 flex-shrink-0">
              <span className="text-[11px] font-bold text-slate-800 tracking-tight select-none">9:41</span>

              {/* Authentic Centered Front Camera Punch-Hole (Original Smartphone Optics & Glare) */}
              <div className="absolute left-1/2 -translate-x-1/2 top-2.5 flex flex-col items-center select-none pointer-events-none">
                {/* Micro Top Speaker Slit */}
                <div className="w-7 h-[2px] bg-slate-300 rounded-full mb-1" />
                {/* Front Camera Lens Outer Bezel & Optical Glass */}
                <div className="w-3.5 h-3.5 rounded-full bg-[#0b0c10] p-[2px] shadow-[0_1px_3px_rgba(0,0,0,0.4),inset_0_1px_2px_rgba(255,255,255,0.2)] flex items-center justify-center border border-slate-700/50">
                  <div className="w-full h-full rounded-full bg-gradient-to-tr from-[#0b0f19] via-[#111c33] to-[#1e2f54] flex items-center justify-center relative overflow-hidden">
                    {/* Multi-coat neutral optical reflection dot (no green) */}
                    <div className="absolute top-[1.5px] left-[1.5px] w-1 h-1 rounded-full bg-slate-300/70" />
                    {/* Deep optical aperture center */}
                    <div className="w-1 h-1 rounded-full bg-[#020617]" />
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-1.5 text-slate-700 select-none">
                <span className="text-[9px] font-bold">5G</span>
                <div className="w-4 h-2 border border-slate-400/90 rounded-xs p-0.5 flex items-center">
                  <div className="w-full h-full bg-slate-800 rounded-2xs" />
                </div>
              </div>
            </div>

            {/* Screen Content Layers with Smooth 1-Second Auto-Transition */}
            <div className="relative w-full flex-1 my-1 overflow-hidden">
              
              {/* 1. Splash Screen: Swati Logo First (Initial 1s, Pure White Screen) */}
              <div 
                className={`absolute inset-0 z-10 flex flex-col items-center justify-center p-4 bg-white transition-all duration-700 ease-in-out ${
                  showPanel ? "opacity-0 pointer-events-none scale-95" : "opacity-100 scale-100"
                }`}
              >
                {/* Swati Round Emblem Floating Cleanly on White Screen */}
                <div className="relative w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center animate-pulse">
                  <Image
                    src={HERO_CONTENT.phoneMockup.splashEmblemSrc}
                    alt={HERO_CONTENT.phoneMockup.splashEmblemAlt}
                    width={112}
                    height={112}
                    priority
                    unoptimized
                    className="w-full h-full object-contain filter drop-shadow-[0_8px_20px_rgba(239,68,68,0.25)]"
                  />
                </div>
                <span className="text-xl sm:text-2xl font-black text-slate-900 tracking-widest mt-4">
                  {HERO_CONTENT.phoneMockup.brandName}
                </span>
                <span className="text-[9px] font-semibold text-slate-500 tracking-wider uppercase mt-1 text-center">
                  {HERO_CONTENT.phoneMockup.brandSubtext}
                </span>
                <div className="mt-5 flex items-center space-x-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#EF4444] animate-bounce" />
                  <div className="w-1.5 h-1.5 rounded-full bg-[#EF4444] animate-bounce [animation-delay:0.15s]" />
                  <div className="w-1.5 h-1.5 rounded-full bg-[#EF4444] animate-bounce [animation-delay:0.3s]" />
                </div>
              </div>

              {/* 2. Main Screen: Switchgear Panel Lineup (Revealed After 1s, Fully Visible on White) */}
              <div 
                className={`absolute inset-0 flex flex-col justify-between bg-white transition-all duration-700 ease-in-out ${
                  showPanel ? "opacity-100 scale-100" : "opacity-0 scale-105 pointer-events-none"
                }`}
              >
                {/* Panel Label Pill */}
                <div className="pt-1 px-2 text-center z-10">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-slate-100 border border-slate-200/90 text-[9px] font-bold text-slate-800 uppercase tracking-wider shadow-2xs">
                    {HERO_CONTENT.phoneMockup.panelBadge}
                  </span>
                </div>

                {/* Switchgear Panel Lineup Image (Properly Visible with Deep Contrast) */}
                <div className="relative w-full flex-1 my-1">
                  <Image
                    src={HERO_CONTENT.phoneMockup.panelImageSrc}
                    alt={HERO_CONTENT.phoneMockup.panelImageAlt}
                    fill
                    unoptimized
                    quality={100}
                    sizes="(max-width: 640px) 240px, (max-width: 768px) 275px, 310px"
                    priority
                    className="object-contain object-center filter contrast-[1.08] brightness-[1.0] drop-shadow-[0_10px_20px_rgba(0,0,0,0.14)]"
                  />
                </div>

                {/* Clean Bottom Label Bar (Online text and green indicator removed) */}
                <div className="pb-1 px-3 text-center text-[8.5px] text-slate-400 font-semibold tracking-wide z-10">
                  <span>{HERO_CONTENT.phoneMockup.panelFooter}</span>
                </div>
              </div>

            </div>

            {/* Bottom iOS Home Indicator Bar */}
            <div className="w-28 h-1 bg-slate-300 rounded-full mx-auto my-2 flex-shrink-0 z-20" />

          </div>

          {/* Authentic Phone Frame Overlay Image (Uploaded Silver Chassis) */}
          <div className="absolute inset-0 pointer-events-none select-none z-30">
            <Image
              src={HERO_CONTENT.phoneMockup.frameOverlaySrc}
              alt={HERO_CONTENT.phoneMockup.frameOverlayAlt}
              fill
              priority
              unoptimized
              className="w-full h-full object-contain"
            />
          </div>

        </div>

      </div>

      {/* QR Code Modal View */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-[28px] p-6 sm:p-8 max-w-sm w-full text-center shadow-2xl relative">
            <h3 className="text-lg font-bold text-slate-900">{HERO_CONTENT.qrModal.title}</h3>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              {HERO_CONTENT.qrModal.description}
            </p>
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 inline-flex items-center justify-center mb-4">
              <QrCode className="w-36 h-36 text-slate-900 stroke-[1.5]" aria-label="Swati Visitor Pass QR Code" />
            </div>
            <div className="space-y-2">
              <Link
                href={HERO_CONTENT.qrModal.ctaHref}
                onClick={() => setShowQrModal(false)}
                className="w-full py-2.5 rounded-full text-xs font-bold text-white bg-[#EF4444] hover:bg-[#DC2626] transition block shadow-md"
              >
                {HERO_CONTENT.qrModal.ctaLabel}
              </Link>
              <button
                type="button"
                onClick={() => setShowQrModal(false)}
                className="w-full py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </section>
  );
}