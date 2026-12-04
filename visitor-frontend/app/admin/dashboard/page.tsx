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
import AddAccountWorkspace from "@/components/dashboard/accounts/AddAccountWorkspace";
import SearchAccountWorkspace from "@/components/dashboard/accounts/SearchAccountWorkspace";
import AccountDetailWorkspace from "@/components/dashboard/accounts/AccountDetailWorkspace";
import MyAccountsWorkspace from "@/components/dashboard/accounts/MyAccountsWorkspace";
import MyDealsWorkspace from "@/components/dashboard/accounts/MyDealsWorkspace";
import GenerateQuotationWorkspace from "@/components/dashboard/quotations/GenerateQuotationWorkspace";
import ViewQuotationsWorkspace from "@/components/dashboard/quotations/ViewQuotationsWorkspace";
import QuotationDetailWorkspace from "@/components/dashboard/quotations/QuotationDetailWorkspace";
import QuotationRevisionHistoryWorkspace from "@/components/dashboard/quotations/QuotationRevisionHistoryWorkspace";
import UploadQuotationWorkspace from "@/components/dashboard/quotations/UploadQuotationWorkspace";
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
  const [authorized, setAuthorized] = useState(false);
  const currentTab = searchParams.get("tab") || "";
  const currentView = searchParams.get("view") || "";
  const accountId = searchParams.get("id") || "";
  const fromView = searchParams.get("from") || "search-account";
  const isClientsView = currentTab === "clients" || currentTab === "client" || currentTab === "guests";
  const isCrmView =
    currentTab === "crm" ||
    (currentTab === "appointments" &&
      (currentView === "add-account" ||
        currentView === "search-account" ||
        currentView === "my-account" ||
        currentView === "account-detail"));
  const isQuotationsView = currentTab === "quotations";
  const isFullWidthView = isCrmView || isQuotationsView;
  const isAppointmentsView = currentTab === "appointments" && !isCrmView;
  const isEmployeesView = currentTab === "employees";
  const isQrView = currentTab === "qr";

  // Authenticated Admin & User guard: redirect unauthenticated to /admin,
  // and restrict Employees management (?tab=employees) to Admin only
  useEffect(() => {
    try {
      const stored = localStorage.getItem("swati_auth_user");
      if (!stored) {
        router.replace("/admin");
        return;
      }
      const user = JSON.parse(stored);
      const roleLower = String(user?.role || "").toLowerCase();
      if (!roleLower) {
        router.replace("/admin");
        return;
      }
      if (isEmployeesView && roleLower !== "admin") {
        router.replace("/admin/dashboard?tab=crm&view=my-account");
        return;
      }
      setAuthorized(true);
    } catch {
      router.replace("/admin");
    }
  }, [router, isEmployeesView]);

  if (!authorized) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-xs text-slate-400 font-normal">
        Verifying admin access...
      </div>
    );
  }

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
        <div
          className={`sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 ${
            isFullWidthView ? "px-3 sm:px-5" : "px-4 sm:px-6 lg:px-8"
          }`}
        >
          <div className={isFullWidthView ? "w-full max-w-none" : "max-w-7xl mx-auto"}>
            <SaasHeader onOpenMobileMenu={() => setMobileSidebarOpen(true)} />
          </div>
        </div>

        {/* Scrollable Dashboard Content */}
        <main
          className={
            isFullWidthView
              ? "flex-1 px-2 sm:px-4 lg:px-5 py-3 sm:py-4 w-full max-w-none font-normal"
              : "flex-1 px-4 sm:px-6 lg:px-8 py-6 space-y-6 max-w-7xl mx-auto w-full font-normal"
          }
        >
          {isClientsView ? (
            /* Live PostgreSQL Clients Directory View */
            <ClientsDirectoryTable />
          ) : isQuotationsView ? (
            currentView === "revisions" && accountId ? (
              <QuotationRevisionHistoryWorkspace quotationId={accountId} />
            ) : currentView === "detail" && accountId ? (
              <QuotationDetailWorkspace quotationId={accountId} />
            ) : currentView === "upload" ? (
              <UploadQuotationWorkspace />
            ) : currentView === "generate" ? (
              <GenerateQuotationWorkspace editQuotationId={accountId || undefined} />
            ) : (
              <ViewQuotationsWorkspace />
            )
          ) : isCrmView ? (
            currentView === "account-detail" && accountId ? (
              /* Live PostgreSQL Account 360 Detail Workspace */
              <AccountDetailWorkspace accountId={accountId} fromView={fromView} />
            ) : currentView === "search-account" ? (
              /* Live PostgreSQL Search Account Table Workspace */
              <SearchAccountWorkspace mode="all" />
            ) : currentView === "my-account" ? (
              /* Live PostgreSQL My Accounts Workspace */
              <MyAccountsWorkspace />
            ) : currentView === "my-deals" ? (
              /* Live PostgreSQL My Deals Table Workspace */
              <MyDealsWorkspace />
            ) : (
              /* Enterprise CRM Add / Edit Account Workspace */
              <AddAccountWorkspace
                editAccountId={accountId || undefined}
                fromView={fromView}
              />
            )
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
