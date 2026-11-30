"use client";

import React from "react";
import Link from "next/link";
import { QrCode, Users, Calendar, ArrowRight } from "lucide-react";

export default function QuickActionCards() {
  const actions = [
    {
      title: "New Appointments",
      href: "/admin/dashboard?tab=appointments",
      icon: Calendar,
      iconColor: "text-[#DC2626]",
    },
    {
      title: "Guest Directory",
      href: "/admin/dashboard?tab=guests",
      icon: Users,
      iconColor: "text-slate-600",
    },
    {
      title: "Form QR Code",
      href: "/admin/dashboard?tab=qr",
      icon: QrCode,
      iconColor: "text-slate-600",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-normal">
      {actions.map((act) => {
        const Icon = act.icon;
        return (
          <Link
            key={act.title}
            href={act.href}
            className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs hover:shadow-sm hover:border-slate-300 transition-all flex items-center justify-between group"
          >
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                <Icon className={`w-4 h-4 ${act.iconColor}`} />
              </div>
              <span className="text-xs font-normal text-slate-800 group-hover:text-[#DC2626] transition-colors">
                {act.title}
              </span>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#DC2626] transform group-hover:translate-x-1 transition-all" />
          </Link>
        );
      })}
    </div>
  );
}
