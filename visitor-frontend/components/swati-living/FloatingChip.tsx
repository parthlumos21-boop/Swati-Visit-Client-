import React from "react";
import {
  ClimateIcon,
  LightingIcon,
  SecurityIcon,
  SmokeIcon,
} from "./InlineIcons";

interface FloatingChipProps {
  label: string;
  icon: string;
  className?: string;
}

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  climate: ClimateIcon,
  lighting: LightingIcon,
  security: SecurityIcon,
  smoke: SmokeIcon,
};

export default function FloatingChip({ label, icon, className = "" }: FloatingChipProps) {
  const IconComponent = ICON_MAP[icon] || LightingIcon;

  return (
    <div
      className={`inline-flex items-center space-x-3 px-4 py-2.5 rounded-[16px] bg-white shadow-[0_10px_30px_rgba(0,0,0,0.06)] border border-slate-100/80 transition-transform duration-300 hover:scale-105 select-none ${className}`}
    >
      <div className="w-8 h-8 rounded-[10px] bg-[#D6F3E4] text-[#2ED47A] flex items-center justify-center flex-shrink-0">
        <IconComponent className="w-4 h-4" />
      </div>
      <span className="text-xs sm:text-sm font-medium text-[#1B1E27] whitespace-nowrap">
        {label}
      </span>
    </div>
  );
}
