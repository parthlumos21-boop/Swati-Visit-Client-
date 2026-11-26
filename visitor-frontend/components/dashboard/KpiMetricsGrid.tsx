"use client";

import React from "react";
import { 
  Users, 
  ShieldCheck, 
  Briefcase, 
  Award, 
  Clock, 
  TrendingUp, 
  FileCheck,
  CheckCircle2
} from "lucide-react";

interface KpiMetricsGridProps {
  userRole?: "admin" | "user";
  dateRange?: string;
}

export default function KpiMetricsGrid({
  userRole = "admin",
}: KpiMetricsGridProps) {
  // Admin Metrics
  const adminMetrics = [
    {
      id: "total_accounts",
      title: "Total Accounts / Visitors",
      value: "1,284",
      change: "+12.4%",
      isPositive: true,
      subtext: "vs previous 30 days",
      icon: Users,
      trendPoints: [30, 42, 38, 55, 62, 58, 75],
    },
    {
      id: "active_passes",
      title: "Active Floor Passes",
      value: "42",
      change: "+4 new",
      isPositive: true,
      subtext: "Changodar Plant Gate 1 & 2",
      icon: ShieldCheck,
      trendPoints: [18, 24, 20, 28, 35, 38, 42],
    },
    {
      id: "total_deals",
      title: "Total Inquiries & Deals",
      value: "328",
      change: "+8.2%",
      isPositive: true,
      subtext: "Industrial panels & systems",
      icon: Briefcase,
      trendPoints: [45, 52, 48, 64, 70, 68, 82],
    },
    {
      id: "converted_deals",
      title: "Converted Deals",
      value: "186",
      change: "56.7%",
      isPositive: true,
      subtext: "High conversion ratio",
      icon: FileCheck,
      trendPoints: [20, 25, 28, 35, 42, 46, 52],
    },
    {
      id: "pending_deals",
      title: "Pending Quotations",
      value: "24",
      change: "-3.1%",
      isPositive: false,
      subtext: "Awaiting engineering review",
      icon: Clock,
      trendPoints: [32, 28, 30, 26, 25, 27, 24],
    },
    {
      id: "client_satisfaction",
      title: "Client Experience Score",
      value: "4.9 ★",
      change: "99.2%",
      isPositive: true,
      subtext: "Verified visitor feedback",
      icon: Award,
      trendPoints: [94, 95, 96, 97, 98, 98, 99],
    },
  ];

  // User Metrics (My Workspace)
  const userMetrics = [
    {
      id: "my_accounts",
      title: "My Assigned Accounts",
      value: "68",
      change: "+5 this week",
      isPositive: true,
      subtext: "Key account clients",
      icon: Users,
      trendPoints: [12, 15, 14, 18, 20, 22, 25],
    },
    {
      id: "my_deals",
      title: "My Active Deals",
      value: "22",
      change: "+3 new",
      isPositive: true,
      subtext: "Commercial switchgear orders",
      icon: Briefcase,
      trendPoints: [8, 10, 9, 12, 15, 18, 22],
    },
    {
      id: "my_converted",
      title: "My Converted Deals",
      value: "14",
      change: "63.6%",
      isPositive: true,
      subtext: "Above team average",
      icon: FileCheck,
      trendPoints: [4, 6, 7, 9, 11, 12, 14],
    },
    {
      id: "my_quotes",
      title: "Quotations Issued",
      value: "19",
      change: "+6",
      isPositive: true,
      subtext: "Total value ₹4.8M",
      icon: Clock,
      trendPoints: [5, 8, 7, 11, 14, 16, 19],
    },
    {
      id: "my_tasks",
      title: "Pending Follow-ups",
      value: "6",
      change: "2 urgent",
      isPositive: false,
      subtext: "Action due today",
      icon: CheckCircle2,
      trendPoints: [10, 9, 8, 7, 6, 7, 6],
    },
    {
      id: "my_rating",
      title: "My Service Rating",
      value: "5.0 ★",
      change: "100%",
      isPositive: true,
      subtext: "32 client reviews",
      icon: Award,
      trendPoints: [98, 98, 99, 99, 100, 100, 100],
    },
  ];

  const metrics = userRole === "admin" ? adminMetrics : userMetrics;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
      {metrics.map((item) => {
        const Icon = item.icon;
        
        // Render simple micro-sparkline with SVG
        const minVal = Math.min(...item.trendPoints);
        const maxVal = Math.max(...item.trendPoints);
        const range = maxVal - minVal || 1;
        const width = 80;
        const height = 24;
        const step = width / (item.trendPoints.length - 1);
        const pathData = item.trendPoints
          .map((pt, idx) => {
            const x = idx * step;
            const y = height - ((pt - minVal) / range) * (height - 4) - 2;
            return `${idx === 0 ? "M" : "L"} ${x} ${y}`;
          })
          .join(" ");

        return (
          <div
            key={item.id}
            className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs hover:shadow-md hover:border-slate-300 transition-all group flex flex-col justify-between"
          >
            {/* Header: Icon & Sparkline */}
            <div className="flex items-center justify-between">
              <div className="w-8 h-8 rounded-xl bg-red-50 text-red-600 flex items-center justify-center border border-red-100 group-hover:scale-105 transition-transform">
                <Icon className="w-4 h-4" />
              </div>
              <svg width={width} height={height} className="overflow-visible opacity-80 group-hover:opacity-100 transition-opacity">
                <path
                  d={pathData}
                  fill="none"
                  stroke={item.isPositive ? "#DC2626" : "#F59E0B"}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {/* Value & Title */}
            <div className="mt-3">
              <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                {item.value}
              </div>
              <div className="text-xs font-semibold text-slate-600 mt-0.5 line-clamp-1">
                {item.title}
              </div>
            </div>

            {/* Trend Indicator */}
            <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px]">
              <span
                className={`inline-flex items-center space-x-0.5 font-bold ${
                  item.isPositive
                    ? "text-emerald-600"
                    : "text-amber-600"
                }`}
              >
                <TrendingUp className="w-3 h-3" />
                <span>{item.change}</span>
              </span>
              <span className="text-[10px] text-slate-400 font-medium truncate ml-1">
                {item.subtext}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
