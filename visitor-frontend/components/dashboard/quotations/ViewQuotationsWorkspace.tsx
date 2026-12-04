"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpDown,
  CheckCircle2,
  ChevronDown,
  Download,
  Eye,
  History,
  Loader2,
  Pencil,
  Plus,
  Search,
  Upload,
  X,
} from "lucide-react";
import GenerateQuotationWorkspace from "./GenerateQuotationWorkspace";

interface QuotationRevisionItem {
  revision?: string;
  date?: string;
  by?: string;
  amount?: number;
  note?: string;
}

interface QuotationRow {
  id: string;
  old_quotation_no: string;
  quotation_number: string;
  quotation_owner: string;
  quotation_date: string | null;
  total_amount: string | number | null;
  r0_amount: string | number | null;
  status: string;
  account_name: string;
  project_name: string;
  link_type: "ACCOUNT" | "DEAL";
  current_revision?: string;
  revisions?: QuotationRevisionItem[];
}

type SortField = "quotation_number" | "quotation_date" | "total_amount" | "quotation_owner" | "status";

function formatDateDisplay(val?: string | null): string {
  if (!val) return "—";
  const raw = String(val).trim();
  const dmy = /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/.exec(raw);
  if (dmy) {
    return `${dmy[1].padStart(2, "0")}-${dmy[2].padStart(2, "0")}-${dmy[3]}`;
  }
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(raw);
  if (iso) {
    return `${iso[3]}-${iso[2]}-${iso[1]}`;
  }
  const parsed = new Date(raw);
  if (!Number.isNaN(parsed.getTime())) {
    const dd = String(parsed.getDate()).padStart(2, "0");
    const mm = String(parsed.getMonth() + 1).padStart(2, "0");
    const yyyy = parsed.getFullYear();
    return `${dd}-${mm}-${yyyy}`;
  }
  return raw;
}

function formatInr(val?: string | number | null): string {
  if (val === null || val === undefined || val === "") return "₹ 0.00";
  const num = Number(val);
  if (!Number.isFinite(num)) return "₹ 0.00";
  return `₹ ${num.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export default function ViewQuotationsWorkspace() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [quotations, setQuotations] = useState<QuotationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [userName, setUserName] = useState("Admin");

  const [activeTab, setActiveTab] = useState<"ACCOUNT" | "DEAL">("ACCOUNT");
  const [globalSearch, setGlobalSearch] = useState("");
  const [colSearch, setColSearch] = useState({
    old_quotation_no: "",
    quotation_number: "",
    quotation_owner: "",
    quotation_date: "",
    amount: "",
    status: "",
    account_name: "",
    project_name: "",
  });

  const [sortField, setSortField] = useState<SortField>("quotation_date");
  const [sortAsc, setSortAsc] = useState(false);
  const [pageSize, setPageSize] = useState(25);
  const [currentPage, setCurrentPage] = useState(1);
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [editQuotationId, setEditQuotationId] = useState<string | undefined>(undefined);
  const [reviseMode, setReviseMode] = useState(false);
  const [openHistoryRowId, setOpenHistoryRowId] = useState<string | null>(null);
  const [dropdownPos, setDropdownPos] = useState<{
    top?: number;
    bottom?: number;
    left: number;
  } | null>(null);

  useEffect(() => {
    function handleCloseHistory() {
      setOpenHistoryRowId(null);
      setDropdownPos(null);
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") handleCloseHistory();
    }
    if (openHistoryRowId) {
      document.addEventListener("click", handleCloseHistory);
      document.addEventListener("keydown", handleKeyDown);
      window.addEventListener("resize", handleCloseHistory);
      return () => {
        document.removeEventListener("click", handleCloseHistory);
        document.removeEventListener("keydown", handleKeyDown);
        window.removeEventListener("resize", handleCloseHistory);
      };
    }
  }, [openHistoryRowId]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("swati_auth_user");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed?.name) setUserName(String(parsed.name));
      }
    } catch {
      // ignore
    }
  }, []);

  const fetchQuotations = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/quotations", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || "Failed to load quotations.");
        return;
      }
      setQuotations(Array.isArray(data.quotations) ? data.quotations : []);
    } catch (err) {
      console.error("Failed to fetch quotations:", err);
      setError("Network error while loading quotations.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchQuotations();
  }, [fetchQuotations]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc((v) => !v);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const filteredQuotations = useMemo(() => {
    const gq = globalSearch.trim().toLowerCase();
    const list = quotations.filter((row) => {
      if ((row.link_type || "ACCOUNT") !== activeTab) return false;

      const amt = Number(row.total_amount || row.r0_amount || 0);
      const amtStr = formatInr(amt).toLowerCase();
      const dateStr = formatDateDisplay(row.quotation_date).toLowerCase();

      if (gq) {
        const haystack = [
          row.old_quotation_no,
          row.quotation_number,
          row.quotation_owner,
          dateStr,
          amtStr,
          row.status,
          row.account_name,
          row.project_name,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(gq)) return false;
      }

      if (
        colSearch.old_quotation_no &&
        !(row.old_quotation_no || "").toLowerCase().includes(colSearch.old_quotation_no.toLowerCase())
      )
        return false;
      if (
        colSearch.quotation_number &&
        !(row.quotation_number || "").toLowerCase().includes(colSearch.quotation_number.toLowerCase())
      )
        return false;
      if (
        colSearch.quotation_owner &&
        !(row.quotation_owner || "").toLowerCase().includes(colSearch.quotation_owner.toLowerCase())
      )
        return false;
      if (colSearch.quotation_date && !dateStr.includes(colSearch.quotation_date.toLowerCase()))
        return false;
      if (colSearch.amount && !amtStr.includes(colSearch.amount.toLowerCase())) return false;
      if (
        colSearch.status &&
        !(row.status || "").toLowerCase().includes(colSearch.status.toLowerCase())
      )
        return false;
      if (
        colSearch.account_name &&
        !(row.account_name || "").toLowerCase().includes(colSearch.account_name.toLowerCase())
      )
        return false;
      if (
        colSearch.project_name &&
        !(row.project_name || "").toLowerCase().includes(colSearch.project_name.toLowerCase())
      )
        return false;

      return true;
    });

    return [...list].sort((a, b) => {
      let cmp = 0;
      if (sortField === "total_amount") {
        const av = Number(a.total_amount || a.r0_amount || 0);
        const bv = Number(b.total_amount || b.r0_amount || 0);
        cmp = av - bv;
      } else {
        const av = String(a[sortField] || "").toLowerCase();
        const bv = String(b[sortField] || "").toLowerCase();
        cmp = av.localeCompare(bv);
      }
      return sortAsc ? cmp : -cmp;
    });
  }, [quotations, activeTab, globalSearch, colSearch, sortField, sortAsc]);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, globalSearch, colSearch, pageSize]);

  const totalPages = Math.max(1, Math.ceil(filteredQuotations.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredQuotations.slice(start, start + pageSize);
  }, [filteredQuotations, safePage, pageSize]);

  const handleImportCsv = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setImporting(true);
    setError("");
    setNotice("");
    try {
      const text = await file.text();
      const lines = text.split(/\r?\n/).filter((l) => l.trim());
      if (lines.length < 2) {
        setError("CSV file must include a header row and at least one data row.");
        return;
      }
      const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
      const getCol = (cols: string[], names: string[]) => {
        const idx = headers.findIndex((h) => names.some((n) => h.includes(n)));
        return idx >= 0 ? cols[idx] || "" : "";
      };

      let count = 0;
      for (let i = 1; i < lines.length; i++) {
        const cols = parseCsvLine(lines[i]);
        const accountName = getCol(cols, ["company", "account"]);
        const projectName = getCol(cols, ["project"]);
        if (!accountName && !projectName) continue;

        const res = await fetch("/api/quotations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            link_type: activeTab,
            old_quotation_no: getCol(cols, ["old quotation"]),
            quotation_number: getCol(cols, ["quotation number", "quotation no"]),
            current_revision: getCol(cols, ["revision"]),
            quotation_owner: getCol(cols, ["owner"]) || userName,
            quotation_date: getCol(cols, ["date"]) || new Date().toISOString().slice(0, 10),
            total_amount: Number(getCol(cols, ["amount"]).replace(/[^0-9.]/g, "")) || 0,
            status: getCol(cols, ["status"]) || "Open",
            account_name: accountName,
            project_name: projectName,
            added_by: userName,
          }),
        });
        if (res.ok) count++;
      }

      setNotice(`Imported ${count} quotation${count === 1 ? "" : "s"}.`);
      await fetchQuotations();
    } catch (err) {
      console.error("Failed to import quotations:", err);
      setError("Failed to import CSV file.");
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 flex flex-col w-full min-w-0 overflow-hidden font-normal">
      {/* Header */}
      <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-base sm:text-lg font-medium text-slate-900 tracking-tight">
            View Quotations
          </h1>
          <span className="text-xs font-medium text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded-md">
            {filteredQuotations.length} {filteredQuotations.length === 1 ? "record" : "records"}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            onChange={handleImportCsv}
            className="hidden"
          />
          <button
            type="button"
            disabled={importing}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center space-x-1.5 h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs text-slate-700 transition-colors disabled:opacity-60"
          >
            {importing ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#C8102E]" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            <span>Import</span>
          </button>

          <Link
            href="/admin/dashboard?tab=quotations&view=upload"
            className="inline-flex items-center space-x-1.5 h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs text-slate-700 transition-colors"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Quotation</span>
          </Link>

          <button
            type="button"
            onClick={() => {
              setEditQuotationId(undefined);
              setReviseMode(false);
              setShowGenerateModal(true);
            }}
            className="inline-flex items-center space-x-1.5 h-8 px-3.5 rounded-lg bg-[#C8102E] hover:bg-[#A60D25] text-white text-xs font-medium transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Generate Quotation</span>
          </button>
        </div>
      </div>

      {/* ACCOUNT & DEAL Tabs + Global Search */}
      <div className="px-4 sm:px-5 py-2.5 border-b border-slate-200/80 bg-slate-50/50 flex flex-col md:flex-row md:items-center md:justify-between gap-2.5">
        <div className="flex items-center gap-2">
          {(["ACCOUNT", "DEAL"] as const).map((tab) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-colors border ${
                  isActive
                    ? "bg-[#C8102E] text-white border-[#C8102E]"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Global quotation search..."
              className="w-full h-8 pl-8 pr-7 rounded-lg border border-slate-200 bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#C8102E]"
            />
            {globalSearch && (
              <button
                type="button"
                onClick={() => setGlobalSearch("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <select
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
            aria-label="Records per page"
            className="h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-700 focus:outline-none focus:border-[#C8102E]"
          >
            <option value={25}>25 / page</option>
            <option value={50}>50 / page</option>
            <option value={100}>100 / page</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="m-3 flex items-center space-x-2 p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-[#C8102E]">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {notice && (
        <div className="m-3 flex items-center space-x-2 p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-700">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* 9-Column Table */}
      <div
        className="w-full max-h-[calc(100vh-270px)] overflow-auto overscroll-contain bg-white"
        style={{ scrollbarWidth: "thin" }}
      >
        <table className="w-full text-left border-collapse min-w-[1120px]">
          <thead className="sticky top-0 z-10">
            <tr className="bg-[#C8102E] text-white text-[11px] font-medium">
              <th className="py-2 px-2.5 whitespace-nowrap border-r border-red-700/40">
                Old Quotation No.
              </th>
              <th className="py-2 px-2.5 whitespace-nowrap border-r border-red-700/40">
                <button
                  type="button"
                  onClick={() => handleSort("quotation_number")}
                  className="inline-flex items-center space-x-1 hover:opacity-90"
                >
                  <span>Quotation Number</span>
                  <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th className="py-2 px-2.5 whitespace-nowrap border-r border-red-700/40">
                <button
                  type="button"
                  onClick={() => handleSort("quotation_owner")}
                  className="inline-flex items-center space-x-1 hover:opacity-90"
                >
                  <span>Quotation Owner</span>
                  <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th className="py-2 px-2.5 whitespace-nowrap border-r border-red-700/40">
                <button
                  type="button"
                  onClick={() => handleSort("quotation_date")}
                  className="inline-flex items-center space-x-1 hover:opacity-90"
                >
                  <span>Quotation Date</span>
                  <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th className="py-2 px-2.5 whitespace-nowrap text-right border-r border-red-700/40">
                <button
                  type="button"
                  onClick={() => handleSort("total_amount")}
                  className="inline-flex items-center space-x-1 hover:opacity-90"
                >
                  <span>Amount</span>
                  <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th className="py-2 px-2.5 whitespace-nowrap border-r border-red-700/40">
                <button
                  type="button"
                  onClick={() => handleSort("status")}
                  className="inline-flex items-center space-x-1 hover:opacity-90"
                >
                  <span>Status</span>
                  <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th className="py-2 px-2.5 whitespace-nowrap border-r border-red-700/40">
                Company Name
              </th>
              <th className="py-2 px-2.5 whitespace-nowrap">
                Project Name
              </th>
            </tr>

            {/* Column Search Inputs */}
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="p-1.5 font-normal border-r border-slate-200/70">
                <input
                  type="text"
                  value={colSearch.old_quotation_no}
                  onChange={(e) => setColSearch((p) => ({ ...p, old_quotation_no: e.target.value }))}
                  placeholder="Search Old No."
                  className="w-full h-7 px-2 rounded border border-slate-200 bg-white text-[11px] focus:outline-none focus:border-[#C8102E]"
                />
              </th>
              <th className="p-1.5 font-normal border-r border-slate-200/70">
                <input
                  type="text"
                  value={colSearch.quotation_number}
                  onChange={(e) => setColSearch((p) => ({ ...p, quotation_number: e.target.value }))}
                  placeholder="Search Quote No."
                  className="w-full h-7 px-2 rounded border border-slate-200 bg-white text-[11px] focus:outline-none focus:border-[#C8102E]"
                />
              </th>
              <th className="p-1.5 font-normal border-r border-slate-200/70">
                <input
                  type="text"
                  value={colSearch.quotation_owner}
                  onChange={(e) => setColSearch((p) => ({ ...p, quotation_owner: e.target.value }))}
                  placeholder="Search Owner"
                  className="w-full h-7 px-2 rounded border border-slate-200 bg-white text-[11px] focus:outline-none focus:border-[#C8102E]"
                />
              </th>
              <th className="p-1.5 font-normal border-r border-slate-200/70">
                <input
                  type="text"
                  value={colSearch.quotation_date}
                  onChange={(e) => setColSearch((p) => ({ ...p, quotation_date: e.target.value }))}
                  placeholder="Search Date"
                  className="w-full h-7 px-2 rounded border border-slate-200 bg-white text-[11px] focus:outline-none focus:border-[#C8102E]"
                />
              </th>
              <th className="p-1.5 font-normal border-r border-slate-200/70">
                <input
                  type="text"
                  value={colSearch.amount}
                  onChange={(e) => setColSearch((p) => ({ ...p, amount: e.target.value }))}
                  placeholder="Search Amount"
                  className="w-full h-7 px-2 rounded border border-slate-200 bg-white text-[11px] focus:outline-none focus:border-[#C8102E]"
                />
              </th>
              <th className="p-1.5 font-normal border-r border-slate-200/70">
                <input
                  type="text"
                  value={colSearch.status}
                  onChange={(e) => setColSearch((p) => ({ ...p, status: e.target.value }))}
                  placeholder="Search Status"
                  className="w-full h-7 px-2 rounded border border-slate-200 bg-white text-[11px] focus:outline-none focus:border-[#C8102E]"
                />
              </th>
              <th className="p-1.5 font-normal border-r border-slate-200/70">
                <input
                  type="text"
                  value={colSearch.account_name}
                  onChange={(e) => setColSearch((p) => ({ ...p, account_name: e.target.value }))}
                  placeholder="Search Company"
                  className="w-full h-7 px-2 rounded border border-slate-200 bg-white text-[11px] focus:outline-none focus:border-[#C8102E]"
                />
              </th>
              <th className="p-1.5 font-normal">
                <input
                  type="text"
                  value={colSearch.project_name}
                  onChange={(e) => setColSearch((p) => ({ ...p, project_name: e.target.value }))}
                  placeholder="Search Project"
                  className="w-full h-7 px-2 rounded border border-slate-200 bg-white text-[11px] focus:outline-none focus:border-[#C8102E]"
                />
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-xs text-slate-700 bg-white">
            {loading ? (
              <tr>
                <td colSpan={8} className="py-12 text-center">
                  <div className="inline-flex items-center space-x-2 text-xs text-slate-500">
                    <Loader2 className="w-4 h-4 animate-spin text-[#C8102E]" />
                    <span>Loading quotations...</span>
                  </div>
                </td>
              </tr>
            ) : paginatedRows.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-xs text-slate-500">
                  No Records Found
                </td>
              </tr>
            ) : (
              paginatedRows.map((row) => {
                const detailHref = `/admin/dashboard?tab=quotations&view=detail&id=${row.id}`;
                const amountVal = row.total_amount ?? row.r0_amount;
                return (
                  <tr key={row.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-2 px-2.5 whitespace-nowrap">
                      {row.old_quotation_no || "—"}
                    </td>
                    <td className="py-2 px-2.5 whitespace-nowrap">
                      <div className="relative inline-block">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (openHistoryRowId === row.id) {
                              setOpenHistoryRowId(null);
                              setDropdownPos(null);
                              return;
                            }
                            const rect = e.currentTarget.getBoundingClientRect();
                            const dropdownWidth = Math.min(208, window.innerWidth - 16);
                            const left = Math.min(
                              Math.max(8, rect.left),
                              window.innerWidth - dropdownWidth - 8
                            );
                            const openUpward =
                              window.innerHeight - rect.bottom < 160 && rect.top > 160;
                            setDropdownPos(
                              openUpward
                                ? { bottom: window.innerHeight - rect.top + 6, left }
                                : { top: rect.bottom + 6, left }
                            );
                            setOpenHistoryRowId(row.id);
                          }}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-red-50 hover:bg-red-100 text-[#C8102E] border border-red-200/80 text-xs font-medium cursor-pointer transition-colors"
                          title="Quotation Actions"
                        >
                          <span>{row.quotation_number}</span>
                          <ChevronDown className="w-3.5 h-3.5" />
                        </button>

                        {openHistoryRowId === row.id && dropdownPos && (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            style={{
                              top: dropdownPos.top,
                              bottom: dropdownPos.bottom,
                              left: dropdownPos.left,
                            }}
                            className="fixed w-52 bg-white rounded-xl border border-slate-200 shadow-xl z-50 text-left p-1.5 space-y-1"
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setOpenHistoryRowId(null);
                                setDropdownPos(null);
                                setEditQuotationId(row.id);
                                setReviseMode(true);
                                setShowGenerateModal(true);
                              }}
                              className="flex items-center space-x-2 w-full px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#C8102E] hover:bg-red-50 transition-colors"
                            >
                              <Plus className="w-3.5 h-3.5 flex-shrink-0" />
                              <span>Next Revision</span>
                            </button>
                            <Link
                              href={detailHref}
                              className="flex items-center space-x-2 w-full px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 hover:bg-red-50 hover:text-[#C8102E] transition-colors"
                            >
                              <Eye className="w-3.5 h-3.5 flex-shrink-0" />
                              <span>View Quotation</span>
                            </Link>
                            <Link
                              href={`/admin/dashboard?tab=quotations&view=revisions&id=${row.id}`}
                              className="flex items-center space-x-2 w-full px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 hover:bg-red-50 hover:text-[#C8102E] transition-colors"
                            >
                              <History className="w-3.5 h-3.5 flex-shrink-0" />
                              <span>Revision History</span>
                            </Link>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="py-2 px-2.5 whitespace-nowrap">
                      {row.quotation_owner || "—"}
                    </td>
                    <td className="py-2 px-2.5 whitespace-nowrap">
                      {formatDateDisplay(row.quotation_date)}
                    </td>
                    <td className="py-2 px-2.5 whitespace-nowrap text-right font-medium text-slate-900">
                      {formatInr(amountVal)}
                    </td>
                    <td className="py-2 px-2.5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium ${
                          row.status === "Approved"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : row.status === "Rejected"
                            ? "bg-red-50 text-[#C8102E] border border-red-200"
                            : row.status === "Pending"
                            ? "bg-amber-50 text-amber-700 border border-amber-200"
                            : "bg-slate-100 text-slate-700 border border-slate-200"
                        }`}
                      >
                        {row.status || "Open"}
                      </span>
                    </td>
                    <td className="py-2 px-2.5 max-w-[180px] truncate font-medium text-slate-900">
                      {row.account_name || "—"}
                    </td>
                    <td className="py-2 px-2.5 max-w-[180px] truncate">
                      {row.project_name || "—"}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="px-4 sm:px-5 py-2.5 border-t border-slate-200/80 bg-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-600">
        <div>
          Total Records:{" "}
          <span className="font-medium text-slate-900">{filteredQuotations.length}</span>
          {filteredQuotations.length > 0 && (
            <span className="text-slate-500">
              {" "}
              (Showing {(safePage - 1) * pageSize + 1}–
              {Math.min(safePage * pageSize, filteredQuotations.length)})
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

      {/* Generate / Edit Quotation Pop-Up Modal */}
      {showGenerateModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto"
          onClick={() => setShowGenerateModal(false)}
        >
          <div
            className="w-full max-w-6xl bg-[#F7F8FA] rounded-xl border border-slate-200 shadow-2xl p-2.5 sm:p-3 my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <GenerateQuotationWorkspace
              isModal
              defaultLinkType={activeTab}
              editQuotationId={editQuotationId}
              reviseMode={reviseMode}
              onClose={() => {
                setShowGenerateModal(false);
                setEditQuotationId(undefined);
                setReviseMode(false);
              }}
              onSaved={() => {
                setShowGenerateModal(false);
                setEditQuotationId(undefined);
                setReviseMode(false);
                fetchQuotations();
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
