"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  History,
  Loader2,
  Upload,
  X,
} from "lucide-react";
import { CURRENCY_OPTIONS } from "@/lib/constants";

interface GenerateQuotationWorkspaceProps {
  editQuotationId?: string;
  reviseMode?: boolean;
  defaultLinkType?: "ACCOUNT" | "DEAL";
  isModal?: boolean;
  onClose?: () => void;
  onSaved?: () => void;
}

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getDatePlusDaysIso(days: number): string {
  const now = new Date();
  now.setDate(now.getDate() + days);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export default function GenerateQuotationWorkspace({
  editQuotationId,
  reviseMode = false,
  defaultLinkType = "ACCOUNT",
  isModal = false,
  onClose,
  onSaved,
}: GenerateQuotationWorkspaceProps) {
  const router = useRouter();
  const isEditMode = Boolean(editQuotationId);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [revisionHistory, setRevisionHistory] = useState<
    Array<{ revision?: string; date?: string; by?: string; amount?: number; note?: string }>
  >([]);
  const [baseR0Amount, setBaseR0Amount] = useState<number | null>(null);
  const [userName, setUserName] = useState("Admin");

  const [form, setForm] = useState({
    link_type: defaultLinkType,
    account_id: "",
    quotation_date: getTodayIso(),
    valid_until: getDatePlusDaysIso(7),
    project_name: "",
    hsn_sac_code: "",
    r0_amount: "",
    account_name: "",
    contact_person: "",
    product_name: "",
    current_revision: "R0",
    quotation_logo: "/images/swati-emblem.png",
    quotation_number: `SSIPL/${new Date().getFullYear()}/1001-R0`,
    organization_name: "Swati Switchgears India Pvt Ltd",
    organization_address:
      "36 Shubhlaxmi Industrial Estate, Sarkhej Bavla Road, Changodar, Ahmedabad - 382210",
    organization_email: "",
    organization_phone: "",
    organization_gstin: "24AAACZ0615P1Z7",
    organization_state_code: "24",
    currency: "INR",
    client_address_line1: "",
    client_address_line2: "",
    client_address_line3: "",
    client_telephone: "",
    client_email: "",
    client_gstin: "",
    client_state_code: "",
  });

  useEffect(() => {
    try {
      const stored = localStorage.getItem("swati_auth_user");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed?.name) setUserName(String(parsed.name));
        if (!editQuotationId && parsed?.email) {
          setForm((prev) =>
            prev.organization_email
              ? prev
              : { ...prev, organization_email: String(parsed.email).trim() }
          );
        }
      }
    } catch {
      // ignore
    }
  }, [editQuotationId]);

  useEffect(() => {
    async function loadDeps() {
      try {
        if (!editQuotationId) {
          const qRes = await fetch("/api/quotations", { cache: "no-store" });
          if (qRes.ok) {
            const qData = await qRes.json();
            if (qData.nextQuotationNo) {
              setForm((prev) => ({ ...prev, quotation_number: qData.nextQuotationNo }));
            }
          }
          return;
        }

        const detailRes = await fetch(`/api/quotations/${editQuotationId}`, {
          cache: "no-store",
        });
        if (detailRes.ok) {
          const detailData = await detailRes.json();
          const q = detailData.quotation;
          if (q) {
            const nextRev =
              detailData.next_revision ||
              `R${((/^R(\d+)$/i.exec(String(q.current_revision || "R0"))?.[1] ? parseInt(/^R(\d+)$/i.exec(String(q.current_revision || "R0"))![1], 10) : 0) + 1)}`;
            const qNoStr = String(q.quotation_number || "").trim();
            const nextQNo =
              detailData.next_quotation_number ||
              (!qNoStr
                ? ""
                : /-R\d+$/i.test(qNoStr)
                ? qNoStr.replace(/-R\d+$/i, `-${nextRev}`)
                : `${qNoStr}-${nextRev}`);

            const r0Baseline =
              q.r0_amount !== null && q.r0_amount !== undefined
                ? Number(q.r0_amount)
                : q.total_amount !== null && q.total_amount !== undefined
                ? Number(q.total_amount)
                : null;
            setBaseR0Amount(r0Baseline);

            const revs =
              Array.isArray(detailData.revision_cycle) && detailData.revision_cycle.length > 0
                ? detailData.revision_cycle
                : Array.isArray(q.revisions) && q.revisions.length > 0
                ? q.revisions
                : [
                    {
                      revision: "R0",
                      date: q.quotation_date || "",
                      by: q.quotation_owner || "Admin",
                      amount: r0Baseline ?? 0,
                      note: "Initial quotation generated",
                    },
                  ];
            setRevisionHistory(revs);

            setForm({
              link_type: q.link_type === "DEAL" ? "DEAL" : "ACCOUNT",
              account_id: q.account_id || "",
              quotation_date: reviseMode ? getTodayIso() : q.quotation_date || getTodayIso(),
              valid_until: reviseMode ? getDatePlusDaysIso(7) : q.valid_until || getDatePlusDaysIso(7),
              project_name: q.project_name || "",
              hsn_sac_code: q.hsn_sac_code || "",
              r0_amount: reviseMode
                ? ""
                : r0Baseline !== null
                ? String(r0Baseline)
                : "",
              account_name: q.account_name || "",
              contact_person: q.contact_person || "",
              product_name: q.product_name || "",
              current_revision: reviseMode ? nextRev : q.current_revision || "R0",
              quotation_logo: q.quotation_logo || "/images/swati-emblem.png",
              quotation_number: reviseMode ? nextQNo : qNoStr,
              organization_name: q.organization_name || "Swati Switchgears India Pvt Ltd",
              organization_address: q.organization_address || "",
              organization_email: q.organization_email || "",
              organization_phone: q.organization_phone || "",
              organization_gstin: q.organization_gstin || "",
              organization_state_code: q.organization_state_code || "",
              currency: q.currency || "INR",
              client_address_line1: q.client_address_line1 || "",
              client_address_line2: q.client_address_line2 || "",
              client_address_line3: q.client_address_line3 || "",
              client_telephone: q.client_telephone || "",
              client_email: q.client_email || "",
              client_gstin: q.client_gstin || "",
              client_state_code: q.client_state_code || "",
            });
          }
        }
      } catch (err) {
        console.error("Failed to load quotation dependencies:", err);
      }
    }
    loadDeps();
  }, [editQuotationId, reviseMode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setError("");
    setSuccessMsg("");

    if (!form.account_name.trim() && !form.project_name.trim()) {
      setError("Please enter an Account Name or Project Name.");
      return;
    }

    if (
      reviseMode &&
      (form.r0_amount.trim() === "" || !Number.isFinite(Number(form.r0_amount)))
    ) {
      setError(
        `Please enter the ${form.current_revision || "R1"} Amount before generating the revision.`
      );
      return;
    }

    setSaving(true);
    try {
      const endpoint = isEditMode ? `/api/quotations/${editQuotationId}` : "/api/quotations";
      const method = isEditMode ? "PATCH" : "POST";
      const r0Num = Number(form.r0_amount) || 0;

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          ...(reviseMode ? { action: "revise" } : {}),
          items: [],
          subtotal: r0Num,
          tax_amount: 0,
          total_amount: r0Num,
          quotation_owner: userName,
          added_by: userName,
          updated_by: userName,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || "Failed to generate quotation.");
        return;
      }

      setSuccessMsg(
        isEditMode
          ? `Quotation ${data.quotation.quotation_number} updated successfully.`
          : `Quotation ${data.quotation.quotation_number} generated successfully.`
      );
      if (isModal && onSaved) {
        onSaved();
      } else {
        router.push(`/admin/dashboard?tab=quotations&view=detail&id=${data.quotation.id}`);
      }
    } catch (err) {
      console.error("Failed to save quotation:", err);
      setError("Network error while saving quotation.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-2 w-full font-normal">
      {/* Compact Header Section */}
      <div className="bg-white rounded-xl border border-slate-200/90 px-3 sm:px-4 py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-sm sm:text-base font-medium text-slate-900 tracking-tight">
            {reviseMode
              ? "Generate Next Revision"
              : isEditMode
              ? "Edit Quotation"
              : "Generate Quotation"}
          </h1>
          <span className="text-[11px] font-medium text-[#C8102E] bg-red-50 border border-red-200/80 px-2 py-0.5 rounded">
            Profile: SWATI
          </span>
          <span className="hidden md:inline text-xs text-slate-400">•</span>
          <span className="hidden md:inline text-xs text-slate-500">
            {form.organization_name || "Swati Switchgears India Pvt Ltd"}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Link
            href="/admin/dashboard?tab=quotations&view=upload"
            className="inline-flex items-center space-x-1.5 h-7 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs text-slate-700 transition-colors"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Quotations</span>
          </Link>
          {isModal && onClose ? (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center h-7 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs text-slate-600 transition-colors"
            >
              Cancel
            </button>
          ) : (
            <Link
              href="/admin/dashboard?tab=quotations&view=list"
              className="inline-flex items-center h-7 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs text-slate-600 transition-colors"
            >
              Cancel
            </Link>
          )}
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center space-x-1.5 h-7 px-3.5 rounded-lg bg-[#C8102E] hover:bg-[#A60D25] disabled:opacity-60 text-white text-xs font-medium transition-colors"
          >
            {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>
              {reviseMode ? "Generate Revision" : isEditMode ? "Update" : "Generate"}
            </span>
          </button>
          {isModal && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-500"
              title="Close"
              aria-label="Close modal"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="flex items-center space-x-2 p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-[#C8102E]">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {successMsg && (
        <div className="flex items-center space-x-2 p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-700">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Revision Pipeline & Full History (when editing or revising) */}
      {(reviseMode || revisionHistory.length > 0) && (() => {
        const formatRevDate = (val?: string) => {
          if (!val) return "—";
          const raw = String(val).trim();
          const dmy = /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/.exec(raw);
          if (dmy) return `${dmy[1].padStart(2, "0")}-${dmy[2].padStart(2, "0")}-${dmy[3]}`;
          const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(raw);
          if (iso) return `${iso[3]}-${iso[2]}-${iso[1]}`;
          return raw;
        };

        const sortedHistory = [...revisionHistory].sort((a, b) => {
          const an = parseInt(/^R(\d+)$/i.exec(String(a.revision || "R0"))?.[1] || "0", 10);
          const bn = parseInt(/^R(\d+)$/i.exec(String(b.revision || "R0"))?.[1] || "0", 10);
          return an - bn;
        });

        return (
          <div className="bg-white rounded-xl border border-slate-200/90 px-3 py-2 space-y-2 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center space-x-1 text-[11px] font-medium text-slate-700 mr-1">
                  <History className="w-3.5 h-3.5 text-[#C8102E]" />
                  <span>Revision Pipeline:</span>
                </span>
                {sortedHistory.map((rev, idx, arr) => (
                  <React.Fragment key={`${rev.revision || "R0"}-${idx}`}>
                    <span className="inline-flex items-center px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px] font-medium">
                      {rev.revision || "R0"}
                    </span>
                    {(idx < arr.length - 1 || reviseMode) && (
                      <span className="text-slate-400 text-[11px]">→</span>
                    )}
                  </React.Fragment>
                ))}
                {reviseMode && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded bg-[#C8102E] text-white text-[11px] font-medium">
                    {form.current_revision || "R1"} (New)
                  </span>
                )}
              </div>
              {baseR0Amount !== null && (
                <span className="text-[11px] text-slate-500">
                  R0 Base: ₹ {baseR0Amount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              )}
            </div>

            {sortedHistory.length > 0 && (
              <div
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5 max-h-28 overflow-y-auto pt-1 border-t border-slate-100"
                style={{ scrollbarWidth: "thin" }}
              >
                {sortedHistory.map((rev, idx) => (
                  <div
                    key={`hist-${rev.revision || "R0"}-${idx}`}
                    className="rounded-lg border border-slate-100 bg-slate-50/80 px-2.5 py-1.5 text-[11px] space-y-0.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-[#C8102E]">{rev.revision || "R0"}</span>
                      <span className="text-[10px] text-slate-500">{formatRevDate(rev.date)}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[10px] text-slate-600">
                      <span className="truncate">{rev.by || "Admin"}</span>
                      <span className="font-medium text-slate-800 whitespace-nowrap">
                        ₹ {Number(rev.amount ?? 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                    {rev.note && (
                      <div className="text-[10px] text-slate-500 truncate">{rev.note}</div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })()}

      {/* Balanced Two-Column Layout: Quotation Details & Organization */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
        {/* Quotation Details */}
        <div className="bg-white rounded-xl border border-slate-200/90 p-2.5 sm:p-3 space-y-2">
          <div className="border-b border-slate-100 pb-1">
            <h2 className="text-xs sm:text-sm font-medium text-slate-900">Quotation Details</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] text-slate-600 mb-1">
                Quotation Date <span className="text-[#C8102E]">*</span>
              </label>
              <input
                type="date"
                value={form.quotation_date}
                onChange={(e) => setForm((p) => ({ ...p, quotation_date: e.target.value }))}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#C8102E]"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-600 mb-1">
                Account Name <span className="text-[#C8102E]">*</span>
              </label>
              <input
                type="text"
                value={form.account_name}
                onChange={(e) => setForm((p) => ({ ...p, account_name: e.target.value }))}
                placeholder="Enter account name"
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#C8102E]"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-600 mb-1">Project Name</label>
              <input
                type="text"
                value={form.project_name}
                onChange={(e) => setForm((p) => ({ ...p, project_name: e.target.value }))}
                placeholder="Enter project name"
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#C8102E]"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-600 mb-1">HSN / SAC Code</label>
              <input
                type="text"
                value={form.hsn_sac_code}
                onChange={(e) => setForm((p) => ({ ...p, hsn_sac_code: e.target.value }))}
                placeholder="e.g. 85371000"
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#C8102E]"
              />
            </div>

            {isEditMode && revisionHistory.length > 0 ? (
              <>
                {[...revisionHistory]
                  .sort((a, b) => {
                    const an = parseInt(/^R(\d+)$/i.exec(String(a.revision || "R0"))?.[1] || "0", 10);
                    const bn = parseInt(/^R(\d+)$/i.exec(String(b.revision || "R0"))?.[1] || "0", 10);
                    return an - bn;
                  })
                  .map((rev, idx) => {
                    const revLabel = rev.revision || `R${idx}`;
                    const isLastExisting = !reviseMode && idx === revisionHistory.length - 1;
                    return (
                      <div key={`amt-${revLabel}-${idx}`}>
                        <label className="block text-[11px] text-slate-600 mb-1">
                          {revLabel} Amount
                        </label>
                        {isLastExisting ? (
                          <input
                            type="number"
                            step="0.01"
                            value={form.r0_amount}
                            onChange={(e) => setForm((p) => ({ ...p, r0_amount: e.target.value }))}
                            placeholder="0.00"
                            className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#C8102E]"
                          />
                        ) : (
                          <input
                            type="text"
                            readOnly
                            value={Number(rev.amount ?? 0).toFixed(2)}
                            className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-700 cursor-not-allowed"
                          />
                        )}
                      </div>
                    );
                  })}

                {reviseMode && (
                  <div>
                    <label className="block text-[11px] font-medium text-[#C8102E] mb-1">
                      {form.current_revision || "R1"} Amount
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={form.r0_amount}
                      onChange={(e) => setForm((p) => ({ ...p, r0_amount: e.target.value }))}
                      placeholder="0.00"
                      className="w-full h-8 px-2.5 rounded-lg border border-red-300 bg-white text-xs text-slate-900 focus:outline-none focus:border-[#C8102E]"
                    />
                  </div>
                )}
              </>
            ) : (
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">
                  {reviseMode ? `${form.current_revision || "R1"} Amount` : "R0 Amount"}
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={form.r0_amount}
                  onChange={(e) => setForm((p) => ({ ...p, r0_amount: e.target.value }))}
                  placeholder="0.00"
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#C8102E]"
                />
              </div>
            )}

            <div>
              <label className="block text-[11px] text-slate-600 mb-1">Contact Person</label>
              <input
                type="text"
                value={form.contact_person}
                onChange={(e) => setForm((p) => ({ ...p, contact_person: e.target.value }))}
                placeholder="Contact person name"
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#C8102E]"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-600 mb-1">Product Name</label>
              <input
                type="text"
                value={form.product_name}
                onChange={(e) => setForm((p) => ({ ...p, product_name: e.target.value }))}
                placeholder="Enter product name"
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#C8102E]"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-600 mb-1">Current Revision</label>
              <input
                type="text"
                value={form.current_revision}
                onChange={(e) => setForm((p) => ({ ...p, current_revision: e.target.value }))}
                placeholder="R0"
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#C8102E]"
              />
            </div>
          </div>
        </div>

        {/* Organization Card (No Heading Text, Larger Separate Borderless Logo) */}
        <div className="bg-white rounded-xl border border-slate-200/90 p-2.5 sm:p-3 space-y-2">
          <div className="flex items-center">
            <Image
              src={form.quotation_logo || "/images/swati-emblem.png"}
              alt="Swati Logo"
              width={96}
              height={96}
              className="w-20 h-20 sm:w-24 sm:h-24 object-contain"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] text-slate-600 mb-1">Quotation Number</label>
              <input
                type="text"
                value={form.quotation_number}
                onChange={(e) => setForm((p) => ({ ...p, quotation_number: e.target.value }))}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#C8102E]"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-600 mb-1">Valid Until</label>
              <input
                type="date"
                value={form.valid_until}
                onChange={(e) => setForm((p) => ({ ...p, valid_until: e.target.value }))}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#C8102E]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] text-slate-600 mb-1">Organization Name</label>
              <input
                type="text"
                value={form.organization_name}
                onChange={(e) => setForm((p) => ({ ...p, organization_name: e.target.value }))}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#C8102E]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] text-slate-600 mb-1">Organization Address</label>
              <input
                type="text"
                value={form.organization_address}
                onChange={(e) => setForm((p) => ({ ...p, organization_address: e.target.value }))}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#C8102E]"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-600 mb-1">Organization Email</label>
              <input
                type="email"
                value={form.organization_email}
                onChange={(e) => setForm((p) => ({ ...p, organization_email: e.target.value }))}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#C8102E]"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-600 mb-1">Organization Phone</label>
              <input
                type="text"
                value={form.organization_phone}
                onChange={(e) => setForm((p) => ({ ...p, organization_phone: e.target.value }))}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#C8102E]"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-600 mb-1">GSTIN</label>
              <input
                type="text"
                value={form.organization_gstin}
                onChange={(e) => setForm((p) => ({ ...p, organization_gstin: e.target.value }))}
                placeholder="Organization GSTIN"
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#C8102E]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">State Code</label>
                <input
                  type="text"
                  value={form.organization_state_code}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, organization_state_code: e.target.value }))
                  }
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#C8102E]"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-600 mb-1">Currency</label>
                <select
                  value={form.currency}
                  onChange={(e) => setForm((p) => ({ ...p, currency: e.target.value }))}
                  className="w-full h-8 px-2 rounded-lg border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:border-[#C8102E]"
                >
                  {CURRENCY_OPTIONS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Compact Client Details */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-2.5 sm:p-3 space-y-2">
        <div className="border-b border-slate-100 pb-1">
          <h2 className="text-xs sm:text-sm font-medium text-slate-900">Client Details</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          <div>
            <label className="block text-[11px] text-slate-600 mb-1">Address Line 1</label>
            <input
              type="text"
              value={form.client_address_line1}
              onChange={(e) => setForm((p) => ({ ...p, client_address_line1: e.target.value }))}
              placeholder="Street / Plot / Estate"
              className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#C8102E]"
            />
          </div>

          <div>
            <label className="block text-[11px] text-slate-600 mb-1">Address Line 2</label>
            <input
              type="text"
              value={form.client_address_line2}
              onChange={(e) => setForm((p) => ({ ...p, client_address_line2: e.target.value }))}
              placeholder="Area / City"
              className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#C8102E]"
            />
          </div>

          <div>
            <label className="block text-[11px] text-slate-600 mb-1">Address Line 3</label>
            <input
              type="text"
              value={form.client_address_line3}
              onChange={(e) => setForm((p) => ({ ...p, client_address_line3: e.target.value }))}
              placeholder="State / Pincode"
              className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#C8102E]"
            />
          </div>

          <div>
            <label className="block text-[11px] text-slate-600 mb-1">Telephone</label>
            <input
              type="text"
              value={form.client_telephone}
              onChange={(e) => setForm((p) => ({ ...p, client_telephone: e.target.value }))}
              placeholder="Client telephone"
              className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#C8102E]"
            />
          </div>

          <div>
            <label className="block text-[11px] text-slate-600 mb-1">Email</label>
            <input
              type="email"
              value={form.client_email}
              onChange={(e) => setForm((p) => ({ ...p, client_email: e.target.value }))}
              placeholder="Client email"
              className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#C8102E]"
            />
          </div>

          <div>
            <label className="block text-[11px] text-slate-600 mb-1">GSTIN</label>
            <input
              type="text"
              value={form.client_gstin}
              onChange={(e) => setForm((p) => ({ ...p, client_gstin: e.target.value }))}
              placeholder="Client GSTIN"
              className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#C8102E]"
            />
          </div>

          <div>
            <label className="block text-[11px] text-slate-600 mb-1">State Code</label>
            <input
              type="text"
              value={form.client_state_code}
              onChange={(e) => setForm((p) => ({ ...p, client_state_code: e.target.value }))}
              placeholder="e.g. 24"
              className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#C8102E]"
            />
          </div>
        </div>
      </div>
    </form>
  );
}
