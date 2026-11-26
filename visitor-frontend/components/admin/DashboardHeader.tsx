"use client";

import React from "react";
import Link from "next/link";
import { Menu, Search, UserPlus, Bell, Shield } from "lucide-react";

interface DashboardHeaderProps {
  onMenuClick: () => void;
}

export default function DashboardHeader({ onMenuClick }: DashboardHeaderProps) {
  return (
    <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 py-3.5 transition-all select-none">
      <div className="flex items-center justify-between gap-3">
        
        {/* Left Side: Mobile Menu Button & Breadcrumb */}
        <div className="flex items-center space-x-3 min-w-0">
          <button
            type="button"
            onClick={onMenuClick}
            className="lg:hidden p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            aria-label="Open sidebar menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex flex-col min-w-0 text-left">
            <div className="flex items-center space-x-2">
              <span className="text-xs font-semibold text-[#EF4444] uppercase tracking-wider hidden sm:inline">
                Swati Living
              </span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <span className="text-xs font-medium text-slate-500 truncate">
                Visitor Management
              </span>
            </div>
            <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight leading-tight truncate">
              Admin Dashboard
            </h1>
          </div>
        </div>

        {/* Right Side: Search, Quick Pass Button, & Profile */}
        <div className="flex items-center space-x-2.5 sm:space-x-3.5">
          
          {/* Direct Quick Action: Client / Visitor Pass Registration */}
          <Link
            href="/admin/form"
            className="inline-flex items-center space-x-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white bg-[#EF4444] hover:bg-[#DC2626] transition-all shadow-sm active:scale-95"
            title="Open Visitor Pass Form"
          >
            <UserPlus className="w-4 h-4" />
            <span className="hidden xs:inline">Issue Visitor Pass</span>
            <span className="xs:hidden">Pass Form</span>
          </Link>

          {/* Notifications Indicator */}
          <div className="relative p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer hidden sm:flex items-center justify-center">
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#EF4444] ring-2 ring-white animate-pulse" />
          </div>

          {/* Security Status Pill */}
          <div className="hidden md:flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-medium border border-emerald-200/80">
            <Shield className="w-3.5 h-3.5 text-emerald-600" />
            <span>Secure Active</span>
          </div>

        </div>

      </div>
    </header>
  );
}
