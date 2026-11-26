import React from "react";
import Link from "next/link";
import { Building2, TrendingUp, Users, FileSpreadsheet, BarChart3, BellRing, ArrowRight } from "lucide-react";
import { CRM_MODULES } from "@/lib/constants";

const ICON_MAP: Record<string, React.ReactNode> = {
  Building2: <Building2 className="w-6 h-6 text-blue-600" />,
  TrendingUp: <TrendingUp className="w-6 h-6 text-red-600" />,
  Users: <Users className="w-6 h-6 text-indigo-600" />,
  FileSpreadsheet: <FileSpreadsheet className="w-6 h-6 text-emerald-600" />,
  BarChart3: <BarChart3 className="w-6 h-6 text-amber-600" />,
  BellRing: <BellRing className="w-6 h-6 text-purple-600" />,
};

export default function FeatureGrid() {
  return (
    <section className="py-16 sm:py-24 bg-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-red-600 bg-red-50 border border-red-200 px-3 py-1 rounded-full">
            Comprehensive Capabilities
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-3 tracking-tight">
            Six Specialized Modules Designed for Plant &amp; Visitor Security
          </h2>
          <p className="text-base text-slate-600 mt-3 leading-relaxed">
            Standard systems fail to address rigorous industrial safety protocols and contractor compliance. Swati Visitor provides comprehensive facility security out of the box.
          </p>
        </div>

        {/* 6 Responsive Grid Cards: 1-col on mobile, 2-col on tablet, 3-col on desktop */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {CRM_MODULES.map((module) => (
            <div
              key={module.id}
              className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/90 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    {ICON_MAP[module.icon]}
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-slate-100 text-slate-700">
                    {module.badge}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-slate-900 mb-2">
                  {module.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {module.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100">
                <Link
                  href="/features"
                  className="inline-flex items-center text-xs font-bold text-blue-900 hover:text-red-600 transition"
                >
                  <span>Explore Module Specs</span>
                  <ArrowRight className="ml-1 w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
