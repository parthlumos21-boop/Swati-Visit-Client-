"use client";

import React from "react";

export default function BottomAnalyticsPanels() {
  // Guest Interests progress data
  const interests = [
    { name: "HT & LT Switchgear Panels", percentage: 88, count: 30, color: "bg-[#DC2626]" },
    { name: "Motor Control Centers (MCC)", percentage: 29, count: 10, color: "bg-teal-600" },
    { name: "Compact Substations (CSS)", percentage: 82, count: 28, color: "bg-[#DC2626]" },
    { name: "APFC & Power Quality", percentage: 32, count: 11, color: "bg-teal-600" },
  ];

  // Relationship breakdown data
  const relationships = [
    { name: "Existing Customers", count: 16, percentage: 47, color: "#DC2626" },
    { name: "Potential Customers", count: 2, percentage: 6, color: "#2563EB" },
    { name: "Builders / Developers", count: 0, percentage: 0, color: "#9333EA" },
    { name: "Interior Designers", count: 3, percentage: 9, color: "#F59E0B" },
    { name: "Other Categories", count: 13, percentage: 38, color: "#10B981" },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 font-normal">
      
      {/* Panel 1: Guest Interests */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs">
        <div className="flex items-center space-x-2 pb-4 border-b border-slate-100">
          <span className="w-1 h-4 bg-[#DC2626] rounded-full" />
          <h2 className="text-sm font-normal text-slate-900 tracking-tight">
            Guest Interests
          </h2>
        </div>

        <div className="mt-4 space-y-4">
          {interests.map((item) => (
            <div key={item.name} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-normal">
                <span className="text-slate-700">{item.name}</span>
                <span className="text-slate-400">{item.percentage}% ({item.count})</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  style={{ width: `${item.percentage}%` }}
                  className={`h-full rounded-full ${item.color} transition-all duration-500`}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Panel 2: Relationship Overview Donut */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs">
        <div className="flex items-center space-x-2 pb-4 border-b border-slate-100">
          <span className="w-1 h-4 bg-[#DC2626] rounded-full" />
          <h2 className="text-sm font-normal text-slate-900 tracking-tight">
            Relationship Overview
          </h2>
        </div>

        <div className="mt-4 flex flex-col sm:flex-row items-center justify-center gap-6">
          {/* Donut SVG Ring */}
          <div className="relative w-32 h-32 flex items-center justify-center flex-shrink-0">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              {/* Existing Customers 47% */}
              <circle
                cx="50"
                cy="50"
                r="38"
                stroke="#DC2626"
                strokeWidth="12"
                strokeDasharray="238.76"
                strokeDashoffset="0"
                fill="none"
              />
              {/* Other Categories 38% */}
              <circle
                cx="50"
                cy="50"
                r="38"
                stroke="#10B981"
                strokeWidth="12"
                strokeDasharray="238.76"
                strokeDashoffset={238.76 * (1 - 0.38)}
                transform="rotate(169.2 50 50)"
                fill="none"
              />
              {/* Interior Designers 9% */}
              <circle
                cx="50"
                cy="50"
                r="38"
                stroke="#F59E0B"
                strokeWidth="12"
                strokeDasharray="238.76"
                strokeDashoffset={238.76 * (1 - 0.09)}
                transform="rotate(306 50 50)"
                fill="none"
              />
              {/* Potential Customers 6% */}
              <circle
                cx="50"
                cy="50"
                r="38"
                stroke="#2563EB"
                strokeWidth="12"
                strokeDasharray="238.76"
                strokeDashoffset={238.76 * (1 - 0.06)}
                transform="rotate(338.4 50 50)"
                fill="none"
              />
            </svg>

            {/* Inner Center Label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-xl font-normal text-slate-900 leading-none">34</span>
              <span className="text-[10px] font-normal text-slate-400 mt-1">Guests</span>
            </div>
          </div>

          {/* Legend Items */}
          <div className="space-y-2 flex-1 w-full text-xs font-normal">
            {relationships.map((rel) => (
              <div key={rel.name} className="flex items-center justify-between">
                <div className="flex items-center space-x-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                    style={{ backgroundColor: rel.color }}
                  />
                  <span className="text-slate-600 truncate">{rel.name}</span>
                </div>
                <div className="pl-2 flex-shrink-0 text-slate-500">
                  <span>{rel.count}</span>
                  <span className="text-[11px] text-slate-400 ml-1">({rel.percentage}%)</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
