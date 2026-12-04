"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Download,
  Loader2,
  RefreshCw,
} from "lucide-react";

interface DealAccountRow {
  id: string;
  deal_no: string;
  account_id?: string | null;
  account_no?: string;
  deal_status: string;
  added_by?: string;
  account_name: string;
  project_name: string;
  deal_date: string | null;
  deal_owner: string;
  account_owner?: string;
  deal_type: string;
  deal_value: string | number | null;
  po_value: string | number | null;
  currency?: string;
  job_number?: string;
  quotation_number?: string;
  quotation_owner_name?: string;
  reason_for_lost?: string;
}

type ColumnFilters = {
  deal_no: string;
  account_name: string;
  project_name: string;
  deal_date: string;
  deal_owner: string;
  deal_type: string;
  deal_status: string;
  deal_value: string;
  po_value: string;
  job_number: string;
  quotation_number: string;
  quotation_owner_name: string;
  reason_for_lost: string;
};

const EMPTY_COLUMN_FILTERS: ColumnFilters = {
  deal_no: "",
  account_name: "",
  project_name: "",
  deal_date: "",
  deal_owner: "",
  deal_type: "",
  deal_status: "",
  deal_value: "",
  po_value: "",
  job_number: "",
  quotation_number: "",
  quotation_owner_name: "",
  reason_for_lost: "",
};

const DEAL_COLUMNS: Array<{
  key: keyof ColumnFilters;
  label: string;
  placeholder: string;
  alignRight?: boolean;
  minWidthClass: string;
}> = [
  { key: "deal_no", label: "Deal No.", placeholder: "Search Deal No.", minWidthClass: "min-w-[115px]" },
  { key: "account_name", label: "Account Name", placeholder: "Search Account", minWidthClass: "min-w-[150px]" },
  { key: "project_name", label: "Project Name", placeholder: "Search Project", minWidthClass: "min-w-[150px]" },
  { key: "deal_date", label: "Deal Date", placeholder: "Search Date", minWidthClass: "min-w-[115px]" },
  { key: "deal_owner", label: "Deal Owner", placeholder: "Search Owner", minWidthClass: "min-w-[130px]" },
  { key: "deal_type", label: "Deal Type", placeholder: "Search Type", minWidthClass: "min-w-[115px]" },
  { key: "deal_status", label: "Deal Status", placeholder: "Search Status", minWidthClass: "min-w-[125px]" },
  { key: "deal_value", label: "Deal Value", placeholder: "Search Deal Value", alignRight: true, minWidthClass: "min-w-[130px]" },
  { key: "po_value", label: "PO Value", placeholder: "Search PO Value", alignRight: true, minWidthClass: "min-w-[125px]" },
  { key: "job_number", label: "Job No.", placeholder: "Search Job No.", minWidthClass: "min-w-[115px]" },
  { key: "quotation_number", label: "Quotation No.", placeholder: "Search Quote No.", minWidthClass: "min-w-[130px]" },
  { key: "quotation_owner_name", label: "Quotation Owner Name", placeholder: "Search Quote Owner", minWidthClass: "min-w-[155px]" },
  { key: "reason_for_lost", label: "Lost Order Reason", placeholder: "Search Reason", minWidthClass: "min-w-[145px]" },
];

function formatDateDisplay(value: string | null | undefined): string {
  if (!value) return "—";
  const str = String(value).slice(0, 10);
  const parts = str.split("-");
  if (parts.length !== 3) return str;
  return `${parts[2]}-${parts[1]}-${parts[0]}`;
}

function formatMoney(value: string | number | null | undefined, currency?: string): string {
  if (value === null || value === undefined || value === "") return "—";
  const num = Number(value);
  if (!Number.isFinite(num)) return String(value);
  const formatted = num.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return currency ? `${currency} ${formatted}` : formatted;
}

function escapeCsvCell(val: string): string {
  const s = String(val ?? "");
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export default function MyDealsWorkspace() {
  const [deals, setDeals] = useState<DealAccountRow[]>([]);
  const [currentUserName, setCurrentUserName] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  const [roleFilter, setRoleFilter] = useState<string>("My Deals");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [colFilters, setColFilters] = useState<ColumnFilters>(EMPTY_COLUMN_FILTERS);
  const [pageSize] = useState<number>(25);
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

  const fetchDeals = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/deals", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || "Failed to load deals.");
        return;
      }
      setDeals(Array.isArray(data.deals) ? data.deals : []);
    } catch (err) {
      console.error("Failed to fetch deals:", err);
      setError("Network error while loading deals.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDeals();
  }, [fetchDeals]);

  const filteredDeals = useMemo(() => {
    const userLower = currentUserName.toLowerCase();

    return deals.filter((row) => {
      if (userLower) {
        if (roleFilter === "My Deals") {
          const isMine =
            (row.deal_owner || "").trim().toLowerCase() === userLower ||
            (row.account_owner || "").trim().toLowerCase() === userLower ||
            (row.quotation_owner_name || "").trim().toLowerCase() === userLower ||
            (row.added_by || "").trim().toLowerCase() === userLower;
          if (!isMine) return false;
        } else if (roleFilter === "Deal Owner") {
          if ((row.deal_owner || "").trim().toLowerCase() !== userLower) return false;
        } else if (roleFilter === "Account Owner") {
          if ((row.account_owner || "").trim().toLowerCase() !== userLower) return false;
        } else if (roleFilter === "Quotation Owner") {
          const qOwner = (row.quotation_owner_name || row.deal_owner || "").trim().toLowerCase();
          if (qOwner !== userLower) return false;
        }
      }

      if (statusFilter !== "All" && (row.deal_status || "") !== statusFilter) {
        return false;
      }

      const valuesMap: Record<keyof ColumnFilters, string> = {
        deal_no: row.deal_no || "",
        account_name: row.account_name || "",
        project_name: row.project_name || "",
        deal_date: formatDateDisplay(row.deal_date),
        deal_owner: row.deal_owner || "",
        deal_type: row.deal_type || "",
        deal_status: row.deal_status || "",
        deal_value: formatMoney(row.deal_value, row.currency),
        po_value: formatMoney(row.po_value, row.currency),
        job_number: row.job_number || "",
        quotation_number: row.quotation_number || "",
        quotation_owner_name: row.quotation_owner_name || row.deal_owner || "",
        reason_for_lost: row.reason_for_lost || "",
      };

      for (const key of Object.keys(colFilters) as Array<keyof ColumnFilters>) {
        const q = colFilters[key].trim().toLowerCase();
        if (q && !valuesMap[key].toLowerCase().includes(q)) {
          return false;
        }
      }

      return true;
    });
  }, [deals, currentUserName, roleFilter, statusFilter, colFilters]);

  useEffect(() => {
    setCurrentPage(1);
  }, [roleFilter, statusFilter, colFilters]);

  const totalPages = Math.max(1, Math.ceil(filteredDeals.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedDeals = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredDeals.slice(start, start + pageSize);
  }, [filteredDeals, safePage, pageSize]);

  const handleExportExcel = () => {
    const headers = DEAL_COLUMNS.map((c) => c.label);
    const rows = filteredDeals.map((row) => [
      row.deal_no || "",
      row.account_name || "",
      row.project_name || "",
      formatDateDisplay(row.deal_date),
      row.deal_owner || "",
      row.deal_type || "",
      row.deal_status || "",
      formatMoney(row.deal_value, row.currency),
      formatMoney(row.po_value, row.currency),
      row.job_number || "",
      row.quotation_number || "",
      row.quotation_owner_name || row.deal_owner || "",
      row.reason_for_lost || "",
    ]);

    const csvContent =
      "\uFEFF" +
      [headers, ...rows]
        .map((r) => r.map((cell) => escapeCsvCell(cell)).join(","))
        .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `my-deals-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const updateColFilter = (key: keyof ColumnFilters, value: string) => {
    setColFilters((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 flex flex-col w-full min-w-0 overflow-hidden font-normal">
      {/* Compact Header */}
      <div className="px-3 sm:px-4 py-2.5 border-b border-slate-200/80 flex items-center justify-between gap-2.5">
        <h1 className="text-sm sm:text-base font-medium text-slate-900 tracking-tight whitespace-nowrap">
          My Deals – {filteredDeals.length} {filteredDeals.length === 1 ? "Record" : "Records"}
        </h1>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={fetchDeals}
            disabled={loading}
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition-colors disabled:opacity-60"
            title="Refresh Deals"
            aria-label="Refresh Deals"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          </button>

          <button
            type="button"
            onClick={handleExportExcel}
            disabled={filteredDeals.length === 0}
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#C8102E] hover:bg-[#A60D25] disabled:opacity-50 text-white transition-colors"
            title="Export to Excel (CSV)"
            aria-label="Export to Excel"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="m-3 flex items-center space-x-2 p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-[#C8102E]">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 13-Column Table with Swati Red Header & Column-Wise Search */}
      <div
        className="w-full max-h-[calc(100vh-240px)] overflow-auto overscroll-contain bg-white"
        style={{ scrollbarWidth: "thin" }}
      >
        <table className="w-full text-left border-collapse min-w-[1620px]">
          <thead className="sticky top-0 z-10">
            {/* Primary Red Column Headers */}
            <tr className="bg-[#C8102E] text-white text-[11px] font-medium">
              {DEAL_COLUMNS.map((col) => (
                <th
                  key={col.key}
                  className={`py-2 px-2.5 whitespace-nowrap border-r border-red-700/40 last:border-r-0 ${
                    col.alignRight ? "text-right" : "text-left"
                  } ${col.minWidthClass}`}
                >
                  {col.label}
                </th>
              ))}
            </tr>

            {/* Column-Wise Search Inputs */}
            <tr className="bg-slate-50 border-b border-slate-200">
              {DEAL_COLUMNS.map((col) => (
                <th key={`${col.key}-search`} className="p-1.5 font-normal border-r border-slate-200/70 last:border-r-0">
                  <input
                    type="text"
                    value={colFilters[col.key]}
                    onChange={(e) => updateColFilter(col.key, e.target.value)}
                    placeholder={col.placeholder}
                    aria-label={col.placeholder}
                    className="w-full h-7 px-2 rounded border border-slate-200 bg-white text-[11px] text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#C8102E]"
                  />
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-xs text-slate-700 bg-white">
            {loading ? (
              <tr>
                <td colSpan={DEAL_COLUMNS.length} className="py-12 text-center">
                  <div className="inline-flex items-center space-x-2 text-xs text-slate-500">
                    <Loader2 className="w-4 h-4 animate-spin text-[#C8102E]" />
                    <span>Loading deals...</span>
                  </div>
                </td>
              </tr>
            ) : paginatedDeals.length === 0 ? (
              <tr>
                <td colSpan={DEAL_COLUMNS.length} className="py-12 text-center text-xs text-slate-500">
                  No Records Found
                </td>
              </tr>
            ) : (
              paginatedDeals.map((row) => {
                const quotationOwner = row.quotation_owner_name || row.deal_owner || "—";
                const dealDate = formatDateDisplay(row.deal_date);
                const detailId = row.account_id || row.id;
                return (
                  <tr key={row.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-2 px-2.5 whitespace-nowrap">
                      <Link
                        href={`/admin/dashboard?tab=crm&view=account-detail&id=${detailId}&from=my-deals`}
                        className="text-xs font-medium text-[#C8102E] hover:underline"
                      >
                        {row.deal_no || "—"}
                      </Link>
                    </td>
                    <td className="py-2 px-2.5 max-w-[170px] truncate font-medium text-slate-900" title={row.account_name || undefined}>
                      {row.account_name || "—"}
                    </td>
                    <td className="py-2 px-2.5 max-w-[170px] truncate" title={row.project_name || undefined}>
                      {row.project_name || "—"}
                    </td>
                    <td className="py-2 px-2.5 whitespace-nowrap">{dealDate}</td>
                    <td className="py-2 px-2.5 max-w-[140px] truncate" title={row.deal_owner || undefined}>
                      {row.deal_owner || "—"}
                    </td>
                    <td className="py-2 px-2.5 max-w-[120px] truncate" title={row.deal_type || undefined}>
                      {row.deal_type || "—"}
                    </td>
                    <td className="py-2 px-2.5 whitespace-nowrap font-medium text-slate-800">
                      {row.deal_status || "—"}
                    </td>
                    <td className="py-2 px-2.5 whitespace-nowrap text-right font-medium text-slate-900">
                      {formatMoney(row.deal_value, row.currency)}
                    </td>
                    <td className="py-2 px-2.5 whitespace-nowrap text-right font-medium text-slate-900">
                      {formatMoney(row.po_value, row.currency)}
                    </td>
                    <td className="py-2 px-2.5 whitespace-nowrap">{row.job_number || "—"}</td>
                    <td className="py-2 px-2.5 whitespace-nowrap">{row.quotation_number || "—"}</td>
                    <td className="py-2 px-2.5 max-w-[155px] truncate" title={quotationOwner !== "—" ? quotationOwner : undefined}>
                      {quotationOwner}
                    </td>
                    <td className="py-2 px-2.5 max-w-[160px] truncate" title={row.reason_for_lost || undefined}>
                      {row.reason_for_lost || "—"}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Compact Pagination Footer */}
      <div className="px-3 sm:px-4 py-2.5 border-t border-slate-200/80 bg-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-600">
        <div>
          Total Records:{" "}
          <span className="font-medium text-slate-900">{filteredDeals.length}</span>
          {filteredDeals.length > 0 && (
            <span className="text-slate-500">
              {" "}
              (Showing {(safePage - 1) * pageSize + 1}–
              {Math.min(safePage * pageSize, filteredDeals.length)})
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setCurrentPage(1)}
            className="h-7 px-2.5 rounded border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50 text-[11px]"
          >
            First
          </button>
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            className="h-7 px-2.5 rounded border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50 text-[11px]"
          >
            Prev
          </button>
          <span className="px-2 py-0.5 rounded bg-[#C8102E] text-white text-[11px] font-medium">
            {safePage} / {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            className="h-7 px-2.5 rounded border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50 text-[11px]"
          >
            Next
          </button>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setCurrentPage(totalPages)}
            className="h-7 px-2.5 rounded border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50 text-[11px]"
          >
            Last
          </button>
        </div>
      </div>
    </div>
  );
}
