import React from "react";
import Link from "next/link";
import { ArrowRight, Building2, TrendingUp, Users, FileSpreadsheet, BarChart3, BellRing, Check, UserPlus } from "lucide-react";
import { VISITOR_MODULES } from "@/lib/constants";

export const metadata = {
  title: "Visitor Capabilities & Modules | Swati Visitor",
  description: "Comprehensive overview of Swati Visitor facility modules: Digital Guest Passes, Contractor Check-in, Safety Compliance, and Analytics.",
};

export default function FeaturesPage() {
  const moduleDetails = [
    {
      id: "guest-pass",
      title: "Digital Guest Pass Issuance",
      badge: "Gate Control",
      icon: Building2,
      summary: "Instant paperless badge creation with cryptographic verification and real-time host notifications.",
      points: [
        "Rapid guest check-in via mobile number and photo ID verification",
        "Unique pass numbering and timestamped entry clearance",
        "Host department automated arrival notifications",
        "Digital badges formatted for mobile and print issuance",
      ],
    },
    {
      id: "contractor-checkin",
      title: "Contractor & Vendor Management",
      badge: "Facility Access",
      icon: Users,
      summary: "Structured multi-person access logging for maintenance teams, equipment suppliers, and service crews.",
      points: [
        "Batch registration for visiting installation teams and contractors",
        "Material in-out pass coordination with security gate",
        "Clear designation of plant zones authorized for the contractor",
        "Automated checkout enforcement at end-of-shift",
      ],
    },
    {
      id: "host-notifications",
      title: "Instant Department Host Alerts",
      badge: "Real-time Notification",
      icon: BellRing,
      summary: "Immediate alert routing ensuring visiting clients and partners never wait unattended at the security gate.",
      points: [
        "Instant notification delivered to host employee",
        "One-click host approval or delegation to an alternate engineer",
        "Live security desk queue showing waiting visitors",
        "Complete historical host-visitor log for facility reviews",
      ],
    },
    {
      id: "safety-compliance",
      title: "Safety & PPE Compliance Induction",
      badge: "Industrial Safety",
      icon: FileSpreadsheet,
      summary: "Mandatory digital safety checklist acknowledgment prior to entering high-voltage assembly and fabrication bays.",
      points: [
        "Digital acknowledgment of mandatory helmet, safety shoe, and eye protection protocols",
        "Emergency evacuation briefing and assembly point guidance",
        "Health and hazard self-declarations for plant floor access",
        "Permanent auditable records for ISO safety audits",
      ],
    },
    {
      id: "visit-analytics",
      title: "Security Footfall & Visit Analytics",
      badge: "Audit Intelligence",
      icon: BarChart3,
      summary: "Comprehensive reporting on plant visitor density, peak arrival hours, and contractor hours on site.",
      points: [
        "Daily, weekly, and monthly visitor footfall dashboards",
        "Average turnaround time from gate arrival to host clearance",
        "Contractor on-site hour tracking for facility billing verification",
        "One-click export of security logs for regulatory inspections",
      ],
    },
    {
      id: "pre-registration",
      title: "Express Pre-Registration",
      badge: "Zero Waiting Time",
      icon: TrendingUp,
      summary: "Pre-authorize expected auditors, corporate delegations, or FAT inspection teams for VIP express entry.",
      points: [
        "Pre-generated digital pass sent via SMS or email prior to arrival",
        "Rapid fast-track scan at Gate 1 without queue delays",
        "Host calendar synchronization for scheduled delegation visits",
        "VIP guest welcome coordination with executive reception",
      ],
    },
  ];

  return (
    <div className="py-12 sm:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-red-600 bg-red-50 border border-red-200 px-3 py-1 rounded-full">
            Facility Access Architecture
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 mt-3 tracking-tight">
            Six Enterprise Modules Securing Swati Facilities
          </h1>
          <p className="text-base sm:text-lg text-slate-600 mt-3">
            Every module is tailored for the high-security requirements of industrial switchgear manufacturing, testing, and contractor management.
          </p>
        </div>

        {/* Detailed Breakdown */}
        <div className="space-y-16">
          {moduleDetails.map((m, idx) => {
            const Icon = m.icon;
            const isReversed = idx % 2 === 1;

            return (
              <div
                key={m.id}
                id={m.id}
                className={`grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center p-6 sm:p-10 rounded-3xl border border-slate-200/90 bg-gradient-to-br from-white to-slate-50 shadow-sm`}
              >
                <div className={`lg:col-span-7 space-y-4 ${isReversed ? "lg:order-2" : "lg:order-1"}`}>
                  <div className="flex items-center space-x-3">
                    <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-md bg-blue-100 text-blue-900">
                      {m.badge}
                    </span>
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                    {m.title}
                  </h2>

                  <p className="text-base text-slate-600 leading-relaxed">
                    {m.summary}
                  </p>

                  <ul className="space-y-2.5 pt-2">
                    {m.points.map((pt, i) => (
                      <li key={i} className="flex items-start text-sm text-slate-700">
                        <Check className="w-4 h-4 text-emerald-600 mr-2.5 flex-shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className={`lg:col-span-5 ${isReversed ? "lg:order-1" : "lg:order-2"}`}>
                  <div className="rounded-2xl bg-gradient-to-tr from-slate-900 to-blue-950 p-6 sm:p-8 text-white shadow-xl flex flex-col justify-between min-h-[260px]">
                    <div>
                      <div className="p-3 bg-white/10 rounded-xl w-fit mb-4">
                        <Icon className="w-8 h-8 text-red-500" />
                      </div>
                      <div className="text-xl font-bold">{m.title}</div>
                      <div className="text-xs text-slate-400 mt-1">Swati Visitor Security Core</div>
                    </div>
                    
                    <div className="pt-6 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                      <span>PostgreSQL High-Security Ledger</span>
                      <span className="font-semibold text-emerald-400">Active Module</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <div className="mt-20 text-center bg-blue-50/60 p-8 sm:p-12 rounded-3xl border border-blue-200">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Ready to Check In at Our Manufacturing Plant?
          </h2>
          <p className="text-slate-600 mt-2 max-w-xl mx-auto text-sm sm:text-base">
            Register as a new guest online for fast-track clearance when you arrive at our Makarpura gate.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/admin/form"
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 rounded-xl text-sm font-bold text-white bg-red-600 hover:bg-red-700 transition shadow"
            >
              <UserPlus className="mr-2 w-5 h-5" />
              <span>Register New Guest</span>
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
