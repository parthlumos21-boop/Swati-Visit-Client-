"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  UserPlus, 
  Users, 
  ClipboardList, 
  QrCode, 
  BarChart3, 
  MapPin, 
  LogOut, 
  X,
  ExternalLink,
  ShieldCheck
} from "lucide-react";

interface DashboardSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function DashboardSidebar({ isOpen, onClose }: DashboardSidebarProps) {
  const pathname = usePathname();

  const navigationItems = [
    {
      label: "Overview",
      href: "/admin/dashboard",
      icon: LayoutDashboard,
      active: pathname === "/admin/dashboard",
    },
    {
      label: "Client Registration",
      href: "/admin/form",
      icon: UserPlus,
      active: pathname === "/admin/form",
      badge: "Pass Form",
      highlight: true,
    },
    {
      label: "Visitor Directory",
      href: "/admin/dashboard#visitors",
      icon: Users,
      active: false,
    },
    {
      label: "Pass Management",
      href: "/admin/dashboard#passes",
      icon: QrCode,
      active: false,
    },
    {
      label: "Visit Analytics",
      href: "/admin/dashboard#analytics",
      icon: BarChart3,
      active: false,
    },
    {
      label: "Changodar Facility",
      href: "/#location",
      icon: MapPin,
      active: false,
      external: true,
    },
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200/90 text-slate-800 select-none">
      
      {/* Brand Header */}
      <div className="flex items-center justify-between p-5 border-b border-slate-100">
        <Link href="/" className="flex items-center space-x-3 group min-w-0" aria-label="Swati Home">
          <div className="w-11 h-11 flex items-center justify-center overflow-hidden flex-shrink-0 group-hover:scale-105 transition-all">
            <Image
              src="/images/swati-emblem.png"
              alt="Swati Switchgears (India) Pvt. Ltd."
              width={44}
              height={44}
              priority
              unoptimized
              className="w-full h-full object-contain filter drop-shadow-xs"
            />
          </div>
          <div className="flex items-center min-w-0">
            <Image
              src="/images/swati-official-logo.png"
              alt="Swati Switchgears (India) Pvt. Ltd."
              width={165}
              height={52}
              className="object-contain h-10 sm:h-11 w-auto"
              priority
            />
          </div>
        </Link>

        {/* Mobile Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          aria-label="Close sidebar menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation List */}
      <div className="flex-1 overflow-y-auto px-3.5 py-4 space-y-1">
        <div className="px-3 pb-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
          Main Navigation
        </div>

        {navigationItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              onClick={() => onClose()}
              className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all ${
                item.active
                  ? "bg-[#EF4444] text-white shadow-sm font-semibold"
                  : item.highlight
                  ? "bg-red-50/70 text-[#EF4444] hover:bg-red-100/60 font-semibold border border-red-100"
                  : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
              }`}
            >
              <div className="flex items-center space-x-3 min-w-0">
                <Icon className={`w-4 h-4 flex-shrink-0 ${item.active ? "text-white" : item.highlight ? "text-[#EF4444]" : "text-slate-400"}`} />
                <span className="truncate">{item.label}</span>
              </div>

              {item.badge && (
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                  item.active ? "bg-white/20 text-white" : "bg-[#EF4444] text-white"
                }`}>
                  {item.badge}
                </span>
              )}

              {item.external && (
                <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
              )}
            </Link>
          );
        })}
      </div>

      {/* User Profile & Logout Bottom Bar */}
      <div className="p-4 border-t border-slate-100 bg-slate-50/60 space-y-3">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-full bg-[#EF4444] text-white flex items-center justify-center font-bold text-xs shadow-xs">
            KA
          </div>
          <div className="flex flex-col min-w-0 text-left">
            <span className="text-xs font-semibold text-slate-800 truncate">
              Keval Admin
            </span>
            <span className="text-[10.5px] font-normal text-slate-500 truncate">
              keval@swatiswitchgears.com
            </span>
          </div>
        </div>

        <Link
          href="/admin"
          onClick={() => onClose()}
          className="w-full inline-flex items-center justify-center space-x-2 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 hover:text-[#EF4444] hover:bg-white border border-slate-200/80 transition-all shadow-2xs"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </Link>
      </div>

    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 h-screen sticky top-0 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {isOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div 
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
            onClick={onClose}
          />
          <div className="relative w-72 max-w-[80vw] h-full shadow-2xl z-10 animate-in slide-in-from-left duration-200">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
