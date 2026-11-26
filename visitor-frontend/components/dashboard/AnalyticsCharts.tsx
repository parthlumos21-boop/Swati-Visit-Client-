"use client";

import React, { useState } from "react";
import { 
  TrendingUp, 
  BarChart2, 
  Filter, 
  Calendar, 
  ArrowUpRight,
  Sparkles
} from "lucide-react";

interface AnalyticsChartsProps {
  dateRange?: string;
}

export default function AnalyticsCharts({
  dateRange = "30days",
}: AnalyticsChartsProps) {
  const [chartView, setChartView] = useState<"accounts" | "deals">("accounts");
  const [timePeriod, setTimePeriod] = useState<"daily" | "weekly" | "monthly">("weekly");

  // Sample analytics data reflecting real-world Swati Switchgears CRM metrics
  const weeklyData = [
    { label: "W1 (Nov 1-7)", accounts: 42, deals: 14, converted: 9 },
    { label: "W2 (Nov 8-14)", accounts: 58, deals: 22, converted: 15 },
    { label: "W3 (Nov 15-21)", accounts: 65, deals: 28, converted: 19 },
    { label: "W4 (Nov 22-28)", accounts: 84, deals: 34, converted: 26 },
  ];

  const maxVal = Math.max(...weeklyData.map((d) => (chartView === "accounts" ? d.accounts : d.deals)));

  return (
    <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/90 shadow-2xs">
      
      {/* Chart Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <div className="flex items-center space-x-2">
            <h2 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
              {chartView === "accounts" ? "Account & Visitor Inflow" : "Deals & Quotation Pipeline"}
            </h2>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-red-700 border border-red-200">
              +18.4% Growth
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Weekly industrial inquiries, guest check-ins, and conversion trajectory for Swati Changodar.
          </p>
        </div>

        {/* View Toggle Buttons */}
        <div className="flex items-center space-x-2">
          <div className="bg-slate-100 p-1 rounded-xl flex items-center text-xs font-semibold">
            <button
              type="button"
              onClick={() => setChartView("accounts")}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                chartView === "accounts"
                  ? "bg-white text-red-600 font-bold shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Accounts &amp; Guests
            </button>
            <button
              type="button"
              onClick={() => setChartView("deals")}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                chartView === "deals"
                  ? "bg-white text-red-600 font-bold shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Deals &amp; Orders
            </button>
          </div>

          <div className="hidden sm:flex bg-slate-100 p-1 rounded-xl text-xs font-semibold">
            {(["daily", "weekly", "monthly"] as const).map((period) => (
              <button
                key={period}
                type="button"
                onClick={() => setTimePeriod(period)}
                className={`px-2.5 py-1 rounded-lg capitalize transition-all ${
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
      </div>

      {/* Visual Chart Canvas */}
      <div className="pt-6 pb-2">
        <div className="h-64 sm:h-72 w-full flex items-end justify-between gap-3 sm:gap-6 px-2">
          {weeklyData.map((item, index) => {
            const primaryHeight = (item[chartView === "accounts" ? "accounts" : "deals"] / (maxVal * 1.15)) * 100;
            const convertedHeight = (item.converted / (maxVal * 1.15)) * 100;

            return (
              <div key={item.label} className="flex-1 flex flex-col items-center h-full justify-end group">
                
                {/* Tooltip on Hover */}
                <div className="opacity-0 group-hover:opacity-100 transition-opacity mb-2 bg-slate-900 text-white text-[11px] font-semibold py-1 px-2.5 rounded-lg shadow-lg pointer-events-none transform -translate-y-1">
                  <span>
                    {chartView === "accounts" ? `${item.accounts} Registered` : `${item.deals} Deals (${item.converted} Closed)`}
                  </span>
                </div>

                {/* Multi-Bar Columns */}
                <div className="w-full max-w-[56px] flex items-end justify-center gap-1.5 sm:gap-2 h-full">
                  
                  {/* Primary Bar (Swati Red) */}
                  <div
                    style={{ height: `${Math.max(primaryHeight, 8)}%` }}
                    className="w-full rounded-t-lg bg-gradient-to-t from-red-600 to-red-500 group-hover:from-red-700 group-hover:to-red-600 transition-all shadow-xs relative"
                  >
                    <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-[10px] font-bold text-slate-700">
                      {chartView === "accounts" ? item.accounts : item.deals}
                    </span>
                  </div>

                  {/* Secondary Converted Bar (Soft Rose/Emerald) */}
                  <div
                    style={{ height: `${Math.max(convertedHeight, 5)}%` }}
                    className="w-full rounded-t-lg bg-red-200 group-hover:bg-red-300 transition-all shadow-xs"
                    title={`Converted: ${item.converted}`}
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

      {/* Chart Legend & Summary Stats */}
      <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between text-xs text-slate-600 gap-4">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-3 rounded bg-red-600" />
            <span className="font-semibold text-slate-700">
              {chartView === "accounts" ? "Total Accounts" : "Total Inquiries"}
            </span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-3 rounded bg-red-200" />
            <span className="font-semibold text-slate-700">Converted Clients</span>
          </div>
        </div>

        <div className="flex items-center space-x-3 text-slate-500 font-medium">
          <span>Weekly Target: 80%</span>
          <span>•</span>
          <span className="text-emerald-600 font-bold">Ahead by +12 units</span>
        </div>
      </div>

    </div>
  );
}
