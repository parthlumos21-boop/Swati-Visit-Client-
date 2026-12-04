"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Loader2,
  Pencil,
  RefreshCw,
  Search,
  Upload,
  X,
} from "lucide-react";

interface AccountContactRow {
  id: string;
  contact_name?: string;
  mobile_number?: string;
  email?: string;
}

interface AccountRow {
  id: string;
  account_no: string;
  status: string;
  added_by?: string;
  account_name: string;
  account_date: string | null;
  project_name: string;
  account_owner: string;
  deal_owner?: string;
  account_category?: string;
  vertical_name?: string;
  industry_type?: string;
  deal_type: string;
  customer_type: string;
  consultant_ar_name: string;
  po_value: string | number | null;
  currency?: string;
  job_number?: string;
  quotation_number?: string;
  quotation_owner_name?: string;
  contacts?: AccountContactRow[];
}

function formatDateDisplay(value: string | null | undefined): string {
  if (!value) return "—";
  const str = String(value).slice(0, 10);
  const parts = str.split("-");
  if (parts.length !== 3) return str;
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

function getPrimaryContact(row: AccountRow): AccountContactRow | null {
  if (!Array.isArray(row.contacts) || row.contacts.length === 0) return null;
  return row.contacts[0];
}

function escapeCsvCell(val: string): string {
  const s = String(val ?? "");
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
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

export default function MyAccountsWorkspace() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [accounts, setAccounts] = useState<AccountRow[]>([]);
  const [ownerOptions, setOwnerOptions] = useState<string[]>([]);
  const [currentUserName, setCurrentUserName] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [importing, setImporting] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [notice, setNotice] = useState<string>("");

  const [searchQuery, setSearchQuery] = useState<string>("");
  const [ownerFilter, setOwnerFilter] = useState<string>("All");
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

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [accRes, empRes] = await Promise.all([
        fetch("/api/accounts", { cache: "no-store" }),
        fetch("/api/employees", { cache: "no-store" }),
      ]);
      const accData = await accRes.json();
      if (!accRes.ok || !accData.success) {
        setError(accData.error || "Failed to load accounts.");
      } else {
        setAccounts(Array.isArray(accData.accounts) ? accData.accounts : []);
      }

      if (empRes.ok) {
        const empData = await empRes.json();
        const list = Array.isArray(empData.employees) ? empData.employees : [];
        setOwnerOptions(
          list.map((e: { name?: string }) => String(e.name || "").trim()).filter(Boolean)
        );
      }
    } catch (err) {
      console.error("Failed to fetch My Accounts:", err);
      setError("Network error while loading accounts.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Base list scoped to the signed-in user's accounts
  const viewScopedAccounts = useMemo(() => {
    if (!currentUserName) return accounts;
    const userLower = currentUserName.toLowerCase();
    return accounts.filter(
      (row) =>
        (row.account_owner || "").trim().toLowerCase() === userLower ||
        (row.deal_owner || "").trim().toLowerCase() === userLower ||
        (row.added_by || "").trim().toLowerCase() === userLower
    );
  }, [accounts, currentUserName]);

  // Unique owners combining employees + existing account owners
  const availableOwners = useMemo(() => {
    const set = new Set<string>(ownerOptions);
    for (const row of viewScopedAccounts) {
      if (row.account_owner?.trim()) set.add(row.account_owner.trim());
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [ownerOptions, viewScopedAccounts]);

  const filteredAccounts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return viewScopedAccounts.filter((row) => {
      if (ownerFilter !== "All" && (row.account_owner || "").trim() !== ownerFilter) {
        return false;
      }
      if (!q) return true;

      const contact = getPrimaryContact(row);
      const category = row.account_category || row.vertical_name || row.industry_type || "";
      const quotationOwner = row.quotation_owner_name || row.deal_owner || "";
      const haystack = [
        row.account_no,
        row.account_name,
        row.project_name,
        row.account_owner,
        category,
        row.status,
        row.deal_type,
        contact?.mobile_number,
        contact?.email,
        row.customer_type,
        contact?.contact_name,
        row.consultant_ar_name,
        row.job_number,
        row.quotation_number,
        quotationOwner,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [viewScopedAccounts, ownerFilter, searchQuery]);

  useEffect(() => {
    setCurrentPage(1);
  }, [ownerFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredAccounts.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedAccounts = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredAccounts.slice(start, start + pageSize);
  }, [filteredAccounts, safePage, pageSize]);

  const handleExportCsv = () => {
    const headers = [
      "Account No.",
      "Account Name",
      "Account Date",
      "Project Name",
      "Account Owner",
      "Account Category",
      "Account Status",
      "Deal Type",
      "Phone",
      "Email",
      "Customer Type",
      "Contact Person",
      "Consultant Name",
      "PO Value",
      "Job No.",
      "Quotations Number",
      "Quotation Owner Name",
    ];
    const rows = filteredAccounts.map((row) => {
      const contact = getPrimaryContact(row);
      const category = row.account_category || row.vertical_name || row.industry_type || "";
      const quotationOwner = row.quotation_owner_name || row.deal_owner || "";
      return [
        row.account_no || "",
        row.account_name || "",
        formatDateDisplay(row.account_date),
        row.project_name || "",
        row.account_owner || "",
        category,
        row.status || "",
        row.deal_type || "",
        contact?.mobile_number || "",
        contact?.email || "",
        row.customer_type || "",
        contact?.contact_name || "",
        row.consultant_ar_name || "",
        formatPoValue(row.po_value, row.currency),
        row.job_number || "",
        row.quotation_number || "",
        quotationOwner,
      ];
    });

    const csv =
      "\uFEFF" +
      [headers, ...rows]
        .map((r) => r.map((c) => escapeCsvCell(c)).join(","))
        .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `my-accounts-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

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

      let importedCount = 0;
      for (let i = 1; i < lines.length; i++) {
        const cols = parseCsvLine(lines[i]);
        const accountName = getCol(cols, ["account name", "account_name"]);
        if (!accountName) continue;

        const payload = {
          status: getCol(cols, ["status"]) || "New",
          added_by: currentUserName || "Admin",
          account_name: accountName,
          account_date: getCol(cols, ["account date", "account_date"]) || new Date().toISOString().slice(0, 10),
          vertical_name: getCol(cols, ["category", "vertical"]) || "SWATI",
          account_source: getCol(cols, ["source"]) || "Internal",
          account_owner: getCol(cols, ["account owner", "owner"]) || currentUserName || "Admin",
          state: getCol(cols, ["state"]) || "Gujarat",
          customer_type: getCol(cols, ["customer type"]) || "End Customer",
          industry_type: getCol(cols, ["industry"]) || "OTHER",
          project_name: getCol(cols, ["project name", "project"]),
          deal_owner: getCol(cols, ["deal owner", "quotation owner", "owner"]) || currentUserName || "Admin",
          deal_type: getCol(cols, ["deal type"]),
          consultant_ar_name: getCol(cols, ["consultant"]),
          job_number: getCol(cols, ["job no", "job"]),
          quotation_number: getCol(cols, ["quotation"]),
          contacts: [
            {
              contact_name: getCol(cols, ["contact person", "contact"]) || accountName,
              mobile_number: getCol(cols, ["phone", "mobile"]),
              email: getCol(cols, ["email"]),
            },
          ],
        };

        const res = await fetch("/api/accounts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.ok) importedCount++;
      }

      setNotice(`Imported ${importedCount} account${importedCount === 1 ? "" : "s"}.`);
      await loadData();
    } catch (err) {
      console.error("Import error:", err);
      setError("Failed to import CSV file.");
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 flex flex-col w-full min-w-0 overflow-hidden font-normal">
      {/* 1. Compact Page Header */}
      <div className="px-3 sm:px-4 py-2.5 border-b border-slate-200/80 flex items-center justify-between gap-2">
        <h1 className="text-sm sm:text-base font-medium text-slate-900 tracking-tight">
          My Accounts
        </h1>

        <div className="flex items-center gap-1.5">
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
            title="Import Accounts (CSV)"
            aria-label="Import Accounts"
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition-colors disabled:opacity-60"
          >
            {importing ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#C8102E]" />
            ) : (
              <Upload className="w-3.5 h-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            title="Refresh Accounts"
            aria-label="Refresh Accounts"
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition-colors disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredAccounts.length === 0}
            title="Export Accounts (CSV)"
            aria-label="Export Accounts"
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#C8102E] hover:bg-[#A60D25] disabled:opacity-50 text-white transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Search and Owner Filters Row */}
      <div className="px-3 sm:px-4 py-2 border-b border-slate-200/80 bg-white flex flex-col md:flex-row md:items-center md:justify-between gap-2">
          <div className="text-xs font-medium text-slate-700 whitespace-nowrap">
            My Accounts –{" "}
            <span className="text-slate-900">{filteredAccounts.length}</span>{" "}
            {filteredAccounts.length === 1 ? "record" : "records"}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full md:w-auto">
            <div className="relative flex-1 sm:w-64 md:w-72">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Account Name, Project Name..."
                className="w-full h-8 pl-8 pr-7 rounded-md border border-slate-200 bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#C8102E]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <select
              value={ownerFilter}
              onChange={(e) => setOwnerFilter(e.target.value)}
              aria-label="Filter by Owner"
              className="h-8 px-2.5 rounded-md border border-slate-200 bg-white text-xs text-slate-700 focus:outline-none focus:border-[#C8102E] sm:w-44"
            >
              <option value="All">All Owners</option>
              {availableOwners.map((owner) => (
                <option key={owner} value={owner}>
                  {owner}
                </option>
              ))}
            </select>
          </div>
      </div>

      {/* Alerts */}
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

      {/* 4. 17-Column Accounts Table with Red Header */}
      <div
        className="w-full max-h-[calc(100vh-280px)] overflow-auto overscroll-contain bg-white"
        style={{ scrollbarWidth: "thin" }}
      >
        <table className="w-full text-left border-collapse min-w-[1680px]">
          <thead className="sticky top-0 z-10">
            <tr className="bg-[#C8102E] text-white text-[11px] font-medium">
              <th className="py-2 px-2.5 whitespace-nowrap border-r border-red-700/40">Account No.</th>
              <th className="py-2 px-2.5 whitespace-nowrap border-r border-red-700/40">Account Name</th>
              <th className="py-2 px-2.5 whitespace-nowrap border-r border-red-700/40">Account Date</th>
              <th className="py-2 px-2.5 whitespace-nowrap border-r border-red-700/40">Project Name</th>
              <th className="py-2 px-2.5 whitespace-nowrap border-r border-red-700/40">Account Owner</th>
              <th className="py-2 px-2.5 whitespace-nowrap border-r border-red-700/40">Account Category</th>
              <th className="py-2 px-2.5 whitespace-nowrap border-r border-red-700/40">Account Status</th>
              <th className="py-2 px-2.5 whitespace-nowrap border-r border-red-700/40">Deal Type</th>
              <th className="py-2 px-2.5 whitespace-nowrap border-r border-red-700/40">Phone</th>
              <th className="py-2 px-2.5 whitespace-nowrap border-r border-red-700/40">Email</th>
              <th className="py-2 px-2.5 whitespace-nowrap border-r border-red-700/40">Customer Type</th>
              <th className="py-2 px-2.5 whitespace-nowrap border-r border-red-700/40">Contact Person</th>
              <th className="py-2 px-2.5 whitespace-nowrap border-r border-red-700/40">Consultant Name</th>
              <th className="py-2 px-2.5 whitespace-nowrap text-right border-r border-red-700/40">PO Value</th>
              <th className="py-2 px-2.5 whitespace-nowrap border-r border-red-700/40">Job No.</th>
              <th className="py-2 px-2.5 whitespace-nowrap border-r border-red-700/40">Quotations Number</th>
              <th className="py-2 px-2.5 whitespace-nowrap">Quotation Owner Name</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-xs text-slate-700 bg-white">
            {loading ? (
              <tr>
                <td colSpan={17} className="py-12 text-center">
                  <div className="inline-flex items-center space-x-2 text-xs text-slate-500">
                    <Loader2 className="w-4 h-4 animate-spin text-[#C8102E]" />
                    <span>Loading accounts...</span>
                  </div>
                </td>
              </tr>
            ) : paginatedAccounts.length === 0 ? (
              <tr>
                <td colSpan={17} className="py-12 text-center text-xs text-slate-500">
                  No Records Found
                </td>
              </tr>
            ) : (
              paginatedAccounts.map((row) => {
                const contact = getPrimaryContact(row);
                const category =
                  row.account_category || row.vertical_name || row.industry_type || "—";
                const quotationOwner = row.quotation_owner_name || row.deal_owner || "—";
                const detailHref = `/admin/dashboard?tab=crm&view=account-detail&id=${row.id}&from=my-account`;
                const editHref = `/admin/dashboard?tab=crm&view=add-account&id=${row.id}&from=my-account`;
                return (
                  <tr
                    key={row.id}
                    onDoubleClick={() => router.push(detailHref)}
                    className="group hover:bg-slate-50/80 transition-colors cursor-pointer"
                  >
                    <td className="py-2 px-2.5 whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={detailHref}
                          onClick={(e) => e.stopPropagation()}
                          className="text-xs font-medium text-[#C8102E] hover:underline"
                        >
                          {row.account_no || "—"}
                        </Link>
                        <Link
                          href={editHref}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center justify-center w-5 h-5 rounded text-slate-400 hover:text-[#C8102E] hover:bg-red-50 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-all"
                          title="Edit Account"
                          aria-label={`Edit ${row.account_no}`}
                        >
                          <Pencil className="w-3 h-3" />
                        </Link>
                      </div>
                    </td>
                    <td className="py-2 px-2.5 max-w-[160px] truncate font-medium text-slate-900" title={row.account_name || undefined}>
                      {row.account_name || "—"}
                    </td>
                    <td className="py-2 px-2.5 whitespace-nowrap">{formatDateDisplay(row.account_date)}</td>
                    <td className="py-2 px-2.5 max-w-[160px] truncate" title={row.project_name || undefined}>
                      {row.project_name || "—"}
                    </td>
                    <td className="py-2 px-2.5 max-w-[140px] truncate" title={row.account_owner || undefined}>
                      {row.account_owner || "—"}
                    </td>
                    <td className="py-2 px-2.5 max-w-[130px] truncate" title={category !== "—" ? category : undefined}>
                      {category}
                    </td>
                    <td className="py-2 px-2.5 whitespace-nowrap font-medium text-slate-800">
                      {row.status || "—"}
                    </td>
                    <td className="py-2 px-2.5 max-w-[120px] truncate" title={row.deal_type || undefined}>
                      {row.deal_type || "—"}
                    </td>
                    <td className="py-2 px-2.5 whitespace-nowrap">{contact?.mobile_number || "—"}</td>
                    <td className="py-2 px-2.5 max-w-[160px] truncate" title={contact?.email || undefined}>
                      {contact?.email || "—"}
                    </td>
                    <td className="py-2 px-2.5 max-w-[120px] truncate" title={row.customer_type || undefined}>
                      {row.customer_type || "—"}
                    </td>
                    <td className="py-2 px-2.5 max-w-[140px] truncate" title={contact?.contact_name || undefined}>
                      {contact?.contact_name || "—"}
                    </td>
                    <td className="py-2 px-2.5 max-w-[140px] truncate" title={row.consultant_ar_name || undefined}>
                      {row.consultant_ar_name || "—"}
                    </td>
                    <td className="py-2 px-2.5 whitespace-nowrap text-right font-medium text-slate-900">
                      {formatPoValue(row.po_value, row.currency)}
                    </td>
                    <td className="py-2 px-2.5 whitespace-nowrap">{row.job_number || "—"}</td>
                    <td className="py-2 px-2.5 whitespace-nowrap">{row.quotation_number || "—"}</td>
                    <td className="py-2 px-2.5 max-w-[150px] truncate" title={quotationOwner !== "—" ? quotationOwner : undefined}>
                      {quotationOwner}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Compact Pagination Footer */}
      <div className="px-3 sm:px-4 py-2 border-t border-slate-200/80 bg-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-600">
        <div>
          Total Records:{" "}
          <span className="font-medium text-slate-900">{filteredAccounts.length}</span>
          {filteredAccounts.length > 0 && (
            <span className="text-slate-500">
              {" "}
              (Showing {(safePage - 1) * pageSize + 1}–
              {Math.min(safePage * pageSize, filteredAccounts.length)})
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
