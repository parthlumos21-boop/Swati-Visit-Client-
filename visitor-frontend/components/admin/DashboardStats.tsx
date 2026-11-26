"use client";

import React from "react";
import { Users, QrCode, CalendarCheck, Star, TrendingUp, ArrowUpRight } from "lucide-react";

interface DashboardStatsProps {
  totalVisitorsToday?: number;
  activePasses?: number;
  preRegistered?: number;
  averageRating?: number;
}

export default function DashboardStats({
  totalVisitorsToday = 28,
  activePasses = 14,
  preRegistered = 8,
  averageRating = 4.9,
}: DashboardStatsProps) {
  const cards = [
    {
      title: "Today's Check-ins",
      value: totalVisitorsToday,
      change: "+18%",
      changeType: "positive",
      subtitle: "vs yesterday",
      icon: Users,
      color: "text-[#EF4444]",
      bgColor: "bg-red-50",
      borderColor: "border-red-100",
    },
    {
      title: "Active Passes",
      value: activePasses,
      change: "Live on Campus",
      changeType: "neutral",
      subtitle: "Experience Center",
      icon: QrCode,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
      borderColor: "border-blue-100",
    },
    {
      title: "Pre-Registered Guests",
      value: preRegistered,
      change: "4 upcoming today",
      changeType: "positive",
      subtitle: "Scheduled visits",
      icon: CalendarCheck,
      color: "text-emerald-600",
      bgColor: "bg-emerald-50",
      borderColor: "border-emerald-100",
    },
    {
      title: "Experience Rating",
      value: `${averageRating} ★`,
      change: "98% Positive",
      changeType: "positive",
      subtitle: "Verified Partner Reviews",
      icon: Star,
      color: "text-amber-500",
      bgColor: "bg-amber-50",
      borderColor: "border-amber-100",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.title}
            className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_25px_rgba(0,0,0,0.06)] transition-all select-none"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">
                {card.title}
              </span>
              <div className={`w-9 h-9 rounded-xl ${card.bgColor} ${card.borderColor} border flex items-center justify-center`}>
                <Icon className={`w-4 h-4 ${card.color}`} />
              </div>
            </div>

            <div className="mt-3 flex items-baseline justify-between">
              <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {card.value}
              </span>
            </div>

            <div className="mt-2.5 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-500 font-normal">
                {card.subtitle}
              </span>
              <span className="inline-flex items-center font-semibold text-emerald-600">
                <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" />
                {card.change}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
