"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  History,
  Loader2,
  Pencil,
  Plus,
  Printer,
  Trash2,
  X,
} from "lucide-react";
import { CURRENCY_OPTIONS } from "@/lib/constants";

interface QuotationLineItem {
  description?: string;
  name?: string;
  item_name?: string;
  qty?: number | string;
  quantity?: number | string;
  unit?: string;
  rate?: number | string;
  unit_price?: number | string;
  amount?: number | string;
  total?: number | string;
}

interface QuotationRevisionEntry {
  revision?: string;
  date?: string;
  by?: string;
  amount?: number | string;
  note?: string;
  approval_status?: string;
}

interface QuotationDetailRecord {
  id: string;
  quotation_number: string;
  old_quotation_no?: string;
  link_type: string;
  quotation_date?: string | null;
  valid_until?: string | null;
  project_name?: string;
  product_group?: string;
  hsn_sac_code?: string;
  r0_amount?: string | number | null;
  account_name?: string;
  contact_person?: string;
  product_name?: string;
  current_revision?: string;
  quotation_logo?: string;
  organization_name?: string;
  organization_address?: string;
  organization_email?: string;
  organization_phone?: string;
  organization_gstin?: string;
  organization_state_code?: string;
  currency?: string;
  client_address_line1?: string;
  client_address_line2?: string;
  client_address_line3?: string;
  client_telephone?: string;
  client_email?: string;
  client_gstin?: string;
  client_state_code?: string;
  items?: QuotationLineItem[];
  subtotal?: string | number;
  tax_amount?: string | number;
  other_charges?: string | number;
  total_amount?: string | number;
  delivery_terms?: string;
  payment_terms?: string;
  warranty_terms?: string;
  notes?: string;
  quotation_owner?: string;
  status?: string;
  approval_status?: string;
  revisions?: QuotationRevisionEntry[];
}

function formatDate(val?: string | null): string {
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
  const num = Number(val || 0);
  return `₹ ${(Number.isFinite(num) ? num : 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function numberToWordsInr(amount: number): string {
  const rounded = Math.round(Number.isFinite(amount) ? Math.max(0, amount) : 0);
  if (rounded === 0) return "Zero Rupees Only.";

  const ones = [
    "",
    "One",
    "Two",
    "Three",
    "Four",
    "Five",
    "Six",
    "Seven",
    "Eight",
    "Nine",
    "Ten",
    "Eleven",
    "Twelve",
    "Thirteen",
    "Fourteen",
    "Fifteen",
    "Sixteen",
    "Seventeen",
    "Eighteen",
    "Nineteen",
  ];
  const tens = [
    "",
    "",
    "Twenty",
    "Thirty",
    "Forty",
    "Fifty",
    "Sixty",
    "Seventy",
    "Eighty",
    "Ninety",
  ];

  const twoDigits = (n: number): string => {
    if (n < 20) return ones[n];
    return `${tens[Math.floor(n / 10)]}${n % 10 ? ` ${ones[n % 10]}` : ""}`;
  };

  const parts: string[] = [];
  const crore = Math.floor(rounded / 10000000);
  const lakh = Math.floor((rounded % 10000000) / 100000);
  const thousand = Math.floor((rounded % 100000) / 1000);
  const hundred = Math.floor((rounded % 1000) / 100);
  const rest = rounded % 100;

  if (crore) parts.push(`${twoDigits(crore)} Crore`);
  if (lakh) parts.push(`${twoDigits(lakh)} Lakh`);
  if (thousand) parts.push(`${twoDigits(thousand)} Thousand`);
  if (hundred) parts.push(`${ones[hundred]} Hundred`);
  if (rest) parts.push(twoDigits(rest));

  return `${parts.join(" ").trim()} Rupees Only.`;
}

function getStatusBadgeClass(status?: string): string {
  const s = String(status || "Open").trim().toLowerCase();
  if (s.includes("approved")) {
    return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }
  if (s.includes("rejected")) {
    return "bg-red-50 text-[#C8102E] border-red-200";
  }
  if (s.includes("pending")) {
    return "bg-amber-50 text-amber-700 border-amber-200";
  }
  return "bg-blue-50 text-blue-700 border-blue-200";
}

function EditableDetailRow({
  fieldKey,
  label,
  value,
  displayValue,
  type = "text",
  options,
  isEditing,
  draftValue,
  onStartEdit,
  onChangeDraft,
  onCommit,
  onCancel,
}: {
  fieldKey: string;
  label: string;
  value?: string | null;
  displayValue?: string | null;
  type?: "text" | "date" | "select" | "textarea";
  options?: readonly string[];
  isEditing: boolean;
  draftValue: string;
  onStartEdit: (fieldKey: string, initialValue: string) => void;
  onChangeDraft: (val: string) => void;
  onCommit: (fieldKey: string, val: string) => void;
  onCancel: () => void;
}) {
  const shown =
    displayValue !== undefined
      ? displayValue && String(displayValue).trim()
        ? displayValue
        : "—"
      : value && String(value).trim()
      ? value
      : "—";

  return (
    <div className="grid grid-cols-12 gap-2 py-1.5 border-b border-slate-100 last:border-b-0 text-xs items-center">
      <div className="col-span-5 text-slate-500 font-normal">{label}</div>
      <div className="col-span-7">
        {isEditing ? (
          type === "select" && options ? (
            <select
              autoFocus
              value={draftValue}
              onChange={(e) => {
                onChangeDraft(e.target.value);
                onCommit(fieldKey, e.target.value);
              }}
              onBlur={() => onCommit(fieldKey, draftValue)}
              onKeyDown={(e) => {
                if (e.key === "Escape") onCancel();
              }}
              className="w-full h-7 px-2 rounded border border-[#C8102E] bg-white text-xs text-slate-900 focus:outline-none"
            >
              {options.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          ) : type === "textarea" ? (
            <textarea
              autoFocus
              rows={2}
              value={draftValue}
              onChange={(e) => onChangeDraft(e.target.value)}
              onBlur={() => onCommit(fieldKey, draftValue)}
              onKeyDown={(e) => {
                if (e.key === "Escape") onCancel();
              }}
              className="w-full px-2 py-1 rounded border border-[#C8102E] bg-white text-xs text-slate-900 focus:outline-none"
            />
          ) : (
            <input
              autoFocus
              type={type}
              value={draftValue}
              onChange={(e) => onChangeDraft(e.target.value)}
              onBlur={() => onCommit(fieldKey, draftValue)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  onCommit(fieldKey, draftValue);
                } else if (e.key === "Escape") {
                  onCancel();
                }
              }}
              className="w-full h-7 px-2 rounded border border-[#C8102E] bg-white text-xs text-slate-900 focus:outline-none"
            />
          )
        ) : (
          <button
            type="button"
            onClick={() => onStartEdit(fieldKey, String(value || ""))}
            className="group w-full text-left flex items-center justify-between gap-2 rounded px-1.5 py-0.5 -mx-1.5 hover:bg-slate-50 cursor-pointer transition-colors"
            title={`Click to edit ${label}`}
          >
            <span className="text-slate-900 font-medium break-words">{shown}</span>
            <Pencil className="w-3 h-3 text-slate-400 group-hover:text-[#C8102E] opacity-0 group-hover:opacity-100 flex-shrink-0 transition-opacity print:hidden" />
          </button>
        )}
      </div>
    </div>
  );
}

export default function QuotationDetailWorkspace({
  quotationId,
}: {
  quotationId: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedRev = (searchParams.get("rev") || "").trim();

  const [quotation, setQuotation] = useState<QuotationDetailRecord | null>(null);
  const [revisionCycle, setRevisionCycle] = useState<QuotationRevisionEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [userRole, setUserRole] = useState("");
  const [userName, setUserName] = useState("Admin");
  const [confirmAction, setConfirmAction] = useState<"approve" | "delete" | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [editingField, setEditingField] = useState<string | null>(null);
  const [draftValue, setDraftValue] = useState("");
  const [autoSaveState, setAutoSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");

  useEffect(() => {
    try {
      const stored = localStorage.getItem("swati_auth_user");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed?.role) setUserRole(String(parsed.role).trim().toLowerCase());
        if (parsed?.name) setUserName(String(parsed.name));
      }
    } catch {
      // ignore
    }
  }, []);

  const loadQuotation = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/quotations/${quotationId}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok || !data.success || !data.quotation) {
        setError(data.error || "Quotation not found.");
        setQuotation(null);
        setRevisionCycle([]);
        return;
      }
      const q: QuotationDetailRecord = data.quotation;
      setQuotation(q);

      const rawRevs: QuotationRevisionEntry[] =
        Array.isArray(data.revision_cycle) && data.revision_cycle.length > 0
          ? data.revision_cycle
          : Array.isArray(q.revisions) && q.revisions.length > 0
          ? q.revisions
          : [
              {
                revision: q.current_revision || "R0",
                date: q.quotation_date || "",
                by: q.quotation_owner || "Admin",
                amount: q.r0_amount ?? q.total_amount ?? 0,
                note: "Initial quotation",
              },
            ];

      const parseRevNum = (r?: string) => {
        const m = /^R(\d+)$/i.exec(String(r || "R0").trim());
        return m ? parseInt(m[1], 10) : 0;
      };
      setRevisionCycle(
        [...rawRevs].sort((a, b) => parseRevNum(a.revision) - parseRevNum(b.revision))
      );
    } catch (err) {
      console.error("Failed to load quotation:", err);
      setError("Failed to load quotation details.");
    } finally {
      setLoading(false);
    }
  }, [quotationId]);

  useEffect(() => {
    loadQuotation();
  }, [loadQuotation]);

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-slate-200/90 py-16 flex items-center justify-center space-x-2 text-xs text-slate-500">
        <Loader2 className="w-4 h-4 animate-spin text-[#C8102E]" />
        <span>Loading quotation details...</span>
      </div>
    );
  }

  if (error && !quotation) {
    return (
      <div className="bg-white rounded-xl border border-slate-200/90 p-6 space-y-3 max-w-4xl mx-auto">
        <div className="flex items-center space-x-2 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-[#C8102E]">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error || "Quotation not found."}</span>
        </div>
        <Link
          href="/admin/dashboard?tab=quotations&view=list"
          className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Quotations</span>
        </Link>
      </div>
    );
  }

  if (!quotation) return null;

  const selectedRev = requestedRev
    ? revisionCycle.find(
        (r) => String(r.revision || "").trim().toUpperCase() === requestedRev.toUpperCase()
      )
    : undefined;

  const displayRevision =
    selectedRev?.revision || (requestedRev || quotation.current_revision || "R0");
  const displayQuotationNumber = requestedRev
    ? /-R\d+$/i.test(quotation.quotation_number)
      ? quotation.quotation_number.replace(/-R\d+$/i, `-${displayRevision}`)
      : `${quotation.quotation_number}-${displayRevision}`
    : quotation.quotation_number;
  const displayDate = selectedRev?.date || quotation.quotation_date;
  const displayOwner = selectedRev?.by || quotation.quotation_owner;
  const displayTotal = Number(
    selectedRev?.amount ?? quotation.total_amount ?? quotation.r0_amount ?? 0
  );

  const hasApprovedRev =
    revisionCycle.some(
      (r) => String(r.approval_status || "").trim().toLowerCase() === "approved"
    ) ||
    String(quotation.approval_status || "").trim().toLowerCase() === "approved" ||
    String(quotation.status || "").trim().toLowerCase() === "approved";

  const displayStatus =
    String(selectedRev?.approval_status || "").trim().toLowerCase() === "approved"
      ? "Approved"
      : quotation.approval_status && quotation.approval_status !== "Pending"
      ? quotation.approval_status
      : quotation.status || "Open";

  const isAdmin = userRole === "admin";
  const canApprove = Boolean(userRole) && !hasApprovedRev;
  const canDelete = isAdmin;

  const items = Array.isArray(quotation.items) ? quotation.items : [];
  const effectiveItems: QuotationLineItem[] =
    items.length > 0
      ? items
      : [
          {
            description:
              quotation.product_name || quotation.project_name || "Quotation Summary",
            qty: 1,
            unit: "Lot",
            rate: displayTotal,
            amount: displayTotal,
          },
        ];
  const subtotalNum =
    items.length > 0
      ? Number(quotation.subtotal ?? displayTotal)
      : displayTotal;
  const grandTotalNum = subtotalNum;

  const fullAddress = [
    quotation.client_address_line1,
    quotation.client_address_line2,
    quotation.client_address_line3,
  ]
    .map((x) => String(x || "").trim())
    .filter(Boolean)
    .join(", ");

  const handleConfirmApprove = async () => {
    if (submitting) return;
    setSubmitting(true);
    setError("");
    setSuccessMsg("");
    try {
      const res = await fetch(`/api/quotations/${quotation.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          approval_status: "Approved",
          status: "Approved",
          approved_revision: displayRevision,
          updated_by: userName,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || "Failed to approve quotation.");
        return;
      }
      setConfirmAction(null);
      setSuccessMsg(`Quotation ${displayQuotationNumber} (${displayRevision}) approved successfully.`);
      await loadQuotation();
    } catch {
      setError("Network error while approving quotation.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!canDelete || submitting) return;
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch(`/api/quotations/${quotation.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || "Failed to delete quotation.");
        return;
      }
      router.push("/admin/dashboard?tab=quotations&view=list");
    } catch {
      setError("Network error while deleting quotation.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartEdit = (fieldKey: string, initialValue: string) => {
    setEditingField(fieldKey);
    setDraftValue(initialValue);
  };

  const handleCancelEdit = () => {
    setEditingField(null);
    setDraftValue("");
  };

  const handleCommitInlineEdit = async (fieldKey: string, rawVal: string) => {
    setEditingField(null);
    if (!quotation) return;
    const trimmed = rawVal.trim();

    const payload: Record<string, unknown> = {
      inline_edit: true,
      updated_by: userName,
    };
    if (fieldKey === "full_address") {
      if (trimmed === fullAddress) return;
      payload.client_address_line1 = trimmed;
      payload.client_address_line2 = "";
      payload.client_address_line3 = "";
    } else {
      const currentVal = String(
        (quotation as unknown as Record<string, unknown>)[fieldKey] ?? ""
      ).trim();
      if (trimmed === currentVal) return;
      payload[fieldKey] = trimmed;
    }

    setAutoSaveState("saving");
    setError("");
    try {
      const res = await fetch(`/api/quotations/${quotation.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.success || !data.quotation) {
        setAutoSaveState("error");
        setError(data.error || "Failed to auto-save changes.");
        return;
      }
      setQuotation(data.quotation);
      setAutoSaveState("saved");
      setTimeout(() => {
        setAutoSaveState((cur) => (cur === "saved" ? "idle" : cur));
      }, 2200);
    } catch {
      setAutoSaveState("error");
      setError("Network error while auto-saving.");
    }
  };

  const handleSaveItemsAndTotals = async (nextItems: QuotationLineItem[]) => {
    if (!quotation) return;
    const normalizedItems = nextItems.map((it) => {
      const q = Number(it.qty ?? it.quantity ?? 1) || 0;
      const r = Number(it.rate ?? it.unit_price ?? 0) || 0;
      const a = Number((q * r).toFixed(2));
      return {
        description: String(it.description || it.name || it.item_name || "").trim() || "Item",
        qty: q,
        unit: String(it.unit || "Nos").trim() || "Nos",
        rate: r,
        amount: a,
      };
    });
    const nextSubtotal = Number(
      normalizedItems.reduce((sum, it) => sum + (Number(it.amount) || 0), 0).toFixed(2)
    );
    const nextTotal = nextSubtotal;

    setAutoSaveState("saving");
    setError("");
    try {
      const res = await fetch(`/api/quotations/${quotation.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: normalizedItems,
          subtotal: nextSubtotal,
          tax_amount: 0,
          other_charges: 0,
          total_amount: nextTotal,
          inline_edit: true,
          updated_by: userName,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success || !data.quotation) {
        setAutoSaveState("error");
        setError(data.error || "Failed to auto-save line items.");
        return;
      }
      setQuotation(data.quotation);
      setAutoSaveState("saved");
      setTimeout(() => {
        setAutoSaveState((cur) => (cur === "saved" ? "idle" : cur));
      }, 2200);
    } catch {
      setAutoSaveState("error");
      setError("Network error while auto-saving line items.");
    }
  };

  const handleCommitLineItemCell = async (
    rowIdx: number,
    col: "description" | "qty" | "unit" | "rate",
    rawVal: string
  ) => {
    setEditingField(null);
    const base = [...effectiveItems];
    const target = { ...(base[rowIdx] || {}) };
    if (col === "description") {
      target.description = rawVal.trim() || "Item";
    } else if (col === "unit") {
      target.unit = rawVal.trim() || "Nos";
    } else if (col === "qty") {
      const num = Number(rawVal);
      if (!Number.isFinite(num) || num < 0) return;
      target.qty = num;
    } else if (col === "rate") {
      const num = Number(rawVal);
      if (!Number.isFinite(num) || num < 0) return;
      target.rate = num;
    }
    base[rowIdx] = target;
    await handleSaveItemsAndTotals(base);
  };

  const handleAddLineItem = async () => {
    const next = [
      ...effectiveItems,
      { description: "New Item", qty: 1, unit: "Nos", rate: 0, amount: 0 },
    ];
    await handleSaveItemsAndTotals(next);
  };

  const handleRemoveLineItem = async (rowIdx: number) => {
    if (effectiveItems.length <= 1) return;
    const next = effectiveItems.filter((_, i) => i !== rowIdx);
    await handleSaveItemsAndTotals(next);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-4 w-full font-normal pb-6">
      {/* 1. Top Navigation & Action Bar */}
      <div className="bg-white rounded-xl border border-slate-200/90 shadow-sm px-4 py-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/dashboard?tab=quotations&view=list"
            aria-label="Back to Quotations"
            className="inline-flex items-center space-x-1.5 h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors print:hidden"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Quotations</span>
          </Link>

          <h1 className="text-base sm:text-lg font-semibold text-slate-900 tracking-tight">
            {displayQuotationNumber}
          </h1>

          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusBadgeClass(
              displayStatus
            )}`}
          >
            {displayStatus}
          </span>

          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-50 text-[#C8102E] border border-red-200">
            {displayRevision}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 print:hidden">
          {autoSaveState === "saving" && (
            <span className="inline-flex items-center space-x-1 text-[11px] text-slate-500 mr-1">
              <Loader2 className="w-3 h-3 animate-spin text-[#C8102E]" />
              <span>Saving...</span>
            </span>
          )}
          {autoSaveState === "saved" && (
            <span className="inline-flex items-center space-x-1 text-[11px] text-emerald-700 mr-1">
              <CheckCircle2 className="w-3 h-3" />
              <span>Saved</span>
            </span>
          )}
          {canApprove && (
            <button
              type="button"
              onClick={() => setConfirmAction("approve")}
              aria-label="Approve Quotation"
              className="inline-flex items-center space-x-1.5 h-8 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium transition-colors"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Approve</span>
            </button>
          )}

          {canDelete && (
            <button
              type="button"
              onClick={() => setConfirmAction("delete")}
              aria-label="Delete Quotation"
              className="inline-flex items-center space-x-1.5 h-8 px-3 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-[#C8102E] text-xs font-medium transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => window.print()}
            aria-label="Print or Download PDF"
            className="inline-flex items-center space-x-1.5 h-8 px-3 rounded-lg bg-[#C8102E] hover:bg-[#A60D25] text-white text-xs font-medium transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / PDF</span>
          </button>

          <button
            type="button"
            onClick={() => router.push("/admin/dashboard?tab=quotations&view=list")}
            aria-label="Close Quotation Details"
            className="inline-flex items-center space-x-1.5 h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
            <span>Close</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center space-x-2 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-[#C8102E]">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="flex items-center space-x-2 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-700">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {confirmAction && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <span className="text-xs text-amber-900">
            {confirmAction === "approve"
              ? `Confirm approving ${displayQuotationNumber} (${displayRevision})?`
              : `Are you sure you want to permanently delete ${displayQuotationNumber}?`}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={submitting}
              onClick={() => setConfirmAction(null)}
              className="h-7 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs text-slate-700"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={confirmAction === "approve" ? handleConfirmApprove : handleConfirmDelete}
              className={`inline-flex items-center space-x-1.5 h-7 px-3.5 rounded-lg text-white text-xs font-medium disabled:opacity-60 ${
                confirmAction === "approve"
                  ? "bg-emerald-600 hover:bg-emerald-700"
                  : "bg-[#C8102E] hover:bg-[#A60D25]"
              }`}
            >
              {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{confirmAction === "approve" ? "Confirm Approve" : "Confirm Delete"}</span>
            </button>
          </div>
        </div>
      )}

      {/* 2. Customer Details & Sales/Project Information (Equal Height) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-sm p-4 sm:p-5 flex flex-col">
          <h2 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-2 mb-2">
            Customer Details
          </h2>
          <div className="flex-1">
            <EditableDetailRow
              fieldKey="account_name"
              label="Customer Name"
              value={quotation.account_name}
              isEditing={editingField === "account_name"}
              draftValue={draftValue}
              onStartEdit={handleStartEdit}
              onChangeDraft={setDraftValue}
              onCommit={handleCommitInlineEdit}
              onCancel={handleCancelEdit}
            />
            <EditableDetailRow
              fieldKey="contact_person"
              label="Contact Person"
              value={quotation.contact_person}
              isEditing={editingField === "contact_person"}
              draftValue={draftValue}
              onStartEdit={handleStartEdit}
              onChangeDraft={setDraftValue}
              onCommit={handleCommitInlineEdit}
              onCancel={handleCancelEdit}
            />
            <EditableDetailRow
              fieldKey="client_email"
              label="Email"
              value={quotation.client_email}
              isEditing={editingField === "client_email"}
              draftValue={draftValue}
              onStartEdit={handleStartEdit}
              onChangeDraft={setDraftValue}
              onCommit={handleCommitInlineEdit}
              onCancel={handleCancelEdit}
            />
            <EditableDetailRow
              fieldKey="client_gstin"
              label="GSTIN"
              value={quotation.client_gstin}
              isEditing={editingField === "client_gstin"}
              draftValue={draftValue}
              onStartEdit={handleStartEdit}
              onChangeDraft={setDraftValue}
              onCommit={handleCommitInlineEdit}
              onCancel={handleCancelEdit}
            />
            <EditableDetailRow
              fieldKey="full_address"
              label="Address"
              type="textarea"
              value={fullAddress}
              isEditing={editingField === "full_address"}
              draftValue={draftValue}
              onStartEdit={handleStartEdit}
              onChangeDraft={setDraftValue}
              onCommit={handleCommitInlineEdit}
              onCancel={handleCancelEdit}
            />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/90 shadow-sm p-4 sm:p-5 flex flex-col">
          <h2 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-2 mb-2">
            Sales &amp; Project Information
          </h2>
          <div className="flex-1">
            <EditableDetailRow
              fieldKey="quotation_owner"
              label="Account Owner"
              value={displayOwner}
              isEditing={editingField === "quotation_owner"}
              draftValue={draftValue}
              onStartEdit={handleStartEdit}
              onChangeDraft={setDraftValue}
              onCommit={handleCommitInlineEdit}
              onCancel={handleCancelEdit}
            />
            <EditableDetailRow
              fieldKey="quotation_date"
              label="Quotation Date"
              type="date"
              value={quotation.quotation_date}
              displayValue={formatDate(displayDate)}
              isEditing={editingField === "quotation_date"}
              draftValue={draftValue}
              onStartEdit={handleStartEdit}
              onChangeDraft={setDraftValue}
              onCommit={handleCommitInlineEdit}
              onCancel={handleCancelEdit}
            />
            <EditableDetailRow
              fieldKey="valid_until"
              label="Valid Until"
              type="date"
              value={quotation.valid_until}
              displayValue={formatDate(quotation.valid_until)}
              isEditing={editingField === "valid_until"}
              draftValue={draftValue}
              onStartEdit={handleStartEdit}
              onChangeDraft={setDraftValue}
              onCommit={handleCommitInlineEdit}
              onCancel={handleCancelEdit}
            />
            <EditableDetailRow
              fieldKey="project_name"
              label="Project Name"
              value={quotation.project_name}
              isEditing={editingField === "project_name"}
              draftValue={draftValue}
              onStartEdit={handleStartEdit}
              onChangeDraft={setDraftValue}
              onCommit={handleCommitInlineEdit}
              onCancel={handleCancelEdit}
            />
            <EditableDetailRow
              fieldKey="old_quotation_no"
              label="Customer Ref No."
              value={quotation.old_quotation_no}
              isEditing={editingField === "old_quotation_no"}
              draftValue={draftValue}
              onStartEdit={handleStartEdit}
              onChangeDraft={setDraftValue}
              onCommit={handleCommitInlineEdit}
              onCancel={handleCancelEdit}
            />
            <EditableDetailRow
              fieldKey="quotation_date"
              label="Customer Ref Date"
              type="date"
              value={quotation.quotation_date}
              displayValue={formatDate(quotation.quotation_date)}
              isEditing={editingField === "customer_ref_date"}
              draftValue={draftValue}
              onStartEdit={(_, v) => handleStartEdit("customer_ref_date", v)}
              onChangeDraft={setDraftValue}
              onCommit={(_, val) => handleCommitInlineEdit("quotation_date", val)}
              onCancel={handleCancelEdit}
            />
            <EditableDetailRow
              fieldKey="currency"
              label="Currency"
              type="select"
              options={CURRENCY_OPTIONS}
              value={quotation.currency || "INR"}
              isEditing={editingField === "currency"}
              draftValue={draftValue}
              onStartEdit={handleStartEdit}
              onChangeDraft={setDraftValue}
              onCommit={handleCommitInlineEdit}
              onCancel={handleCancelEdit}
            />
          </div>
        </div>
      </div>

      {/* 3. Quotation Line Items */}
      <div className="bg-white rounded-xl border border-slate-200/90 shadow-sm overflow-hidden">
        <div className="px-4 sm:px-5 py-3 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-slate-900">Quotation Line Items</h2>
            <span className="text-[11px] text-slate-500">
              Revision: <span className="font-medium text-[#C8102E]">{displayRevision}</span>
            </span>
          </div>
          <button
            type="button"
            onClick={handleAddLineItem}
            className="inline-flex items-center space-x-1 h-7 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-red-50 hover:border-[#C8102E] hover:text-[#C8102E] text-[11px] font-medium text-slate-700 transition-colors print:hidden"
          >
            <Plus className="w-3 h-3" />
            <span>Add Item</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#8B0D22] text-white">
                <th className="py-2.5 px-3 font-medium whitespace-nowrap w-12">SR</th>
                <th className="py-2.5 px-3 font-medium">Description</th>
                <th className="py-2.5 px-3 font-medium whitespace-nowrap text-right w-24">QTY</th>
                <th className="py-2.5 px-3 font-medium whitespace-nowrap w-24">Unit</th>
                <th className="py-2.5 px-3 font-medium whitespace-nowrap text-right w-32">Rate</th>
                <th className="py-2.5 px-3 font-medium whitespace-nowrap text-right w-32">Amount</th>
                <th className="py-2.5 px-2 font-medium whitespace-nowrap w-10 print:hidden"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {effectiveItems.map((item, idx) => {
                const desc = item.description || item.name || item.item_name || "Quotation Summary";
                const qty = Number(item.qty ?? item.quantity ?? 1) || 0;
                const unit = item.unit || "Nos";
                const rate = Number(item.rate ?? item.unit_price ?? 0) || 0;
                const amt = Number(item.amount ?? item.total ?? qty * rate) || 0;

                const descKey = `item-${idx}-description`;
                const qtyKey = `item-${idx}-qty`;
                const unitKey = `item-${idx}-unit`;
                const rateKey = `item-${idx}-rate`;

                return (
                  <tr key={idx} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-3 text-slate-600">{idx + 1}</td>

                    {/* Description */}
                    <td className="py-2 px-3 text-slate-900 font-medium">
                      {editingField === descKey ? (
                        <input
                          autoFocus
                          type="text"
                          value={draftValue}
                          onChange={(e) => setDraftValue(e.target.value)}
                          onBlur={() => handleCommitLineItemCell(idx, "description", draftValue)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleCommitLineItemCell(idx, "description", draftValue);
                            } else if (e.key === "Escape") {
                              handleCancelEdit();
                            }
                          }}
                          className="w-full h-7 px-2 rounded border border-[#C8102E] bg-white text-xs text-slate-900 focus:outline-none"
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleStartEdit(descKey, String(desc))}
                          className="group w-full text-left flex items-center justify-between gap-2 rounded px-1.5 py-0.5 -mx-1.5 hover:bg-slate-100 cursor-pointer"
                        >
                          <span>{desc}</span>
                          <Pencil className="w-3 h-3 text-slate-400 group-hover:text-[#C8102E] opacity-0 group-hover:opacity-100 flex-shrink-0 print:hidden" />
                        </button>
                      )}
                    </td>

                    {/* QTY */}
                    <td className="py-2 px-3 text-right text-slate-700">
                      {editingField === qtyKey ? (
                        <input
                          autoFocus
                          type="number"
                          step="0.01"
                          value={draftValue}
                          onChange={(e) => setDraftValue(e.target.value)}
                          onBlur={() => handleCommitLineItemCell(idx, "qty", draftValue)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleCommitLineItemCell(idx, "qty", draftValue);
                            } else if (e.key === "Escape") {
                              handleCancelEdit();
                            }
                          }}
                          className="w-20 h-7 px-2 rounded border border-[#C8102E] bg-white text-xs text-right text-slate-900 focus:outline-none"
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleStartEdit(qtyKey, String(qty))}
                          className="group inline-flex items-center justify-end gap-1.5 rounded px-1.5 py-0.5 hover:bg-slate-100 cursor-pointer"
                        >
                          <Pencil className="w-3 h-3 text-slate-400 group-hover:text-[#C8102E] opacity-0 group-hover:opacity-100 print:hidden" />
                          <span>{qty}</span>
                        </button>
                      )}
                    </td>

                    {/* Unit */}
                    <td className="py-2 px-3 text-slate-700">
                      {editingField === unitKey ? (
                        <input
                          autoFocus
                          type="text"
                          value={draftValue}
                          onChange={(e) => setDraftValue(e.target.value)}
                          onBlur={() => handleCommitLineItemCell(idx, "unit", draftValue)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleCommitLineItemCell(idx, "unit", draftValue);
                            } else if (e.key === "Escape") {
                              handleCancelEdit();
                            }
                          }}
                          className="w-20 h-7 px-2 rounded border border-[#C8102E] bg-white text-xs text-slate-900 focus:outline-none"
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleStartEdit(unitKey, String(unit))}
                          className="group inline-flex items-center gap-1.5 rounded px-1.5 py-0.5 -mx-1.5 hover:bg-slate-100 cursor-pointer"
                        >
                          <span>{unit}</span>
                          <Pencil className="w-3 h-3 text-slate-400 group-hover:text-[#C8102E] opacity-0 group-hover:opacity-100 print:hidden" />
                        </button>
                      )}
                    </td>

                    {/* Rate */}
                    <td className="py-2 px-3 text-right text-slate-700">
                      {editingField === rateKey ? (
                        <input
                          autoFocus
                          type="number"
                          step="0.01"
                          value={draftValue}
                          onChange={(e) => setDraftValue(e.target.value)}
                          onBlur={() => handleCommitLineItemCell(idx, "rate", draftValue)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleCommitLineItemCell(idx, "rate", draftValue);
                            } else if (e.key === "Escape") {
                              handleCancelEdit();
                            }
                          }}
                          className="w-28 h-7 px-2 rounded border border-[#C8102E] bg-white text-xs text-right text-slate-900 focus:outline-none"
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleStartEdit(rateKey, String(rate))}
                          className="group inline-flex items-center justify-end gap-1.5 rounded px-1.5 py-0.5 hover:bg-slate-100 cursor-pointer"
                        >
                          <Pencil className="w-3 h-3 text-slate-400 group-hover:text-[#C8102E] opacity-0 group-hover:opacity-100 print:hidden" />
                          <span>{formatInr(rate)}</span>
                        </button>
                      )}
                    </td>

                    {/* Amount */}
                    <td className="py-2.5 px-3 text-right font-medium text-slate-900">
                      {formatInr(amt)}
                    </td>

                    {/* Remove */}
                    <td className="py-2 px-2 text-right print:hidden">
                      {effectiveItems.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveLineItem(idx)}
                          title="Remove Item"
                          className="p-1 rounded text-slate-400 hover:text-[#C8102E] hover:bg-red-50 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Totals & Amount in Words */}
        <div className="px-4 sm:px-5 py-4 border-t border-slate-100 bg-slate-50/50 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div className="text-xs text-slate-700">
            <span className="font-semibold text-slate-900">Amount in Words: </span>
            <span>{numberToWordsInr(grandTotalNum)}</span>
          </div>

          <div className="w-full md:w-72 space-y-1.5 text-xs">
            <div className="flex items-center justify-between text-slate-600">
              <span>Sub Total</span>
              <span className="font-medium text-slate-900">{formatInr(subtotalNum)}</span>
            </div>
            <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-red-50 border border-red-200/80 text-sm font-bold text-[#8B0D22]">
              <span>Grand Total</span>
              <span>{formatInr(grandTotalNum)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Commercial Terms & Conditions */}
      <div className="bg-white rounded-xl border border-slate-200/90 shadow-sm p-4 sm:p-5">
        <h2 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-2 mb-2">
          Commercial Terms &amp; Conditions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
          <EditableDetailRow
            fieldKey="delivery_terms"
            label="Delivery"
            value={quotation.delivery_terms}
            isEditing={editingField === "delivery_terms"}
            draftValue={draftValue}
            onStartEdit={handleStartEdit}
            onChangeDraft={setDraftValue}
            onCommit={handleCommitInlineEdit}
            onCancel={handleCancelEdit}
          />
          <EditableDetailRow
            fieldKey="payment_terms"
            label="Payment"
            value={quotation.payment_terms}
            isEditing={editingField === "payment_terms"}
            draftValue={draftValue}
            onStartEdit={handleStartEdit}
            onChangeDraft={setDraftValue}
            onCommit={handleCommitInlineEdit}
            onCancel={handleCancelEdit}
          />
          <EditableDetailRow
            fieldKey="warranty_terms"
            label="Warranty"
            value={quotation.warranty_terms}
            isEditing={editingField === "warranty_terms"}
            draftValue={draftValue}
            onStartEdit={handleStartEdit}
            onChangeDraft={setDraftValue}
            onCommit={handleCommitInlineEdit}
            onCancel={handleCancelEdit}
          />
          <EditableDetailRow
            fieldKey="notes"
            label="Notes"
            type="textarea"
            value={quotation.notes}
            isEditing={editingField === "notes"}
            draftValue={draftValue}
            onStartEdit={handleStartEdit}
            onChangeDraft={setDraftValue}
            onCommit={handleCommitInlineEdit}
            onCancel={handleCancelEdit}
          />
        </div>
      </div>

      {/* 5. Revision History Section */}
      <div className="bg-white rounded-xl border border-slate-200/90 shadow-sm p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-[#C8102E]" />
            <h2 className="text-sm font-semibold text-slate-900">Revision History</h2>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-700">
              Current: {quotation.current_revision || "R0"}
            </span>
          </div>

          <Link
            href={`/admin/dashboard?tab=quotations&view=revisions&id=${quotation.id}`}
            className="text-xs font-medium text-[#C8102E] hover:underline print:hidden"
          >
            Open Full Revision History →
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {revisionCycle.map((rev, idx) => {
            const revLabel = rev.revision || `R${idx}`;
            const isSelected =
              revLabel.toUpperCase() === displayRevision.toUpperCase();
            const isApprovedRev =
              String(rev.approval_status || "").trim().toLowerCase() === "approved";

            return (
              <Link
                key={`rev-pill-${revLabel}-${idx}`}
                href={`/admin/dashboard?tab=quotations&view=detail&id=${quotation.id}&rev=${encodeURIComponent(
                  revLabel
                )}`}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs transition-colors ${
                  isSelected
                    ? "bg-[#C8102E] text-white border-[#C8102E]"
                    : "bg-slate-50 text-slate-800 border-slate-200 hover:bg-red-50 hover:border-[#C8102E]"
                }`}
              >
                <span className="font-semibold">{revLabel}:</span>
                <span className="font-medium">
                  {formatInr(rev.amount ?? quotation.r0_amount ?? quotation.total_amount)}
                </span>
                {isApprovedRev && (
                  <span
                    className={`px-1.5 py-0.2 rounded text-[10px] font-medium ${
                      isSelected
                        ? "bg-white/20 text-white"
                        : "bg-emerald-100 text-emerald-700"
                    }`}
                  >
                    Approved
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
