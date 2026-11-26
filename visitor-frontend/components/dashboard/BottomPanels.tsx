"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  Search, 
  Eye, 
  Building2, 
  ShieldCheck, 
  UserPlus, 
  ChevronRight, 
  Clock,
  Sparkles,
  ExternalLink
} from "lucide-react";

export default function BottomPanels() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Recent Gate Pass Log (Connected to real visitor enquiry schema)
  const recentActivities = [
    {
      id: "SW-ACT-01",
      passNo: "SWATI-829104",
      guestName: "Rajesh Varma",
      company: "Shreeja Infrastructure Ltd.",
      category: "Builder / EPC Developer",
      gate: "Gate 1",
      time: "Today, 10:15 AM",
      status: "In Campus",
    },
    {
      id: "SW-ACT-02",
      passNo: "SWATI-619283",
      guestName: "Mehul Chokshi",
      company: "Apex Electrical Consultants",
      category: "Architect / Interior Designer",
      gate: "Gate 2",
      time: "Today, 09:30 AM",
      status: "In Campus",
    },
    {
      id: "SW-ACT-03",
      passNo: "SWATI-902184",
      guestName: "Vikram Sarabhai",
      company: "Torrent Power Automation",
      category: "Business Partner",
      gate: "Gate 1",
      time: "Yesterday, 04:45 PM",
      status: "Departed",
    },
    {
      id: "SW-ACT-04",
      passNo: "SWATI-749120",
      guestName: "Hardik Trivedi",
      company: "Gujarat Gas Corporation",
      category: "Existing Customer",
      gate: "Gate 1",
      time: "24 Nov, 02:15 PM",
      status: "Departed",
    },
    {
      id: "SW-ACT-05",
      passNo: "SWATI-509182",
      guestName: "Alok Sengupta",
      company: "L&T Heavy Engineering",
      category: "VIP Corporate Guest",
      gate: "Gate 1",
      time: "23 Nov, 11:00 AM",
      status: "Verified",
    },
  ];

  // Top Corporate Visiting Companies
  const topCompanies = [
    { name: "L&T Heavy Engineering", visits: 18, type: "EPC Client", rating: "5.0 ★" },
    { name: "Torrent Power Ltd.", visits: 14, type: "Power Utility", rating: "4.9 ★" },
    { name: "Gujarat Gas Corporation", visits: 11, type: "Industrial Client", rating: "4.8 ★" },
    { name: "Shreeja Infrastructure", visits: 9, type: "Developer", rating: "5.0 ★" },
    { name: "Apex Electrical Consultants", visits: 8, type: "Consultant", rating: "4.9 ★" },
  ];

  const filtered = recentActivities.filter((act) => {
    const matchesSearch =
      act.guestName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      act.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      act.passNo.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || act.status.toLowerCase() === statusFilter.toLowerCase();
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      
      {/* Panel 1: Recent Gate Activities & Passes Table (8 cols on lg) */}
      <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
        
        {/* Table Header & Search */}
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-base font-black text-slate-900 tracking-tight">
                Recent Gate Activities &amp; Passes
              </h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-50 text-[#C62828] border border-red-200">
                Live Feed
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Real-time stream of issued passes, campus check-ins, and departures.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Filter passes..."
                className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-[#C62828] w-36 sm:w-48"
              />
            </div>

            <Link
              href="/admin/form"
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-[#C62828] hover:bg-[#B71C1C] transition-all"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>+ Issue Pass</span>
            </Link>
          </div>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-200/80 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4">Pass Number</th>
                <th className="py-3 px-4">Guest &amp; Company</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Gate &amp; Time</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Pass Badge</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-900">{item.passNo}</div>
                    <div className="text-[10px] text-slate-400 font-mono">{item.id}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-900">{item.guestName}</div>
                    <div className="text-[11px] text-slate-500">{item.company}</div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-700">
                      {item.category}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-500 text-[11px]">
                    <div className="font-semibold text-slate-700">{item.gate}</div>
                    <div>{item.time}</div>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        item.status === "In Campus"
                          ? "bg-red-50 text-[#C62828] border border-red-200"
                          : item.status === "Verified"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-current" />
                      <span>{item.status}</span>
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Link
                      href="/admin/form"
                      className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-[#C62828] bg-red-50 hover:bg-red-100 transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View</span>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="p-3.5 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between text-xs text-slate-500">
          <span>Showing {filtered.length} active records</span>
          <Link
            href="/admin/form"
            className="font-bold text-[#C62828] hover:underline"
          >
            View All Gate Logs →
          </Link>
        </div>

      </div>

      {/* Panel 2: Top Visiting Companies & Corporate Partners (4 cols on lg) */}
      <div className="lg:col-span-4 bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/90 shadow-2xs">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
          <div className="flex items-center space-x-2">
            <Building2 className="w-4 h-4 text-[#C62828]" />
            <h3 className="text-base font-black text-slate-900 tracking-tight">
              Top Corporate Visitors
            </h3>
          </div>
          <span className="text-[10px] font-bold text-slate-400">Total Visits</span>
        </div>

        {/* List of Frequent Industrial Clients */}
        <div className="mt-3 divide-y divide-slate-100">
          {topCompanies.map((company, index) => (
            <div key={company.name} className="py-3 flex items-center justify-between group">
              <div className="flex items-center space-x-3 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center flex-shrink-0 group-hover:bg-red-50 group-hover:text-[#C62828] transition-colors">
                  {index + 1}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-800 truncate">
                    {company.name}
                  </div>
                  <div className="text-[10px] text-slate-400 flex items-center space-x-1.5">
                    <span>{company.type}</span>
                    <span>•</span>
                    <span className="text-emerald-600 font-bold">{company.rating}</span>
                  </div>
                </div>
              </div>
              <div className="text-right flex-shrink-0 pl-2">
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-black bg-red-50 text-[#C62828]">
                  {company.visits} visits
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Plant Note */}
        <div className="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-200/60 text-xs text-slate-600">
          <div className="flex items-center space-x-1.5 font-bold text-slate-800">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Industrial Compliance</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
            All visiting EPC contractors and consultants are logged with safety briefing confirmation.
          </p>
        </div>

      </div>

    </div>
  );
}
