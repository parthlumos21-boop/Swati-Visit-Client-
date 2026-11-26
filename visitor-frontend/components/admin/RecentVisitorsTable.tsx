"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Search, UserPlus, Filter, QrCode, ExternalLink, Printer, CheckCircle2 } from "lucide-react";

interface VisitorEntry {
  id: string;
  passNumber: string;
  name: string;
  mobile: string;
  relationship: string;
  interests: string[];
  checkInTime: string;
  status: "Active" | "Completed";
  rating: number;
}

export default function RecentVisitorsTable() {
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");

  const initialVisitors: VisitorEntry[] = [
    {
      id: "v-1",
      passNumber: "SW-2026-0842",
      name: "Rajesh Patel",
      mobile: "+91 98250 44120",
      relationship: "Potential Customer",
      interests: ["Electrical Panels (HT/LT)", "Industrial Automation"],
      checkInTime: "10:15 AM Today",
      status: "Active",
      rating: 5,
    },
    {
      id: "v-2",
      passNumber: "SW-2026-0841",
      name: "Meera Shah",
      mobile: "+91 94260 11984",
      relationship: "Architect / Interior Designer",
      interests: ["Turnkey Solutions", "Living & Lighting Suites"],
      checkInTime: "09:45 AM Today",
      status: "Active",
      rating: 5,
    },
    {
      id: "v-3",
      passNumber: "SW-2026-0840",
      name: "Anil Trivedi",
      mobile: "+91 98980 55214",
      relationship: "Builder / Developer",
      interests: ["Substation Installation", "Renewable Energy"],
      checkInTime: "09:10 AM Today",
      status: "Active",
      rating: 5,
    },
    {
      id: "v-4",
      passNumber: "SW-2026-0839",
      name: "Vikram Desai",
      mobile: "+91 97240 66321",
      relationship: "Business Partner",
      interests: ["PLC & SCADA", "Solar EPC Projects"],
      checkInTime: "Yesterday 04:30 PM",
      status: "Completed",
      rating: 4,
    },
    {
      id: "v-5",
      passNumber: "SW-2026-0838",
      name: "Hardik Joshi",
      mobile: "+91 98790 22105",
      relationship: "Existing Customer",
      interests: ["MV Panels (11kV, 33kV)", "Drawout Panels"],
      checkInTime: "Yesterday 02:15 PM",
      status: "Completed",
      rating: 5,
    },
  ];

  const categories = ["All", "Potential Customer", "Architect / Interior Designer", "Builder / Developer", "Business Partner"];

  const filteredVisitors = initialVisitors.filter((visitor) => {
    const matchesSearch =
      visitor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      visitor.mobile.includes(searchTerm) ||
      visitor.passNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === "All" || visitor.relationship === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_4px_24px_rgba(0,0,0,0.04)] overflow-hidden select-none">
      
      {/* Table Header & Search Controls */}
      <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
              Recent Visitor Check-ins
            </h2>
            <span className="px-2 py-0.5 rounded-full bg-red-50 text-[#EF4444] text-[10.5px] font-bold">
              {filteredVisitors.length} Entries
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5 font-normal">
            Real-time live pass logs for Swati Switchgears Changodar facility.
          </p>
        </div>

        {/* Action & Search Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative rounded-xl shadow-2xs">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search visitor, phone or pass #"
              className="w-full sm:w-64 pl-9 pr-3.5 py-2 text-xs text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#EF4444] focus:bg-white transition-all"
            />
          </div>

          <Link
            href="/admin/form"
            className="inline-flex items-center justify-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-[#EF4444] hover:bg-[#DC2626] transition-all shadow-xs active:scale-95"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>New Pass</span>
          </Link>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="px-5 sm:px-6 py-2.5 bg-slate-50/70 border-b border-slate-100 flex items-center space-x-2 overflow-x-auto no-scrollbar">
        <Filter className="w-3.5 h-3.5 text-slate-400 flex-shrink-0 mr-1" />
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
              categoryFilter === cat
                ? "bg-slate-900 text-white font-semibold shadow-2xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/60"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Responsive Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/40 text-slate-500 uppercase tracking-wider font-semibold text-[10px]">
              <th className="py-3 px-4 sm:px-6">Pass Number</th>
              <th className="py-3 px-4">Visitor</th>
              <th className="py-3 px-4">Relationship</th>
              <th className="py-3 px-4 hidden md:table-cell">Interests</th>
              <th className="py-3 px-4">Time & Date</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right sm:pr-6">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-normal text-slate-700">
            {filteredVisitors.map((visitor) => (
              <tr key={visitor.id} className="hover:bg-slate-50/80 transition-colors">
                <td className="py-3.5 px-4 sm:px-6 font-mono font-bold text-slate-900 text-xs">
                  {visitor.passNumber}
                </td>

                <td className="py-3.5 px-4">
                  <div className="font-semibold text-slate-900 text-xs">{visitor.name}</div>
                  <div className="text-[11px] text-slate-400">{visitor.mobile}</div>
                </td>

                <td className="py-3.5 px-4">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10.5px] font-medium whitespace-nowrap">
                    {visitor.relationship}
                  </span>
                </td>

                <td className="py-3.5 px-4 hidden md:table-cell">
                  <div className="flex flex-wrap gap-1 max-w-xs">
                    {visitor.interests.map((interest) => (
                      <span key={interest} className="px-1.5 py-0.5 rounded bg-slate-100/70 text-slate-600 text-[10px]">
                        {interest}
                      </span>
                    ))}
                  </div>
                </td>

                <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap text-[11px]">
                  {visitor.checkInTime}
                </td>

                <td className="py-3.5 px-4">
                  <span className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold ${
                    visitor.status === "Active"
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200/80"
                      : "bg-slate-100 text-slate-600"
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${visitor.status === "Active" ? "bg-emerald-500 animate-pulse" : "bg-slate-400"}`} />
                    <span>{visitor.status}</span>
                  </span>
                </td>

                <td className="py-3.5 px-4 text-right sm:pr-6 whitespace-nowrap">
                  <Link
                    href="/admin/form"
                    className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg text-slate-600 hover:text-[#EF4444] hover:bg-red-50 text-xs font-semibold transition-colors"
                  >
                    <QrCode className="w-3.5 h-3.5 text-[#EF4444]" />
                    <span>Pass</span>
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
}
