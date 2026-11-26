"use client";

import React from "react";
import { Zap, Cpu, Wrench, Sun } from "lucide-react";

interface DeviceCardProps {
  title: string;
  subtitle: string;
  icon: string;
  features?: string[];
}

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  electrical: Zap,
  automation: Cpu,
  turnkey: Wrench,
  renewable: Sun,
};

export default function DeviceCard({ title, subtitle, icon, features = [] }: DeviceCardProps) {
  const IconComponent = ICON_MAP[icon] || Zap;

  return (
    <div className="w-[280px] xs:w-[310px] sm:w-[340px] flex-shrink-0 snap-start rounded-[28px] bg-white p-6 sm:p-7 flex flex-col justify-between border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_10px_30px_rgba(0,0,0,0.08)] transition-all duration-300 hover:-translate-y-1">
      <div>
        {/* Top Light Red Icon Tile */}
        <div className="w-12 h-12 rounded-[16px] bg-[#FEE2E2] text-[#EF4444] flex items-center justify-center mb-5 transition-transform duration-300 group-hover:scale-105">
          <IconComponent className="w-6 h-6" />
        </div>

        {/* Title & Subtitle */}
        <div className="space-y-1.5">
          <h4 className="text-xl font-bold text-[#1B1E27] tracking-tight">
            {title}
          </h4>
          <p className="text-xs sm:text-sm text-[#5C6370] leading-relaxed font-normal min-h-[38px]">
            {subtitle}
          </p>
        </div>

        {/* Features Bullet List */}
        {features.length > 0 && (
          <ul className="mt-5 pt-4 border-t border-slate-100 space-y-2 text-xs sm:text-sm text-slate-700 font-medium">
            {features.map((feat) => (
              <li key={feat} className="flex items-center space-x-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#EF4444] flex-shrink-0" />
                <span className="truncate">{feat}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
