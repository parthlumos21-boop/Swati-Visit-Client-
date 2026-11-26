"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  Search, 
  Filter, 
  ArrowUpDown, 
  ChevronLeft, 
  ChevronRight, 
  ExternalLink,
  ShieldCheck,
  UserPlus,
  Eye,
  FileText
} from "lucide-react";

interface RecentRecordsTableProps {
  onOpenForm?: () => void;
}

export default function RecentRecordsTable({
  onOpenForm,
}: RecentRecordsTableProps) {
  const [activeTab, setActiveTab] = useState<"accounts" | "deals">("accounts");
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  // Accounts & Visitors Data
  const accountsData = [
    {
      id: "SW-ACC-101",
      passNo: "SWATI-829104",
      name: "Rajesh Varma",
      company: "Shreeja Infrastructure Ltd.",
      category: "Builder / Developer",
      owner: "Keval Patel",
      status: "Verified",
      date: "Today, 10:15 AM",
    },
    {
      id: "SW-ACC-102",
      passNo: "SWATI-619283",
      name: "Mehul Chokshi",
      company: "Apex Electrical Consultants",
      category: "Architect / Interior Designer",
      owner: "Rahul Shah",
      status: "In Campus",
      date: "Today, 09:30 AM",
    },
    {
      id: "SW-ACC-103",
      passNo: "SWATI-902184",
      name: "Vikram Sarabhai",
      company: "Torrent Power Automation",
      category: "Business Partner",
      owner: "Keval Patel",
      status: "Completed",
      date: "Yesterday",
    },
    {
      id: "SW-ACC-104",
      passNo: "SWATI-749120",
      name: "Hardik Trivedi",
      company: "Gujarat Gas Corporation",
      category: "Existing Customer",
      owner: "Priya Mehta",
      status: "Completed",
      date: "24 Nov 2026",
    },
    {
      id: "SW-ACC-105",
      passNo: "SWATI-509182",
      name: "Alok Sengupta",
      company: "L&T Heavy Engineering",
      category: "Potential Customer",
      owner: "Rahul Shah",
      status: "Verified",
      date: "23 Nov 2026",
    },
  ];

  // Deals & Inquiries Data
  const dealsData = [
    {
      dealNo: "DL-2026-881",
      title: "11kV VCB Switchgear Panel Unit",
      customer: "Shreeja Infrastructure Ltd.",
      owner: "Keval Patel",
      value: "₹ 1,850,000",
      stage: "Converted",
      status: "In Production",
      date: "24 Nov 2026",
    },
    {
      dealNo: "DL-2026-882",
      title: "Motor Control Center (MCC) Retrofit",
      customer: "Apex Electrical Consultants",
      owner: "Rahul Shah",
      value: "₹ 920,000",
      stage: "Negotiation",
      status: "Pending Review",
      date: "23 Nov 2026",
    },
    {
      dealNo: "DL-2026-883",
      title: "Compact Substation 500kVA Changodar",
      customer: "Torrent Power Automation",
      owner: "Keval Patel",
      value: "₹ 2,400,000",
      stage: "Converted",
      status: "Approved",
      date: "22 Nov 2026",
    },
    {
      dealNo: "DL-2026-884",
      title: "Automatic Power Factor Controller",
      customer: "Gujarat Gas Corporation",
      owner: "Priya Mehta",
      value: "₹ 450,000",
      stage: "Quotation Sent",
      status: "Awaiting Client",
      date: "21 Nov 2026",
    },
  ];

  // Filter accounts
  const filteredAccounts = accountsData.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.passNo.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      categoryFilter === "all" || item.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
      
      {/* Table Header & Tab Switcher */}
      <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Tab Switcher */}
        <div className="flex items-center space-x-2">
          <div className="bg-slate-100 p-1 rounded-xl flex items-center text-xs font-semibold">
            <button
              type="button"
              onClick={() => setActiveTab("accounts")}
              className={`px-3.5 py-1.5 rounded-lg transition-all ${
                activeTab === "accounts"
                  ? "bg-white text-red-600 font-bold shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Recent Accounts &amp; Visitors ({filteredAccounts.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("deals")}
              className={`px-3.5 py-1.5 rounded-lg transition-all ${
                activeTab === "deals"
                  ? "bg-white text-red-600 font-bold shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Recent Deals &amp; Inquiries ({dealsData.length})
            </button>
          </div>
        </div>

        {/* Search, Filter & Quick Add Action */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter records..."
              className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 w-44 sm:w-56"
            />
          </div>

          {/* Client Registration Button (Swati Red) */}
          <Link
            href="/admin/form"
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-700 active:scale-95 shadow-2xs transition-all"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>+ New Registration</span>
          </Link>
        </div>

      </div>

      {/* Table Content */}
      <div className="overflow-x-auto">
        {activeTab === "accounts" ? (
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-200/80 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4">Pass &amp; Account ID</th>
                <th className="py-3 px-4">Guest / Account Name</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Assigned Owner</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredAccounts.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-900">{item.passNo}</div>
                    <div className="text-[10px] text-slate-400 font-mono">{item.id}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-900">{item.name}</div>
                    <div className="text-[11px] text-slate-500">{item.company}</div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                      {item.category}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-700 font-medium">
                    {item.owner}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        item.status === "In Campus"
                          ? "bg-red-50 text-red-700 border border-red-200"
                          : item.status === "Verified"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-current" />
                      <span>{item.status}</span>
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-500 text-[11px]">
                    {item.date}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Link
                      href="/admin/form"
                      className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Pass</span>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-200/80 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4">Deal Number</th>
                <th className="py-3 px-4">Deal / Equipment Scope</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Value</th>
                <th className="py-3 px-4">Stage</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {dealsData.map((deal) => (
                <tr key={deal.dealNo} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-slate-900">
                    {deal.dealNo}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-900">{deal.title}</div>
                    <div className="text-[10px] text-slate-400">Swati Engineering</div>
                  </td>
                  <td className="py-3 px-4 text-slate-700">
                    {deal.customer}
                  </td>
                  <td className="py-3 px-4 font-bold text-slate-900">
                    {deal.value}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        deal.stage === "Converted"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-red-50 text-red-700 border border-red-200"
                      }`}
                    >
                      {deal.stage}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-500">
                    {deal.status}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => alert(`Reviewing deal ${deal.dealNo}`)}
                      className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
                    >
                      <FileText className="w-3.5 h-3.5 text-slate-500" />
                      <span>Details</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination & Summary */}
      <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <div>
          Showing <span className="font-bold text-slate-800">1</span> to{" "}
          <span className="font-bold text-slate-800">
            {activeTab === "accounts" ? filteredAccounts.length : dealsData.length}
          </span>{" "}
          of verified entries
        </div>
        <div className="flex items-center space-x-2">
          <button
            type="button"
            className="p-1.5 rounded-lg border border-slate-200 text-slate-400 hover:text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            disabled
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="px-2.5 py-1 rounded-lg bg-red-600 text-white font-bold text-xs shadow-2xs">
            1
          </span>
          <button
            type="button"
            className="p-1.5 rounded-lg border border-slate-200 text-slate-400 hover:text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            disabled
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

    </div>
  );
}
