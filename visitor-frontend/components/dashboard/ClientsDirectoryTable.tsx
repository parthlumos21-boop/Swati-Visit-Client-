"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { 
  Users, 
  Search, 
  RotateCw, 
  Plus, 
  Star, 
  AlertCircle, 
  Loader2,
  Calendar,
  ChevronLeft,
  ChevronRight,
  X,
  Eye,
  Trash2,
  Check,
  Building2,
  User,
  CheckSquare
} from "lucide-react";
import ClientViewModal from "./ClientViewModal";

export interface ClientRecord {
  id: string;
  client_name: string;
  mobile: string;
  email: string | null;
  event_date?: string;
  date_added?: string;
  relationship: string;
  interests: string | null;
  added_by: string;
  visit_rating?: number;
  staff_rating?: number;
  comments?: string | null;
  pass_number?: string;
  status?: string;
  created_at?: string;
}

const ITEMS_PER_PAGE = 10;

export default function ClientsDirectoryTable() {
  const searchParams = useSearchParams();
  const currentTab = searchParams.get("tab") || "";
  const isGuestsView = currentTab === "guests";

  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  // Checkbox Selection state for Bulk Delete
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);

  // Modals state
  const [viewClient, setViewClient] = useState<ClientRecord | null>(null);
  const [deleteClientTarget, setDeleteClientTarget] = useState<ClientRecord | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const fetchClients = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/clients", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to load clients data");
      }
      setClients(data.clients || []);
    } catch (err: any) {
      setError(err.message || "Failed to connect to database");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

  // Reset to page 1 whenever filters change
  useEffect(() => {
    setCurrentPage(1);
    setSelectedIds([]); // Clear selection on filter change
  }, [searchTerm, selectedDate]);

  // Combined Filtering: Search (Name, Mobile, Interest, Added By) + Date
  const filteredClients = clients.filter((c) => {
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      c.client_name.toLowerCase().includes(term) ||
      c.mobile.toLowerCase().includes(term) ||
      (c.email && c.email.toLowerCase().includes(term)) ||
      (c.interests && c.interests.toLowerCase().includes(term)) ||
      (c.added_by && c.added_by.toLowerCase().includes(term)) ||
      c.relationship.toLowerCase().includes(term);

    let matchesDate = true;
    if (selectedDate) {
      const rawDate = c.date_added || c.event_date || "";
      const clientDateStr = rawDate.split("T")[0];
      matchesDate = clientDateStr === selectedDate;
    }

    return matchesSearch && matchesDate;
  });

  // Dynamic Pagination calculations
  const totalPages = Math.ceil(filteredClients.length / ITEMS_PER_PAGE) || 1;
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedClients = filteredClients.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  // Checkbox Selection logic
  const isAllCurrentPageSelected =
    paginatedClients.length > 0 &&
    paginatedClients.every((c) => selectedIds.includes(c.id));

  const toggleSelectAllCurrentPage = () => {
    if (isAllCurrentPageSelected) {
      const currentIds = paginatedClients.map((c) => c.id);
      setSelectedIds((prev) => prev.filter((id) => !currentIds.includes(id)));
    } else {
      const currentIds = paginatedClients.map((c) => c.id);
      setSelectedIds((prev) => Array.from(new Set([...prev, ...currentIds])));
    }
  };

  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Handle Delete Single Record
  const handleDeleteConfirm = async () => {
    if (!deleteClientTarget) return;
    setActionLoading(true);
    try {
      const res = await fetch(`/api/clients?id=${deleteClientTarget.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to delete record");
      }
      const deletedName = deleteClientTarget.client_name;
      setDeleteClientTarget(null);
      setSelectedIds((prev) => prev.filter((id) => id !== deleteClientTarget.id));
      showToast(`Record "${deletedName}" deleted successfully`);
      await fetchClients();
    } catch (err: any) {
      alert("Error deleting record: " + err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // Handle Bulk Delete Selected Records
  const handleBulkDeleteConfirm = async () => {
    if (selectedIds.length === 0) return;
    setActionLoading(true);
    try {
      const res = await fetch(`/api/clients?ids=${selectedIds.join(",")}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to delete selected records");
      }
      const count = selectedIds.length;
      setSelectedIds([]);
      setBulkDeleteOpen(false);
      showToast(`${count} ${count === 1 ? "record" : "records"} deleted successfully`);
      await fetchClients();
    } catch (err: any) {
      alert("Error deleting selected records: " + err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // Helper clean date formatter for display (returns DD-MM-YYYY)
  const formatDateDisplay = (dateStr?: string) => {
    if (!dateStr) return "—";
    const isoDate = dateStr.split("T")[0];
    const parts = isoDate.split("-");
    if (parts.length === 3) {
      return `${parts[2]}-${parts[1]}-${parts[0]}`;
    }
    return isoDate;
  };

  return (
    <div className="space-y-6 font-normal w-full">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 flex items-center space-x-2 bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-lg text-xs font-normal border border-slate-700 animate-in fade-in slide-in-from-top-3">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Header: Clean Title with Dynamic Pill Badge (Refresh and New Client buttons removed as requested) */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200/80">
        <div className="flex items-center space-x-3">
          <h1 className="text-xl sm:text-2xl font-normal text-slate-900 tracking-tight">
            {isGuestsView ? "Guest Record" : "Client Record"}
          </h1>

          {/* Dynamic Capsule Pill Badge matching your reference image */}
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-normal bg-slate-50 border border-slate-200/90 shadow-2xs">
            <span className="text-slate-900 font-medium mr-1">
              {filteredClients.length}
            </span>
            <span className="text-slate-500">
              {filteredClients.length === 1 ? "record" : "records"}
            </span>
          </span>
        </div>
      </div>

      {/* Bulk Delete Action Bar (Appears when 1 or more checkboxes are selected) */}
      {selectedIds.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-3 flex flex-col sm:flex-row items-center justify-between gap-2.5 text-xs text-slate-800 animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-[#DC2626] animate-pulse" />
            <span>
              <strong className="font-medium text-slate-900">{selectedIds.length}</strong> {selectedIds.length === 1 ? "record" : "records"} selected for deletion
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="px-3 py-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-red-100/70 border border-red-200/60 transition-colors"
            >
              Deselect All
            </button>
            <button
              type="button"
              onClick={() => setBulkDeleteOpen(true)}
              className="px-3.5 py-1.5 rounded-lg text-white bg-[#DC2626] hover:bg-[#B91C1C] flex items-center space-x-1.5 transition-colors shadow-2xs"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Selected ({selectedIds.length})</span>
            </button>
          </div>
        </div>
      )}

      {/* Single-Row Clean Filter Bar: Search + Fixed Date Picker (Icon alignment fixed) */}
      <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        {/* Search Input */}
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={`Search ${isGuestsView ? "guest" : "client"} name, mobile, interest, added by...`}
            className="w-full pl-9 pr-4 py-2 text-xs font-normal bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#DC2626] focus:border-[#DC2626] transition-all placeholder:text-slate-400"
          />
        </div>

        {/* Date Filter: Properly styled with Calendar Icon and valid padding */}
        <div className="relative flex items-center flex-shrink-0">
          <Calendar className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            onClick={(e) => {
              try {
                (e.currentTarget as any).showPicker?.();
              } catch {}
            }}
            title="Filter by registration date"
            className="text-xs font-normal bg-slate-50 hover:bg-slate-100/70 cursor-pointer border border-slate-200 rounded-xl pl-9 pr-8 py-2 text-slate-700 focus:outline-none focus:ring-1 focus:ring-[#DC2626] focus:border-[#DC2626] transition-all"
          />
          {selectedDate && (
            <button
              type="button"
              onClick={() => setSelectedDate("")}
              title="Clear date filter"
              className="absolute right-2.5 p-0.5 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-200 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Main Content Area: Table / Loading / Empty */}
      {loading && clients.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 border border-slate-200/80 text-center flex flex-col items-center justify-center space-y-3">
          <Loader2 className="w-6 h-6 animate-spin text-[#DC2626]" />
          <p className="text-xs font-normal text-slate-500">Loading records from PostgreSQL database...</p>
        </div>
      ) : error ? (
        <div className="bg-white rounded-2xl p-8 border border-red-200 text-center flex flex-col items-center justify-center space-y-3">
          <AlertCircle className="w-6 h-6 text-red-500" />
          <p className="text-xs font-normal text-red-600">{error}</p>
          <button
            onClick={fetchClients}
            className="px-3.5 py-1.5 bg-slate-100 text-slate-700 rounded-lg text-xs font-normal hover:bg-slate-200"
          >
            Retry Connection
          </button>
        </div>
      ) : filteredClients.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 border border-slate-200/80 text-center space-y-3">
          <Users className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="text-sm font-normal text-slate-700">No records match your filter</p>
          <p className="text-xs font-normal text-slate-400">
            {searchTerm || selectedDate
              ? "Try adjusting your search or date filter."
              : "No records registered yet in the database."}
          </p>
          {(searchTerm || selectedDate) && (
            <button
              onClick={() => {
                setSearchTerm("");
                setSelectedDate("");
              }}
              className="px-3 py-1.5 text-xs text-[#DC2626] hover:bg-red-50 rounded-lg transition-colors font-normal"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-2xs flex flex-col justify-between">
          {/* Desktop Table View - Checkbox + STRICT 8 COLUMNS ORDER */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-normal text-slate-400 uppercase tracking-wider">
                  {/* Master Checkbox for Batch Delete */}
                  <th className="py-3 px-3 w-10 text-center">
                    <input
                      type="checkbox"
                      checked={isAllCurrentPageSelected}
                      onChange={toggleSelectAllCurrentPage}
                      title="Select all on this page"
                      className="w-4 h-4 rounded text-[#DC2626] focus:ring-[#DC2626] border-slate-300 cursor-pointer accent-[#DC2626]"
                    />
                  </th>
                  {/* 1. Name */}
                  <th className="py-3 px-4">{isGuestsView ? "Guest Name" : "Client Name"}</th>
                  {/* 2. Contact */}
                  <th className="py-3 px-4">Contact</th>
                  {/* 3. Relationship */}
                  <th className="py-3 px-4">Relationship</th>
                  {/* 4. Interest */}
                  <th className="py-3 px-4">Interest</th>
                  {/* 5. Rating */}
                  <th className="py-3 px-4">Rating</th>
                  {/* 6. Added By */}
                  <th className="py-3 px-4">Added By</th>
                  {/* 7. Visit Date (with Icon) */}
                  <th className="py-3 px-4">Visit Date</th>
                  {/* 8. Actions (STRICTLY LAST ON THE FAR RIGHT) */}
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs font-normal">
                {paginatedClients.map((client) => {
                  const initial = client.client_name ? client.client_name.charAt(0).toUpperCase() : "C";
                  const isSelected = selectedIds.includes(client.id);

                  return (
                    <tr
                      key={client.id}
                      className={`hover:bg-slate-50/60 transition-colors ${
                        isSelected ? "bg-red-50/30" : ""
                      }`}
                    >
                      {/* Row Checkbox for Delete */}
                      <td className="py-3.5 px-3 w-10 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectOne(client.id)}
                          title="Select row"
                          className="w-4 h-4 rounded text-[#DC2626] focus:ring-[#DC2626] border-slate-300 cursor-pointer accent-[#DC2626]"
                        />
                      </td>

                      {/* 1. Client/Guest Name with Circle Avatar */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 rounded-full bg-[#DC2626] text-white flex items-center justify-center text-xs font-normal flex-shrink-0 shadow-2xs">
                            {initial}
                          </div>
                          <div className="min-w-0 max-w-[180px]">
                            <div className="text-slate-900 font-normal truncate">
                              {client.client_name}
                            </div>
                            {client.email && (
                              <div className="text-[11px] text-slate-400 truncate">
                                {client.email}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* 2. Contact */}
                      <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap font-mono text-[11px]">
                        {client.mobile}
                      </td>

                      {/* 3. Relationship */}
                      <td className="py-3.5 px-4">
                        <span className="inline-block px-2.5 py-1 rounded-full text-[11px] font-normal bg-slate-50 border border-slate-200 text-slate-700 whitespace-nowrap">
                          {client.relationship}
                        </span>
                      </td>

                      {/* 4. Interest (Replaces Pass No.) */}
                      <td className="py-3.5 px-4 max-w-[200px]">
                        <span className="text-slate-700 font-normal line-clamp-1" title={client.interests || "—"}>
                          {client.interests || "General Inspection"}
                        </span>
                      </td>

                      {/* 5. Rating (Golden Star with Score) */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="inline-flex items-center gap-1 text-amber-600 font-normal text-xs bg-amber-50/80 px-2 py-0.5 rounded-md border border-amber-200/60">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                          <span className="text-slate-800 font-medium">
                            {client.visit_rating ? `${client.visit_rating}.0` : "5.0"}
                          </span>
                        </div>
                      </td>

                      {/* 6. Added By */}
                      <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[11px] bg-slate-100 text-slate-700 border border-slate-200 font-normal">
                          <User className="w-3 h-3 text-slate-400" />
                          <span>{client.added_by || "Staff"}</span>
                        </span>
                      </td>

                      {/* 7. Date Added (with Calendar Icon & clean format) */}
                      <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-700 bg-slate-50 px-2 py-0.5 rounded-md border border-slate-200/70">
                          <Calendar className="w-3 h-3 text-slate-400" />
                          <span>{formatDateDisplay(client.date_added || client.event_date)}</span>
                        </div>
                      </td>

                      {/* 9. Actions (STRICTLY LAST ON FAR RIGHT) */}
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end space-x-1.5">
                          {/* 1. View Icon */}
                          <button
                            type="button"
                            onClick={() => setViewClient(client)}
                            title="View Details"
                            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          {/* 2. Delete Icon */}
                          <button
                            type="button"
                            onClick={() => setDeleteClientTarget(client)}
                            title="Delete"
                            className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 border border-slate-200 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Tablet & Mobile Card List View (With Card Checkboxes) */}
          <div className="lg:hidden divide-y divide-slate-100 p-3 space-y-3">
            {paginatedClients.map((client) => {
              const initial = client.client_name ? client.client_name.charAt(0).toUpperCase() : "C";
              const isSelected = selectedIds.includes(client.id);

              return (
                <div
                  key={client.id}
                  className={`pt-3 first:pt-0 space-y-3 rounded-xl p-2 transition-colors ${
                    isSelected ? "bg-red-50/40 border border-red-200" : ""
                  }`}
                >
                  {/* Row 1: Checkbox, Avatar, Name, and 3 Actions */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center space-x-2.5 min-w-0">
                      {/* Mobile Checkbox */}
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelectOne(client.id)}
                        className="w-4 h-4 rounded text-[#DC2626] focus:ring-[#DC2626] border-slate-300 cursor-pointer accent-[#DC2626] flex-shrink-0"
                      />

                      <div className="w-8 h-8 rounded-full bg-[#DC2626] text-white flex items-center justify-center text-xs font-normal flex-shrink-0">
                        {initial}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-normal text-slate-900 truncate">
                          {client.client_name}
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono truncate">
                          {client.mobile}
                        </div>
                      </div>
                    </div>

                    {/* Actions Group on mobile */}
                    <div className="flex items-center space-x-1 flex-shrink-0">
                      <button
                        type="button"
                        onClick={() => setViewClient(client)}
                        title="View"
                        className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 border border-slate-200"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteClientTarget(client)}
                        title="Delete"
                        className="p-1.5 rounded-lg text-slate-600 hover:bg-red-50 hover:text-red-600 border border-slate-200"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Row 2: Details grid */}
                  <div className="grid grid-cols-2 gap-2 text-[11px] bg-slate-50/60 p-2.5 rounded-xl border border-slate-100">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Relationship</span>
                      <span className="text-slate-700">{client.relationship}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Visit Date</span>
                      <div className="inline-flex items-center gap-1 font-mono text-slate-700">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        <span>{formatDateDisplay(client.date_added || client.event_date)}</span>
                      </div>
                    </div>
                    <div className="col-span-2">
                      <span className="text-slate-400 block text-[10px]">Added By</span>
                      <span className="text-slate-700">{client.added_by || "Admin"}</span>
                    </div>
                    {client.interests && (
                      <div className="col-span-2">
                        <span className="text-slate-400 block text-[10px]">Interest</span>
                        <span className="text-slate-700 line-clamp-1">{client.interests}</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Clean Pagination Bar (10 Records Per Page) */}
          <div className="px-4 py-3.5 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-normal text-slate-500 bg-slate-50/50">
            <div>
              Showing <span className="text-slate-800">{startIndex + 1}</span> to{" "}
              <span className="text-slate-800">
                {Math.min(startIndex + ITEMS_PER_PAGE, filteredClients.length)}
              </span>{" "}
              of <span className="text-slate-800">{filteredClients.length}</span> records
            </div>

            <div className="flex items-center space-x-1.5">
              {/* Previous Button */}
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                disabled={currentPage === 1}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-white hover:text-slate-900 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center space-x-1"
                aria-label="Previous page"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Previous</span>
              </button>

              {/* Numbered Page Buttons */}
              <div className="flex items-center space-x-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    className={`w-7 h-7 rounded-lg text-xs font-normal transition-all ${
                      currentPage === page
                        ? "bg-[#DC2626] text-white shadow-2xs font-normal"
                        : "text-slate-600 hover:bg-slate-200/70 border border-transparent"
                    }`}
                  >
                    {page}
                  </button>
                ))}
              </div>

              {/* Next Button */}
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-white hover:text-slate-900 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center space-x-1"
                aria-label="Next page"
              >
                <span className="hidden sm:inline">Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 1. VIEW MODAL ([👁]) - Inline Hover Pencil Edit & Combined Ratings */}
      {/* ========================================================================= */}
      {viewClient && (
        <ClientViewModal
          client={viewClient}
          isGuestsView={isGuestsView}
          formatDateDisplay={formatDateDisplay}
          onClose={() => setViewClient(null)}
          onUpdated={(updated) => {
            setViewClient(updated);
            setClients((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
          }}
          showToast={showToast}
        />
      )}

      {/* ========================================================================= */}
      {/* 2. DELETE SINGLE RECORD CONFIRMATION DIALOG ([🗑️]) */}
      {/* ========================================================================= */}
      {deleteClientTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-sm w-full border border-slate-200 shadow-xl overflow-hidden font-normal text-slate-900 p-5 space-y-4 animate-in zoom-in-95">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-full bg-red-50 text-red-600 flex items-center justify-center flex-shrink-0 border border-red-100">
                <Trash2 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-normal text-slate-900">Delete Record</h3>
                <p className="text-[11px] text-slate-400">This action cannot be undone.</p>
              </div>
            </div>

            <p className="text-xs text-slate-600">
              Are you sure you want to delete <span className="font-normal text-slate-900 underline">{deleteClientTarget.client_name}</span> from the database?
            </p>

            <div className="flex items-center justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteClientTarget(null)}
                className="px-3 py-1.5 rounded-xl text-xs font-normal text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                disabled={actionLoading}
                className="px-3.5 py-1.5 rounded-xl text-xs font-normal text-white bg-red-600 hover:bg-red-700 transition-colors flex items-center space-x-1.5 disabled:opacity-50"
              >
                {actionLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. BULK DELETE CONFIRMATION DIALOG (Multiple Checkbox Delete) */}
      {/* ========================================================================= */}
      {bulkDeleteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-sm w-full border border-slate-200 shadow-xl overflow-hidden font-normal text-slate-900 p-5 space-y-4 animate-in zoom-in-95">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-full bg-red-50 text-red-600 flex items-center justify-center flex-shrink-0 border border-red-100">
                <Trash2 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-normal text-slate-900">Delete Multiple Records</h3>
                <p className="text-[11px] text-slate-400">Permanent database deletion</p>
              </div>
            </div>

            <p className="text-xs text-slate-600">
              Are you sure you want to delete <strong className="font-medium text-slate-900 text-red-600">{selectedIds.length}</strong> selected records from PostgreSQL?
            </p>

            <div className="flex items-center justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setBulkDeleteOpen(false)}
                className="px-3 py-1.5 rounded-xl text-xs font-normal text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleBulkDeleteConfirm}
                disabled={actionLoading}
                className="px-3.5 py-1.5 rounded-xl text-xs font-normal text-white bg-red-600 hover:bg-red-700 transition-colors flex items-center space-x-1.5 disabled:opacity-50"
              >
                {actionLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Delete Selected ({selectedIds.length})</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
