"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { ACCOUNT_STATUS_OPTIONS } from "@/lib/constants";

interface AccountContactRow {
  id: string;
  email?: string;
  contact_name?: string;
}

interface SearchAccountRow {
  id: string;
  account_no: string;
  status: string;
  added_by?: string;
  account_name: string;
  account_date: string | null;
  project_name: string;
  account_owner: string;
  account_category?: string;
  vertical_name?: string;
  industry_type?: string;
  deal_type: string;
  customer_type: string;
  consultant_ar_name: string;
  po_value: string | number | null;
  currency?: string;
  quotation_number?: string;
  quotation_owner_name?: string;
  deal_owner?: string;
  reason_for_lost?: string;
  contacts?: AccountContactRow[];
}

function formatDateDisplay(value: string | null | undefined): string {
  if (!value) return "—";
  const parts = String(value).split("-");
  if (parts.length !== 3) return value;
  return `${parts[2]}-${parts[1]}-${parts[0]}`;
}

function formatPoValue(value: string | number | null | undefined, currency?: string): string {
  if (value === null || value === undefined || value === "") return "—";
  const num = Number(value);
  if (!Number.isFinite(num)) return String(value);
  const formatted = num.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return currency ? `${currency} ${formatted}` : formatted;
}

function getPrimaryEmail(row: SearchAccountRow): string {
  if (!Array.isArray(row.contacts) || row.contacts.length === 0) return "";
  const withEmail = row.contacts.find((c) => Boolean(c.email && c.email.trim()));
  return withEmail?.email?.trim() || "";
}

interface SearchAccountWorkspaceProps {
  mode?: "all" | "mine";
}

export default function SearchAccountWorkspace({
  mode = "all",
}: SearchAccountWorkspaceProps) {
  const router = useRouter();
  const fromView = mode === "mine" ? "my-account" : "search-account";
  const [accounts, setAccounts] = useState<SearchAccountRow[]>([]);
  const [currentUserName, setCurrentUserName] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [pageSize, setPageSize] = useState<number>(25);
  const [currentPage, setCurrentPage] = useState<number>(1);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("swati_auth_user");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed?.name) setCurrentUserName(String(parsed.name).trim());
      }
    } catch {
      // ignore
    }
  }, []);

  const fetchAccounts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/accounts", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || "Failed to load accounts.");
        return;
      }
      setAccounts(Array.isArray(data.accounts) ? data.accounts : []);
    } catch (err) {
      console.error("Failed to fetch accounts:", err);
      setError("Network error while loading accounts.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAccounts();
  }, [fetchAccounts]);

  const filteredAccounts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const userLower = currentUserName.toLowerCase();
    return accounts.filter((row) => {
      if (mode === "mine" && userLower) {
        const matchesUser =
          (row.account_owner || "").trim().toLowerCase() === userLower ||
          (row.deal_owner || "").trim().toLowerCase() === userLower ||
          (row.added_by || "").trim().toLowerCase() === userLower;
        if (!matchesUser) return false;
      }
      if (statusFilter !== "All" && (row.status || "") !== statusFilter) {
        return false;
      }
      if (!q) return true;
      const email = getPrimaryEmail(row);
      const category = row.account_category || row.vertical_name || row.industry_type || "";
      const quotationOwner = row.quotation_owner_name || row.deal_owner || "";
      const haystack = [
        row.account_no,
        row.account_name,
        row.account_date,
        row.project_name,
        row.account_owner,
        category,
        row.deal_type,
        row.status,
        email,
        row.customer_type,
        row.consultant_ar_name,
        row.quotation_number,
        quotationOwner,
        row.reason_for_lost,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [accounts, currentUserName, mode, searchQuery, statusFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, pageSize]);

  const totalPages = Math.max(1, Math.ceil(filteredAccounts.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedAccounts = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredAccounts.slice(start, start + pageSize);
  }, [filteredAccounts, safePage, pageSize]);

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 flex flex-col w-full min-w-0 overflow-hidden font-normal">
      {/* Header */}
      <div className="px-4 sm:px-5 py-4 border-b border-slate-200/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-base sm:text-lg font-medium text-slate-900 tracking-tight">
            {mode === "mine" ? "My Account" : "Search Account"}
          </h1>
          <span className="text-xs font-medium text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded-md">
            {filteredAccounts.length} {filteredAccounts.length === 1 ? "record" : "records"}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={fetchAccounts}
            disabled={loading}
            className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs text-slate-700 transition-colors disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
          <Link
            href="/admin/dashboard?tab=crm&view=add-account"
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-lg bg-[#C8102E] hover:bg-[#A60D25] text-white text-xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Account</span>
          </Link>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="px-4 sm:px-5 py-3 border-b border-slate-100 bg-slate-50/60 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="relative flex-1 max-w-xl">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Account No., Account Name, Project, Owner, Email, Quotation No..."
            className="w-full min-h-[38px] pl-9 pr-8 py-1.5 rounded-lg border border-slate-200 bg-white text-base sm:text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#C8102E]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by account status"
            className="min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-700 focus:outline-none focus:border-[#C8102E]"
          >
            <option value="All">All Statuses</option>
            {ACCOUNT_STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
            <option value="Submitted">Submitted</option>
            <option value="Draft">Draft</option>
          </select>

          <select
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
            aria-label="Rows per page"
            className="min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-700 focus:outline-none focus:border-[#C8102E]"
          >
            <option value={25}>25 / page</option>
            <option value={50}>50 / page</option>
            <option value={100}>100 / page</option>
          </select>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="m-4 flex items-center space-x-2 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-[#C8102E]">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Loading / Empty / Data */}
      {loading ? (
        <div className="py-16 flex items-center justify-center space-x-2 text-xs text-slate-500">
          <Loader2 className="w-4 h-4 animate-spin text-[#C8102E]" />
          <span>Loading accounts...</span>
        </div>
      ) : paginatedAccounts.length === 0 ? (
        <div className="py-16 px-4 text-center space-y-2">
          <p className="text-sm font-medium text-slate-700">No matching accounts found</p>
          <p className="text-xs text-slate-500">
            {searchQuery || statusFilter !== "All"
              ? "Try clearing your search or changing the status filter."
              : "Create your first account using the Add Account button."}
          </p>
        </div>
      ) : (
        <>
          {/* Desktop & Tablet 15-Column Table */}
          <div
            className="hidden md:block w-full max-h-[calc(100vh-260px)] overflow-auto overscroll-contain"
            style={{ scrollbarWidth: "thin" }}
          >
            <table className="w-full text-left border-collapse min-w-[1050px]">
              <thead className="sticky top-0 z-10 bg-slate-50 shadow-[0_1px_0_0_rgba(226,232,240,1)]">
                <tr className="text-[10.5px] font-medium text-slate-600 uppercase tracking-wide leading-tight">
                  <th className="py-2.5 px-2 whitespace-nowrap">Account No.</th>
                  <th className="py-2.5 px-2">Account Name</th>
                  <th className="py-2.5 px-2 whitespace-nowrap">Account Date</th>
                  <th className="py-2.5 px-2">Project Name</th>
                  <th className="py-2.5 px-2">Account Owner</th>
                  <th className="py-2.5 px-2">Account Category</th>
                  <th className="py-2.5 px-2">Deal Type</th>
                  <th className="py-2.5 px-2">Account Status</th>
                  <th className="py-2.5 px-2">Email</th>
                  <th className="py-2.5 px-2">Customer Type</th>
                  <th className="py-2.5 px-2">Consultant Name</th>
                  <th className="py-2.5 px-2 text-right whitespace-nowrap">PO Value</th>
                  <th className="py-2.5 px-2">Quotations Number</th>
                  <th className="py-2.5 px-2">Quotation Owner Name</th>
                  <th className="py-2.5 px-2">Reason For Lost</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                {paginatedAccounts.map((row) => {
                  const category =
                    row.account_category || row.vertical_name || row.industry_type || "—";
                  const email = getPrimaryEmail(row) || "—";
                  const quotationOwner = row.quotation_owner_name || row.deal_owner || "—";
                  const detailHref = `/admin/dashboard?tab=crm&view=account-detail&id=${row.id}&from=${fromView}`;
                  const editHref = `/admin/dashboard?tab=crm&view=add-account&id=${row.id}&from=${fromView}`;
                  return (
                    <tr
                      key={row.id}
                      onDoubleClick={() => router.push(detailHref)}
                      className="group hover:bg-slate-50/80 transition-colors cursor-pointer"
                    >
                      <td className="py-2 px-2 whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            href={detailHref}
                            onClick={(e) => e.stopPropagation()}
                            className="text-xs font-medium text-[#C8102E] hover:underline cursor-pointer"
                            title="View Account Details"
                          >
                            {row.account_no || "—"}
                          </Link>
                          {mode === "mine" && (
                            <Link
                              href={editHref}
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center justify-center w-6 h-6 rounded-md text-slate-400 hover:text-[#C8102E] hover:bg-red-50 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all cursor-pointer"
                              title="Edit Account"
                              aria-label={`Edit ${row.account_no || row.account_name}`}
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </Link>
                          )}
                        </div>
                      </td>
                      <td
                        className="py-2 px-2 max-w-[140px] truncate font-medium text-slate-900"
                        title={row.account_name || undefined}
                      >
                        {row.account_name || "—"}
                      </td>
                      <td className="py-2 px-2 whitespace-nowrap">
                        {formatDateDisplay(row.account_date)}
                      </td>
                      <td
                        className="py-2 px-2 max-w-[140px] truncate"
                        title={row.project_name || undefined}
                      >
                        {row.project_name || "—"}
                      </td>
                      <td
                        className="py-2 px-2 max-w-[120px] truncate"
                        title={row.account_owner || undefined}
                      >
                        {row.account_owner || "—"}
                      </td>
                      <td
                        className="py-2 px-2 max-w-[120px] truncate"
                        title={category !== "—" ? category : undefined}
                      >
                        {category}
                      </td>
                      <td
                        className="py-2 px-2 max-w-[110px] truncate"
                        title={row.deal_type || undefined}
                      >
                        {row.deal_type || "—"}
                      </td>
                      <td className="py-2 px-2 whitespace-nowrap font-medium text-slate-800">
                        {row.status || "—"}
                      </td>
                      <td
                        className="py-2 px-2 max-w-[140px] truncate"
                        title={email !== "—" ? email : undefined}
                      >
                        {email}
                      </td>
                      <td
                        className="py-2 px-2 max-w-[110px] truncate"
                        title={row.customer_type || undefined}
                      >
                        {row.customer_type || "—"}
                      </td>
                      <td
                        className="py-2 px-2 max-w-[120px] truncate"
                        title={row.consultant_ar_name || undefined}
                      >
                        {row.consultant_ar_name || "—"}
                      </td>
                      <td className="py-2 px-2 whitespace-nowrap text-right font-medium text-slate-900">
                        {formatPoValue(row.po_value, row.currency)}
                      </td>
                      <td
                        className="py-2 px-2 max-w-[110px] truncate"
                        title={row.quotation_number || undefined}
                      >
                        {row.quotation_number || "—"}
                      </td>
                      <td
                        className="py-2 px-2 max-w-[120px] truncate"
                        title={quotationOwner !== "—" ? quotationOwner : undefined}
                      >
                        {quotationOwner}
                      </td>
                      <td
                        className="py-2 px-2 max-w-[140px] truncate"
                        title={row.reason_for_lost || undefined}
                      >
                        {row.reason_for_lost || "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Responsive Card View */}
          <div className="md:hidden divide-y divide-slate-100">
            {paginatedAccounts.map((row) => {
              const category =
                row.account_category || row.vertical_name || row.industry_type || "—";
              const email = getPrimaryEmail(row) || "—";
              const quotationOwner = row.quotation_owner_name || row.deal_owner || "—";
              const detailHref = `/admin/dashboard?tab=crm&view=account-detail&id=${row.id}&from=${fromView}`;
              const editHref = `/admin/dashboard?tab=crm&view=add-account&id=${row.id}&from=${fromView}`;
              return (
                <div
                  key={row.id}
                  onDoubleClick={() => router.push(detailHref)}
                  className="p-4 space-y-2.5 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 space-y-1">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={detailHref}
                          className="text-xs font-medium text-[#C8102E] hover:underline"
                        >
                          {row.account_no}
                        </Link>
                        {mode === "mine" && (
                          <Link
                            href={editHref}
                            className="inline-flex items-center justify-center w-6 h-6 rounded-md text-slate-500 hover:text-[#C8102E] hover:bg-red-50"
                            title="Edit Account"
                            aria-label={`Edit ${row.account_no}`}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </Link>
                        )}
                      </div>
                      <div className="text-sm font-medium text-slate-900 truncate">
                        {row.account_name || "—"}
                      </div>
                    </div>
                    <span className="text-[11px] font-medium text-slate-700 flex-shrink-0">
                      {row.status || "—"}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px] text-slate-600">
                    <div>
                      <span className="text-slate-400">Account Date:</span>{" "}
                      {formatDateDisplay(row.account_date)}
                    </div>
                    <div>
                      <span className="text-slate-400">Owner:</span>{" "}
                      {row.account_owner || "—"}
                    </div>
                    <div>
                      <span className="text-slate-400">Project:</span>{" "}
                      {row.project_name || "—"}
                    </div>
                    <div>
                      <span className="text-slate-400">Category:</span> {category}
                    </div>
                    <div>
                      <span className="text-slate-400">Deal Type:</span>{" "}
                      {row.deal_type || "—"}
                    </div>
                    <div>
                      <span className="text-slate-400">Customer Type:</span>{" "}
                      {row.customer_type || "—"}
                    </div>
                    <div>
                      <span className="text-slate-400">PO Value:</span>{" "}
                      {formatPoValue(row.po_value, row.currency)}
                    </div>
                    <div>
                      <span className="text-slate-400">Consultant:</span>{" "}
                      {row.consultant_ar_name || "—"}
                    </div>
                    <div>
                      <span className="text-slate-400">Quotation No:</span>{" "}
                      {row.quotation_number || "—"}
                    </div>
                    <div>
                      <span className="text-slate-400">Quotation Owner:</span>{" "}
                      {quotationOwner}
                    </div>
                    <div className="col-span-2 truncate">
                      <span className="text-slate-400">Email:</span> {email}
                    </div>
                    {row.reason_for_lost && (
                      <div className="col-span-2">
                        <span className="text-slate-400">Reason For Lost:</span>{" "}
                        {row.reason_for_lost}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination Footer */}
          <div className="px-4 sm:px-5 py-3 border-t border-slate-200/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-600">
            <div>
              Showing{" "}
              <span className="font-medium text-slate-900">
                {(safePage - 1) * pageSize + 1}
              </span>{" "}
              to{" "}
              <span className="font-medium text-slate-900">
                {Math.min(safePage * pageSize, filteredAccounts.length)}
              </span>{" "}
              of{" "}
              <span className="font-medium text-slate-900">
                {filteredAccounts.length}
              </span>{" "}
              records
            </div>

            <div className="flex items-center space-x-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Prev</span>
              </button>
              <span className="text-xs text-slate-700 px-1">
                Page {safePage} of {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
