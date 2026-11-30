"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Users, Star, Bell, Calendar } from "lucide-react";

export default function SummaryCardsGrid() {
  const [totalCount, setTotalCount] = useState<number>(34);
  const [avgRating, setAvgRating] = useState<string>("4.9 ★");
  const [appointmentsCount, setAppointmentsCount] = useState<number>(0);

  useEffect(() => {
    async function fetchClientMetrics() {
      try {
        const [clientsRes, appointmentsRes] = await Promise.all([
          fetch("/api/clients"),
          fetch("/api/appointments"),
        ]);

        if (clientsRes.ok) {
          const json = await clientsRes.json();
          const data = Array.isArray(json) ? json : (json.clients || []);
          if (Array.isArray(data) && data.length > 0) {
            setTotalCount(data.length);
            const validRatings = data
              .map((c: any) => Number(c.visit_rating || c.rating))
              .filter((r: number) => !isNaN(r) && r > 0);
            
            if (validRatings.length > 0) {
              const avg = validRatings.reduce((sum: number, r: number) => sum + r, 0) / validRatings.length;
              setAvgRating(`${avg.toFixed(1)} ★`);
            }
          }
        }

        if (appointmentsRes.ok) {
          const aptJson = await appointmentsRes.json();
          const aptList = Array.isArray(aptJson?.appointments) ? aptJson.appointments : [];
          setAppointmentsCount(aptList.length);
        }
      } catch (err) {
        console.error("Failed to fetch dynamic metrics:", err);
      }
    }
    fetchClientMetrics();
  }, []);

  const cards = [
    {
      id: "total_guests",
      title: "Total Clients",
      value: String(totalCount),
      isLink: true,
      href: "/admin/dashboard?tab=clients",
      subtext: "↑ All registered attendees",
      subtextPositive: true,
      icon: Users,
      iconBg: "bg-red-50 text-[#DC2626]",
      waveColor: "#FCA5A5",
    },
    {
      id: "avg_rating",
      title: "Average Experience Rating",
      value: avgRating,
      subtext: "Visitor satisfaction scores",
      subtextPositive: false,
      icon: Star,
      iconBg: "bg-amber-50 text-amber-500",
      waveColor: "#FDE68A",
    },
    {
      id: "followups",
      title: "Follow-ups Required",
      value: "0",
      subtext: "Pending interaction tasks",
      subtextPositive: false,
      icon: Bell,
      iconBg: "bg-orange-50 text-orange-500",
      waveColor: "#FED7AA",
    },
    {
      id: "appointments",
      title: "Appointments",
      value: String(appointmentsCount),
      isLink: true,
      href: "/admin/dashboard?tab=appointments",
      subtext: "Scheduled client meetings",
      subtextPositive: false,
      icon: Calendar,
      iconBg: "bg-emerald-50 text-emerald-600",
      waveColor: "#A7F3D0",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-normal">
      {cards.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.id}
            className="relative overflow-hidden bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-2xs hover:shadow-sm transition-all flex flex-col justify-between"
          >
            <div>
              {/* Icon & Title */}
              <div className="flex items-center space-x-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${item.iconBg}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-xs font-normal text-slate-500 leading-tight">
                  {item.title}
                </span>
              </div>

              {/* Big Metric Value */}
              <div className="mt-3">
                {item.isLink ? (
                  <Link
                    href={item.href || "/admin/form"}
                    className="text-xl font-normal text-slate-900 hover:text-[#DC2626] transition-colors"
                  >
                    {item.value}
                  </Link>
                ) : (
                  <div className="text-2xl font-normal text-slate-900 tracking-tight">
                    {item.value}
                  </div>
                )}
              </div>
            </div>

            {/* Subtext */}
            <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] font-normal text-slate-400">
              <span className={item.subtextPositive ? "text-emerald-600 font-normal" : ""}>
                {item.subtext}
              </span>
            </div>

            {/* Subtle background wave graphic in corner */}
            <div
              className="absolute -right-3 -bottom-3 w-20 h-10 opacity-30 pointer-events-none"
              aria-hidden="true"
            >
              <svg viewBox="0 0 100 40" fill="none" className="w-full h-full">
                <path
                  d="M0 30 C 30 10, 70 35, 100 15 L 100 40 L 0 40 Z"
                  fill={item.waveColor}
                />
              </svg>
            </div>
          </div>
        );
      })}
    </div>
  );
}
