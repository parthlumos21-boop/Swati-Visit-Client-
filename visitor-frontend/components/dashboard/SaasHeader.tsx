"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { RotateCw, Plus, Menu } from "lucide-react";

interface SaasHeaderProps {
  onOpenMobileMenu: () => void;
  onRefresh?: () => void;
}

export default function SaasHeader({
  onOpenMobileMenu,
  onRefresh,
}: SaasHeaderProps) {
  const [userName, setUserName] = useState<string>("Dashboard");

  useEffect(() => {
    try {
      const stored = localStorage.getItem("swati_auth_user");
      if (stored) {
        const u = JSON.parse(stored);
        if (u.name) setUserName(u.name);
      }
    } catch (e) {
      // ignore
    }
  }, []);

  return (
    <header className="font-normal w-full">
      <div className="py-3.5 sm:py-4 flex items-center justify-between gap-3 sm:gap-4 w-full">
        
        {/* Left: Mobile Drawer Toggle + Dynamic Logged-in User Name */}
        <div className="flex items-center space-x-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden min-w-[40px] min-h-[40px] inline-flex items-center justify-center p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors flex-shrink-0"
            aria-label="Open sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>

          <h1 className="text-xl sm:text-2xl font-normal text-[#DC2626] tracking-tight truncate">
            {userName}
          </h1>
        </div>

        {/* Right Side: Refresh Icon + "+ New Guest" Button */}
        <div className="flex items-center space-x-2 sm:space-x-2.5 flex-shrink-0">
          <button
            type="button"
            onClick={onRefresh || (() => window.location.reload())}
            title="Refresh dashboard"
            className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 transition-all shadow-2xs"
            aria-label="Refresh"
          >
            <RotateCw className="w-4 h-4 text-slate-500" />
          </button>

          <Link
            href="/admin/form"
            className="inline-flex items-center space-x-1.5 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-normal text-white bg-[#DC2626] hover:bg-[#B91C1C] active:scale-95 shadow-xs transition-all whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Guest</span>
          </Link>
        </div>

      </div>
    </header>
  );
}
