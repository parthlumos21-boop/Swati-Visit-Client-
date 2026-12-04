"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { 
  LayoutDashboard, 
  Users, 
  UserCheck, 
  FileText, 
  Calendar, 
  Briefcase,
  Building2,
  Search,
  TrendingUp,
  FileSpreadsheet,
  Upload,
  Eye,
  QrCode, 
  ExternalLink, 
  ChevronRight, 
  X, 
  Menu,
  LogOut
} from "lucide-react";

interface SaasSidebarProps {
  currentPath?: string;
  currentTab?: string;
  currentView?: string;
  isMobileOpen?: boolean;
  onMobileClose?: () => void;
}

export default function SaasSidebar({
  currentPath = "/admin/dashboard",
  currentTab = "",
  currentView = "",
  isMobileOpen = false,
  onMobileClose,
}: SaasSidebarProps) {
  const [currentUser, setCurrentUser] = useState<{ name: string; email: string; role: string }>({
    name: "Staff",
    email: "",
    role: "Admin",
  });

  useEffect(() => {
    try {
      const stored = localStorage.getItem("swati_auth_user");
      if (stored) {
        const u = JSON.parse(stored);
        if (u.name) setCurrentUser(u);
      }
    } catch (e) {
      // ignore
    }
  }, []);

  const isDashboardActive = currentPath === "/admin/dashboard" && !currentTab;
  const isClientsActive = currentTab === "clients" || currentTab === "client" || currentTab === "guests";
  const isCrmRoute =
    currentTab === "crm" ||
    (currentTab === "appointments" &&
      (currentView === "add-account" ||
        currentView === "search-account" ||
        currentView === "my-account" ||
        currentView === "my-deals"));
  const isAppointmentsActive =
    currentTab === "appointments" && currentView !== "records" && !isCrmRoute;
  const isAppointmentRecordsActive = currentTab === "appointments" && currentView === "records";
  const isAddAccountActive = isCrmRoute && (currentView === "add-account" || (!currentView && currentTab === "crm"));
  const isSearchAccountActive = isCrmRoute && currentView === "search-account";
  const isMyAccountActive = isCrmRoute && currentView === "my-account";
  const isMyDealsActive = isCrmRoute && currentView === "my-deals";
  const isCrmActive = isCrmRoute && !isSearchAccountActive && !isMyAccountActive && !isMyDealsActive;
  const isQuotationsRoute = currentTab === "quotations";
  const isViewQuotationsActive =
    isQuotationsRoute &&
    (currentView === "list" || currentView === "detail" || currentView === "generate" || !currentView);
  const isUploadQuotationsActive = isQuotationsRoute && currentView === "upload";
  const isQuotationsActive = isQuotationsRoute && !isUploadQuotationsActive;
  const isEmployeesActive = currentTab === "employees";
  const isQrActive = currentTab === "qr";

  const userInitial = currentUser.name ? currentUser.name.charAt(0).toUpperCase() : "U";
  const isAdminRole = String(currentUser.role || "").toLowerCase() === "admin";

  const navItems = [
    {
      name: "Dashboard",
      href: "/admin/dashboard",
      icon: LayoutDashboard,
      active: isDashboardActive,
    },
    {
      name: "Clients",
      href: "/admin/dashboard?tab=clients",
      icon: Users,
      active: isClientsActive,
    },
    {
      name: "Appointments",
      href: "/admin/dashboard?tab=appointments",
      icon: Calendar,
      active: isAppointmentsActive,
      subItems: [
        {
          name: "Appointment Record",
          href: "/admin/dashboard?tab=appointments&view=records",
          icon: FileText,
          active: isAppointmentRecordsActive,
        },
      ],
    },
    {
      name: "Swati CRM",
      href: "/admin/dashboard?tab=crm&view=add-account",
      icon: Briefcase,
      active: isCrmActive,
      subItems: [
        {
          name: "Add Account",
          href: "/admin/dashboard?tab=crm&view=add-account",
          icon: Building2,
          active: isAddAccountActive,
        },
        {
          name: "Search Account",
          href: "/admin/dashboard?tab=crm&view=search-account",
          icon: Search,
          active: isSearchAccountActive,
        },
        {
          name: "My Account",
          href: "/admin/dashboard?tab=crm&view=my-account",
          icon: UserCheck,
          active: isMyAccountActive,
        },
        {
          name: "My Deals",
          href: "/admin/dashboard?tab=crm&view=my-deals",
          icon: TrendingUp,
          active: isMyDealsActive,
        },
      ],
    },
    {
      name: "Quotations",
      href: "/admin/dashboard?tab=quotations&view=list",
      icon: FileSpreadsheet,
      active: isQuotationsActive,
      subItems: [
        {
          name: "View Quotations",
          href: "/admin/dashboard?tab=quotations&view=list",
          icon: Eye,
          active: isViewQuotationsActive,
        },
        {
          name: "Upload Quotations",
          href: "/admin/dashboard?tab=quotations&view=upload",
          icon: Upload,
          active: isUploadQuotationsActive,
        },
      ],
    },
    ...(isAdminRole
      ? [
          {
            name: "Employees",
            href: "/admin/dashboard?tab=employees",
            icon: UserCheck,
            active: isEmployeesActive,
          },
        ]
      : []),
    {
      name: "Form QR Code",
      href: "/admin/dashboard?tab=qr",
      icon: QrCode,
      active: isQrActive,
    },
    {
      name: "Visitor Form",
      href: "/admin/form",
      icon: FileText,
      active: currentPath === "/admin/form",
    },
  ];

  const sidebarContent = (
    <div className="h-full flex flex-col bg-white border-r border-slate-200/80 select-none font-normal">
      {/* Ultra-Clear Authentic Swati Emblem - Horizontally Centered, No Blur/Filter */}
      <div className="relative px-5 py-4 border-b border-slate-100 flex items-center justify-center min-h-[96px] bg-white">
        <Link 
          href="/" 
          title="Open Swati Homepage"
          className="flex items-center justify-center group cursor-pointer transition-transform hover:scale-105"
        >
          {/* 80px Diameter: Sharp Globe, Clear Red Bolt, Fully Legible Text, Zero Filter */}
          <div className="w-20 h-20 sm:w-21 sm:h-21 flex items-center justify-center">
            <Image
              src="/images/swati-emblem.png"
              alt="Swati Switchgears (India) Pvt. Ltd."
              width={84}
              height={84}
              className="w-full h-full object-contain"
              style={{ imageRendering: "-webkit-optimize-contrast" }}
              priority
              unoptimized
            />
          </div>
        </Link>

        {/* Mobile close button pinned to the right */}
        {onMobileClose && (
          <button
            onClick={onMobileClose}
            className="absolute right-4 p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors lg:hidden"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation Menu */}
      <div className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.name}>
              <Link
                href={item.href}
                onClick={onMobileClose}
                className={`flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-normal transition-all ${
                  item.active
                    ? "bg-[#DC2626] text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Icon className={`w-4 h-4 ${item.active ? "text-white" : "text-slate-400"}`} />
                <span>{item.name}</span>
              </Link>

              {item.subItems && item.subItems.length > 0 && (
                <div className="ml-5 pl-3 mt-1 space-y-1 border-l border-slate-200">
                  {item.subItems.map((sub) => {
                    const SubIcon = sub.icon;
                    return (
                      <Link
                        key={sub.name}
                        href={sub.href}
                        onClick={onMobileClose}
                        className={`flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-normal transition-all ${
                          sub.active
                            ? "bg-red-50 text-[#DC2626] font-medium"
                            : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                        }`}
                      >
                        <SubIcon className={`w-3.5 h-3.5 ${sub.active ? "text-[#DC2626]" : "text-slate-400"}`} />
                        <span>{sub.name}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom Footer Section */}
      <div className="p-3 border-t border-slate-100 space-y-2">
        {/* Clickable View Public Site */}
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-normal text-slate-500 hover:text-[#DC2626] hover:bg-slate-50 transition-colors"
          title="Open Swati Public Site"
        >
          <div className="flex items-center space-x-2">
            <Image
              src="/images/swati-emblem.png"
              alt="Swati"
              width={16}
              height={16}
              className="object-contain"
            />
            <span>View Public Site</span>
          </div>
          <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
        </Link>

        {/* User Card */}
        <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50/70 border border-slate-200/80">
          <div className="flex items-center space-x-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-[#DC2626] text-white flex items-center justify-center font-normal text-xs shadow-xs">
              {userInitial}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-normal text-slate-800 truncate" title={currentUser.name}>
                {currentUser.name}
              </div>
              <div className="text-[10px] font-normal text-slate-400 truncate">
                {currentUser.role}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              localStorage.removeItem("swati_auth_user");
              window.location.href = "/admin";
            }}
            title="Logout"
            className="p-1.5 rounded-lg text-slate-400 hover:text-[#DC2626] hover:bg-red-50 transition-colors"
            aria-label="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Full-Height Sidebar */}
      <aside className="hidden lg:block w-64 flex-shrink-0 h-screen sticky top-0 z-20">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
            onClick={onMobileClose}
          />
          <div className="fixed inset-y-0 left-0 w-[82vw] max-w-[280px] sm:max-w-xs shadow-2xl z-50">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
