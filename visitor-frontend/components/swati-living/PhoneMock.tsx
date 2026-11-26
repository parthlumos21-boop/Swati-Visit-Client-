import React from "react";
import Image from "next/image";
import {
  LightingIcon,
  ClimateIcon,
  DoorIcon,
  EnergyWaveIcon,
} from "./InlineIcons";
import { SWATI_CONTENT } from "@/lib/swati-content";

export default function PhoneMock() {
  const { phoneMock } = SWATI_CONTENT;

  return (
    <div className="relative mx-auto w-[275px] sm:w-[295px] h-[560px] sm:h-[590px] rounded-[44px] bg-[#1B1E27] p-3.5 shadow-[0_24px_50px_rgba(27,30,39,0.28)] border-4 border-[#2c3140] select-none flex flex-col justify-between">
      
      {/* Front Speaker & Camera Pill Notch */}
      <div className="absolute top-3.5 left-1/2 -translate-x-1/2 w-28 h-4 bg-[#1B1E27] rounded-full flex items-center justify-center space-x-2 z-20">
        <div className="w-2.5 h-2.5 rounded-full bg-[#11131a]" />
        <div className="w-10 h-1 rounded-full bg-[#242834]" />
      </div>

      {/* Screen Container */}
      <div className="w-full h-full rounded-[34px] bg-[#11141c] p-3.5 pt-6 text-white flex flex-col justify-between overflow-hidden relative">
        
        {/* Top Status & Greeting */}
        <div className="space-y-0.5">
          <div className="flex justify-between items-center text-[10px] text-slate-400 font-medium px-1">
            <span>09:41</span>
            <div className="flex space-x-1">
              <span>5G</span>
              <span>100%</span>
            </div>
          </div>

          <div className="pt-2">
            <span className="text-[10px] text-[#5C6370] font-medium block">
              {phoneMock.location}
            </span>
            <h4 className="text-base font-bold text-white tracking-tight">
              {phoneMock.greeting}
            </h4>
          </div>
        </div>

        {/* ============================================================ */}
        {/* FEATURED: REAL INDUSTRIAL SWITCHGEAR PANEL IMAGE             */}
        {/* ============================================================ */}
        <div className="relative w-full h-[155px] sm:h-[165px] rounded-[18px] overflow-hidden border border-slate-700/90 shadow-md group">
          <Image
            src="/images/swati-switchgear-panel.jpg"
            alt="Swati Industrial Switchgear Control Panels"
            fill
            sizes="280px"
            priority
            className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
          />

          {/* Subtle gradient overlay for readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />

          {/* Live Panel Telemetry Pill */}
          <div className="absolute top-2 left-2 right-2 flex items-center justify-between pointer-events-none">
            <span className="text-[9px] font-bold uppercase tracking-wider text-white bg-black/60 backdrop-blur-md px-2 py-0.5 rounded-full border border-white/20">
              Panel Array • Bay 1
            </span>
            <span className="inline-flex items-center text-[9px] font-bold text-[#2ED47A] bg-black/60 backdrop-blur-md px-2 py-0.5 rounded-full border border-[#2ED47A]/40">
              <span className="w-1.5 h-1.5 rounded-full bg-[#2ED47A] animate-pulse mr-1" />
              Online
            </span>
          </div>

          {/* Bottom Card Caption */}
          <div className="absolute bottom-2 left-2.5 right-2.5 pointer-events-none">
            <div className="text-[11px] font-bold text-white leading-tight drop-shadow-sm">
              Swati LT Switchgear Lineup
            </div>
            <div className="text-[9px] text-slate-300 drop-shadow-sm">
              Industrial Power &amp; Circuit Clearance
            </div>
          </div>
        </div>

        {/* Energy Usage Card */}
        <div className="p-2.5 rounded-[16px] bg-[#1B1E27] border border-slate-800/80 space-y-0.5 shadow-sm">
          <div className="flex justify-between items-center">
            <span className="text-[10px] text-slate-400">{phoneMock.energyTitle}</span>
            <span className="text-[9px] font-bold text-[#2ED47A] bg-[#2ED47A]/15 px-2 py-0.5 rounded-full">
              {phoneMock.energyStatus}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-base font-bold text-white tracking-tight">
              {phoneMock.energyValue}
            </span>
            <span className="text-[10px] text-slate-400 font-mono">415V • 3-Phase</span>
          </div>
          <EnergyWaveIcon className="w-full h-4 pt-0.5" />
        </div>

        {/* Front Door & Main Gate Status Row */}
        <div className="p-2.5 rounded-[14px] bg-[#1B1E27] border border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 rounded-[6px] bg-[#2ED47A]/20 text-[#2ED47A] flex items-center justify-center">
              <DoorIcon className="w-3 h-3" />
            </div>
            <span className="text-[11px] font-bold text-white">
              {phoneMock.doorRow.title}
            </span>
          </div>
          <span className="text-[9px] font-bold text-[#2ED47A] bg-[#2ED47A]/15 px-2 py-0.5 rounded-full">
            {phoneMock.doorRow.status}
          </span>
        </div>

        {/* Bottom Home Indicator Bar */}
        <div className="w-20 h-1 bg-slate-600 rounded-full mx-auto" />

      </div>

    </div>
  );
}
