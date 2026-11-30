"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import SaasSidebar from "@/components/dashboard/SaasSidebar";
import SaasHeader from "@/components/dashboard/SaasHeader";
import SummaryCardsGrid from "@/components/dashboard/SummaryCardsGrid";
import QuickActionCards from "@/components/dashboard/QuickActionCards";
import RecentRegistrationsList from "@/components/dashboard/RecentRegistrationsList";
import BottomAnalyticsPanels from "@/components/dashboard/BottomAnalyticsPanels";
import ClientsDirectoryTable from "@/components/dashboard/ClientsDirectoryTable";
import EmployeesCardGrid from "@/components/dashboard/EmployeesCardGrid";
import AppointmentsSection from "@/components/dashboard/AppointmentsSection";
import VisitorFormQrCard from "@/components/shared/VisitorFormQrCard";

function DashboardView({
  mobileSidebarOpen,
  setMobileSidebarOpen,
}: {
  mobileSidebarOpen: boolean;
  setMobileSidebarOpen: (v: boolean) => void;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentTab = searchParams.get("tab") || "";
  const currentView = searchParams.get("view") || "";
  const isClientsView = currentTab === "clients" || currentTab === "client" || currentTab === "guests";
  const isAppointmentsView = currentTab === "appointments";
  const isEmployeesView = currentTab === "employees";
  const isQrView = currentTab === "qr";

  // Check auth and role guard: Users cannot access dashboard, redirected to /admin/form
  useEffect(() => {
    try {
      const stored = localStorage.getItem("swati_auth_user");
      if (stored) {
        const user = JSON.parse(stored);
        if (user.role && user.role.toLowerCase() === "user") {
          router.replace("/admin/form");
        }
      }
    } catch (e) {
      // ignore
    }
  }, [router]);

  return (
    <div 
      className="min-h-screen bg-slate-50 flex font-normal"
      style={{
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif !important',
      }}
    >
      {/* Fixed Full-Height Sidebar with Clickable Swati Logo */}
      <SaasSidebar
        currentPath="/admin/dashboard"
        currentTab={currentTab}
        currentView={currentView}
        isMobileOpen={mobileSidebarOpen}
        onMobileClose={() => setMobileSidebarOpen(false)}
      />

      {/* Main Viewport Column */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        
        {/* Sticky Header inside main viewport */}
        <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <SaasHeader onOpenMobileMenu={() => setMobileSidebarOpen(true)} />
          </div>
        </div>

        {/* Scrollable Dashboard Content */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 space-y-6 max-w-7xl mx-auto w-full font-normal">
          {isClientsView ? (
            /* Live PostgreSQL Clients Directory View */
            <ClientsDirectoryTable />
          ) : isAppointmentsView ? (
            /* Live PostgreSQL Appointments View */
            <AppointmentsSection initialView={currentView === "records" ? "records" : "form"} />
          ) : isEmployeesView ? (
            /* Card-Wise Live PostgreSQL Employees Directory View */
            <EmployeesCardGrid />
          ) : (
            /* Overview Dashboard View */
            <>
              {/* Row 1: 4 Top Stat Cards (Card 1: Total Clients) */}
              <SummaryCardsGrid />

              {/* Row 2: 3 Wide Horizontal Action Cards */}
              <QuickActionCards />

              {/* Row 3: Recent Registrations List (Connected to Live PostgreSQL) */}
              <RecentRegistrationsList />

              {/* Row 4: Bottom Dual Panels */}
              <BottomAnalyticsPanels />
            </>
          )}

          {/* QR Code Pop-Up Modal (Shown only as a popup when ?tab=qr) */}
          {isQrView && (
            <VisitorFormQrCard onClose={() => router.push("/admin/dashboard")} />
          )}

          {/* Minimalist Clean Footer (Changodar Campus removed) */}
          <footer className="pt-4 pb-4 border-t border-slate-200/60 flex flex-col sm:flex-row items-center justify-between text-xs font-normal text-slate-400 gap-2">
            <span>Swati Switchgears India Pvt. Ltd.</span>
            <span>Admin Portal</span>
          </footer>
        </main>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50 flex items-center justify-center text-xs text-slate-400 font-normal">Loading dashboard...</div>}>
      <DashboardView 
        mobileSidebarOpen={mobileSidebarOpen} 
        setMobileSidebarOpen={setMobileSidebarOpen} 
      />
    </Suspense>
  );
}
