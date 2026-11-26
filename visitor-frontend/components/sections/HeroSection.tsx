import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronDown, UserPlus, QrCode } from "lucide-react";

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-white py-12 sm:py-16 lg:py-20 border-none min-h-[600px] lg:min-h-[720px] flex items-center">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* ========================================================= */}
          {/* 1. LEFT COLUMN: Headline, Subtitle, & Pill Action Buttons */}
          {/* ========================================================= */}
          <div className="lg:col-span-5 z-20 space-y-6 text-center lg:text-left">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.08]">
              Intelligent <br />
              <span className="text-slate-900">facility access</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-md mx-auto lg:mx-0 leading-relaxed font-normal">
              Beautifully connected. A premium architectural and visitor security experience for Swati Switchgears.
            </p>

            {/* Pill Action Buttons */}
            <div className="pt-2 flex flex-row items-center justify-center lg:justify-start gap-3 sm:gap-4">
              <Link
                href="/admin/form"
                className="inline-flex items-center justify-center px-7 py-3.5 rounded-full text-sm font-bold text-white bg-[#1c5b59] hover:bg-[#154644] transition-all shadow-md hover:shadow-lg hover:scale-[1.02]"
              >
                <UserPlus className="w-4 h-4 mr-2" />
                <span>New Guest</span>
              </Link>

              <Link
                href="/admin/form"
                className="inline-flex items-center justify-center px-6 py-3.5 rounded-full text-sm font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-all shadow-sm space-x-2"
              >
                <QrCode className="w-4 h-4 text-[#1c5b59] mr-1.5" />
                <span>Qr Code</span>
                <ChevronDown className="w-4 h-4 text-slate-400" />
              </Link>
            </div>
          </div>

          {/* ===================================================================== */}
          {/* 2. RIGHT: CLEAN FACTORY 3D MODEL (COMPLETELY BORDERLESS, NO FRAME)    */}
          {/* ===================================================================== */}
          <div className="lg:col-span-7 relative flex items-center justify-center border-none shadow-none ring-0">
            
            {/* Borderless Factory Container with Natural Soft Edge Blending */}
            <div className="relative w-full h-[480px] sm:h-[580px] md:h-[640px] lg:h-[680px] xl:h-[720px] select-none flex items-center justify-center border-none shadow-none ring-0 overflow-hidden">
              
              <Image
                src="/images/swati-plant-transparent.png"
                alt="Swati Switchgears 3D Plant Model"
                fill
                priority
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 60vw, 1000px"
                className="object-contain object-center filter contrast-[1.03] brightness-[1.02] border-none shadow-none ring-0 select-none pointer-events-none"
              />

              {/* Natural Soft Bottom Fade (Blends factory ground seamlessly into pure white background) */}
              <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white via-white/60 to-transparent pointer-events-none" />
              
              {/* Natural Soft Left Edge Fade */}
              <div className="absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-white via-white/50 to-transparent pointer-events-none" />

              {/* Natural Soft Right Edge Fade */}
              <div className="absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-white via-white/50 to-transparent pointer-events-none" />

            </div>

          </div>

        </div>
      </div>
    </section>
  );
}
