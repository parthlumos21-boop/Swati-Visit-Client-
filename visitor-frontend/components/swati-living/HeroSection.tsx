"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronDown, Sparkles } from "lucide-react";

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
    <section className="relative bg-white pt-6 sm:pt-10 lg:pt-14 pb-8 sm:pb-12 lg:pb-16 min-h-[640px] lg:min-h-[720px] flex flex-col justify-between">
      
      {/* ===================================================================== */}
      {/* UPPER RIGHT: SWATI PLANT FACILITY (ANCHORED TO UPPER SIDE)            */}
      {/* ===================================================================== */}
      <div className="hidden lg:block absolute right-0 top-0 w-[52%] xl:w-[56%] h-[78%] xl:h-[82%] pointer-events-none select-none z-0 overflow-hidden">
        <div className="relative w-full h-full">
          <Image
            src="/images/swati-plant-hd.jpg"
            alt="Swati Switchgears (India) Pvt. Ltd. Manufacturing Plant"
            fill
            priority
            unoptimized
            quality={100}
            sizes="(min-width: 1280px) 56vw, 52vw"
            className="object-contain object-right-top filter drop-shadow-sm"
          />
        </div>
      </div>

      <div className="max-w-7xl xl:max-w-[1440px] 2xl:max-w-[1520px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 w-full relative z-10 flex-1">
        
        {/* ===================================================================== */}
        {/* TOP ROW: LEFT HEADLINE, SUBTEXT, BUTTONS & CAPABILITY CARDS           */}
        {/* ===================================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          
          {/* Left Column: Heading, Subtitle & Action Buttons (Strictly Left-Aligned, Fully Covering Left Space) */}
          <div className="lg:col-span-7 xl:col-span-7 flex flex-col items-start justify-start text-left space-y-4 sm:space-y-5 pt-1 sm:pt-2 lg:pt-6 z-20 max-w-2xl xl:max-w-3xl">
            <h1 className="text-left text-2xl xs:text-3xl sm:text-4xl md:text-5xl lg:text-[52px] xl:text-[54px] font-bold text-slate-900 tracking-tight leading-[1.12]">
              Powering Industries <br className="hidden sm:inline" />
              with Engineering Excellence
            </h1>

            <p className="text-left text-sm sm:text-base lg:text-lg text-slate-500 max-w-xl leading-relaxed font-normal">
              Beautifully connected. A premium architectural and engineering experience with smart electrical distribution and visitor automation.
            </p>

            {/* Action Buttons: Strictly Left-Aligned, Light Red Theme 'Get Started' & White 'Permanent QR Code' */}
            <div className="pt-2 sm:pt-3 flex flex-row flex-wrap items-center justify-start gap-3 sm:gap-4 w-full text-left">
              <Link
                href="/admin/form"
                className="inline-flex items-center justify-center px-6 sm:px-7 py-3 sm:py-3.5 rounded-full text-xs sm:text-sm font-semibold text-white bg-[#EF4444] hover:bg-[#DC2626] transition-all shadow-[0_6px_20px_rgba(239,68,68,0.35)] hover:shadow-[0_8px_24px_rgba(239,68,68,0.45)] active:scale-95 flex-shrink-0"
              >
                <span>Get Started</span>
              </Link>

              <button
                type="button"
                onClick={() => setShowQrModal(true)}
                className="inline-flex items-center justify-center px-5 sm:px-6 py-3 sm:py-3.5 rounded-full text-xs sm:text-sm font-semibold text-slate-800 bg-white border border-slate-200 hover:bg-slate-50 transition-all shadow-sm space-x-2 active:scale-95 flex-shrink-0"
              >
                <span>Permanent QR Code</span>
                <ChevronDown className="w-4 h-4 text-slate-400" />
              </button>
            </div>
          </div>

          {/* Mobile/Tablet Factory Image - Upper Side */}
          <div className="lg:hidden relative w-full h-48 xs:h-56 sm:h-64 mt-3 rounded-2xl overflow-hidden select-none">
            <Image
              src="/images/swati-plant-hd.jpg"
              alt="Swati Switchgears (India) Pvt. Ltd. Manufacturing Plant"
              fill
              priority
              unoptimized
              quality={100}
              sizes="(max-width: 1023px) 100vw, 52vw"
              className="object-contain object-top"
            />
          </div>

        </div>

      </div>

      {/* ===================================================================== */}
      {/* BOTTOM / DOWNSIDE: AUTHENTIC FULL SMARTPHONE                         */}
      {/* ===================================================================== */}
      <div className="relative w-full flex justify-center items-end mt-8 sm:mt-12 lg:mt-6 z-20 pointer-events-auto px-4 translate-y-6 sm:translate-y-8 lg:translate-y-12">
        
        {/* Full Smartphone Mockup (Authentic Uploaded Bezel & Aspect Ratio) */}
        <div className="relative w-[230px] xs:w-[255px] sm:w-[275px] md:w-[295px] lg:w-[310px] aspect-[385/797] select-none mx-auto drop-shadow-[0_25px_50px_rgba(0,0,0,0.3)]">
          
          {/* Inner Phone Screen (White Background, Non-Clickable) */}
          <div className="absolute inset-x-[3.2%] top-[1.4%] bottom-[1.4%] rounded-[34px] xs:rounded-[38px] sm:rounded-[42px] overflow-hidden bg-white flex flex-col justify-between z-10 select-none">
            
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
                    src="/images/swati-emblem.png"
                    alt="Swati Switchgears Emblem"
                    width={112}
                    height={112}
                    priority
                    unoptimized
                    className="w-full h-full object-contain filter drop-shadow-[0_8px_20px_rgba(239,68,68,0.25)]"
                  />
                </div>
                <span className="text-xl sm:text-2xl font-black text-slate-900 tracking-widest mt-4">
                  SWATI
                </span>
                <span className="text-[9px] font-semibold text-slate-500 tracking-wider uppercase mt-1 text-center">
                  Switchgears (India) Pvt. Ltd.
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
                    11KV 800A VCB HT Lineup
                  </span>
                </div>

                {/* Switchgear Panel Lineup Image (Properly Visible with Deep Contrast) */}
                <div className="relative w-full flex-1 my-1">
                  <Image
                    src="/images/swati-panel-hd.png"
                    alt="Swati 11KV 800A VCB HT Switchgear Panel Lineup"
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
                  <span>11KV HT Distribution</span>
                </div>
              </div>

            </div>

            {/* Bottom iOS Home Indicator Bar */}
            <div className="w-28 h-1 bg-slate-300 rounded-full mx-auto my-2 flex-shrink-0 z-20" />

          </div>

          {/* Authentic Phone Frame Overlay Image (Uploaded Silver Chassis) */}
          <div className="absolute inset-0 pointer-events-none select-none z-30">
            <Image
              src="/images/phone-frame-overlay.png"
              alt="Smartphone Chassis Bezel"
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
            <h3 className="text-lg font-bold text-slate-900">Swati Visitor Pass QR</h3>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              Scan at factory gate for instant visitor clearance
            </p>
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 inline-block mb-4">
              <img
                src="/qr-code-sample.svg"
                alt="Swati QR Code"
                className="w-44 h-44 mx-auto"
              />
            </div>
            <div className="space-y-2">
              <Link
                href="/admin/form"
                onClick={() => setShowQrModal(false)}
                className="w-full py-2.5 rounded-full text-xs font-bold text-white bg-[#EF4444] hover:bg-[#DC2626] transition block shadow-md"
              >
                Register Guest Pass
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