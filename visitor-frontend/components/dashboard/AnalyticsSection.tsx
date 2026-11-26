"use client";

import React, { useState } from "react";
import { 
  TrendingUp, 
  Users, 
  Calendar, 
  PieChart, 
  ArrowUpRight,
  Sparkles
} from "lucide-react";

interface AnalyticsSectionProps {
  dateRange?: string;
}

export default function AnalyticsSection({
  dateRange = "30days",
}: AnalyticsSectionProps) {
  const [timePeriod, setTimePeriod] = useState<"daily" | "weekly" | "monthly">("weekly");

  // Weekly visitor footfall data for Swati Changodar plant
  const footfallData = [
    { label: "W1 (Nov 1-7)", visitors: 284, corporate: 112 },
    { label: "W2 (Nov 8-14)", visitors: 342, corporate: 148 },
    { label: "W3 (Nov 15-21)", visitors: 318, corporate: 135 },
    { label: "W4 (Nov 22-28)", visitors: 396, corporate: 174 },
  ];

  const maxVal = Math.max(...footfallData.map((d) => d.visitors));

  // Category Distribution (Donut Chart breakdown)
  const categories = [
    { name: "Existing Customers", percentage: 38, count: 488, color: "#C62828" },
    { name: "Architects & Designers", percentage: 24, count: 308, color: "#E53935" },
    { name: "Builders & EPC Developers", percentage: 22, count: 282, color: "#EF5350" },
    { name: "Business Partners & Vendors", percentage: 16, count: 206, color: "#334155" },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      
      {/* Panel 1: Visitor Footfall & Plant Inflow Trajectory (7 cols on lg) */}
      <div className="lg:col-span-7 bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/90 shadow-2xs">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base font-black text-slate-900 tracking-tight">
                Visitor Footfall &amp; Plant Inflow
              </h2>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-[#C62828] border border-red-200">
                +14.2% Growth
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Weekly guest entries, inspection teams, and plant tours at Changodar Campus.
            </p>
          </div>

          {/* Time period filter */}
          <div className="bg-slate-100 p-1 rounded-xl flex items-center text-xs font-semibold self-start sm:self-auto">
            {(["daily", "weekly", "monthly"] as const).map((period) => (
              <button
                key={period}
                type="button"
                onClick={() => setTimePeriod(period)}
                className={`px-3 py-1 rounded-lg capitalize transition-all ${
                  timePeriod === period
                    ? "bg-white text-slate-900 font-bold shadow-2xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {period}
              </button>
            ))}
          </div>
        </div>

        {/* Visual Chart Canvas */}
        <div className="pt-6 pb-2">
          <div className="h-60 sm:h-64 w-full flex items-end justify-between gap-3 sm:gap-6 px-2">
            {footfallData.map((item) => {
              const totalHeight = (item.visitors / (maxVal * 1.15)) * 100;
              const corporateHeight = (item.corporate / (maxVal * 1.15)) * 100;

              return (
                <div key={item.label} className="flex-1 flex flex-col items-center h-full justify-end group">
                  
                  {/* Tooltip */}
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity mb-2 bg-slate-900 text-white text-[10px] font-semibold py-1 px-2.5 rounded-lg shadow-lg pointer-events-none transform -translate-y-1">
                    <span>{item.visitors} Total ({item.corporate} Corporate)</span>
                  </div>

                  {/* Multi-Bar Columns */}
                  <div className="w-full max-w-[54px] flex items-end justify-center gap-1.5 h-full">
                    {/* Primary Bar (Swati Red) */}
                    <div
                      style={{ height: `${Math.max(totalHeight, 10)}%` }}
                      className="w-full rounded-t-lg bg-gradient-to-t from-[#C62828] to-[#EF4444] group-hover:from-[#B71C1C] group-hover:to-[#DC2626] transition-all shadow-xs relative"
                    >
                      <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-[10px] font-bold text-slate-700">
                        {item.visitors}
                      </span>
                    </div>

                    {/* Secondary Corporate Bar */}
                    <div
                      style={{ height: `${Math.max(corporateHeight, 6)}%` }}
                      className="w-full rounded-t-lg bg-red-200 group-hover:bg-red-300 transition-all shadow-xs"
                      title={`Corporate: ${item.corporate}`}
                    />
                  </div>

                  {/* X-Axis Label */}
                  <span className="mt-3 text-[11px] font-semibold text-slate-500 text-center truncate w-full">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Legend */}
        <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between text-xs text-slate-600 gap-4">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1.5">
              <span className="w-3 h-3 rounded bg-[#C62828]" />
              <span className="font-semibold text-slate-700">All Visitors</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-3 h-3 rounded bg-red-200" />
              <span className="font-semibold text-slate-700">Corporate Clients &amp; VIP</span>
            </div>
          </div>
          <span className="text-[11px] text-slate-400 font-medium">Average 85 visitors/day</span>
        </div>

      </div>

      {/* Panel 2: Visitor Category Distribution Donut Chart (5 cols on lg) */}
      <div className="lg:col-span-5 bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/90 shadow-2xs">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-base font-black text-slate-900 tracking-tight">
              Visitor Category Distribution
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Relationship breakdown of all registered plant guests.
            </p>
          </div>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
            Real-time
          </span>
        </div>

        {/* Donut Chart Canvas */}
        <div className="py-5 flex flex-col sm:flex-row items-center justify-center gap-6">
          
          {/* Donut SVG Ring */}
          <div className="relative w-36 h-36 flex items-center justify-center flex-shrink-0">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              {/* Existing Customers 38% */}
              <circle
                cx="50"
                cy="50"
                r="38"
                stroke="#C62828"
                strokeWidth="12"
                strokeDasharray="238.76"
                strokeDashoffset="0"
                fill="none"
              />
              {/* Architects 24% */}
              <circle
                cx="50"
                cy="50"
                r="38"
                stroke="#E53935"
                strokeWidth="12"
                strokeDasharray="238.76"
                strokeDashoffset={238.76 * (1 - 0.24)}
                transform="rotate(136.8 50 50)"
                fill="none"
              />
              {/* Builders 22% */}
              <circle
                cx="50"
                cy="50"
                r="38"
                stroke="#EF5350"
                strokeWidth="12"
                strokeDasharray="238.76"
                strokeDashoffset={238.76 * (1 - 0.22)}
                transform="rotate(223.2 50 50)"
                fill="none"
              />
              {/* Business Partners 16% */}
              <circle
                cx="50"
                cy="50"
                r="38"
                stroke="#334155"
                strokeWidth="12"
                strokeDasharray="238.76"
                strokeDashoffset={238.76 * (1 - 0.16)}
                transform="rotate(302.4 50 50)"
                fill="none"
              />
            </svg>

            {/* Inner Label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-xl font-black text-slate-900 leading-none">1,284</span>
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mt-1">Visitors</span>
            </div>
          </div>

          {/* Category List */}
          <div className="space-y-2 flex-1 w-full">
            {categories.map((cat) => (
              <div key={cat.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center space-x-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                    style={{ backgroundColor: cat.color }}
                  />
                  <span className="text-slate-700 font-medium truncate">{cat.name}</span>
                </div>
                <div className="flex items-center space-x-2 pl-2">
                  <span className="font-bold text-slate-900">{cat.count}</span>
                  <span className="text-slate-400 font-semibold text-[10px]">({cat.percentage}%)</span>
                </div>
              </div>
            ))}
          </div>

        </div>

      </div>

    </div>
  );
}
