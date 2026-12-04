"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  FileText,
  History,
  Loader2,
  Paperclip,
} from "lucide-react";

interface RevisionEntry {
  revision?: string;
  date?: string;
  by?: string;
  amount?: number | string;
  note?: string;
  approval_status?: string;
  approved_by?: string;
  approved_at?: string;
}

interface QuotationRecord {
  id: string;
  quotation_number: string;
  old_quotation_no?: string;
  account_id?: string | null;
  quotation_date?: string | null;
  project_name?: string;
  r0_amount?: string | number | null;
  account_name?: string;
  current_revision?: string;
  total_amount?: string | number | null;
  quotation_owner?: string;
  status?: string;
  approval_status?: string;
  uploaded_file_name?: string;
  revisions?: RevisionEntry[];
}

function formatDateDdMmYyyy(val?: string | null): string {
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

function getStatusBadgeClass(status?: string): string {
  const s = String(status || "Open").trim().toLowerCase();
  if (s === "approved") {
    return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }
  if (s === "rejected") {
    return "bg-red-50 text-[#C8102E] border-red-200";
  }
  if (s === "pending") {
    return "bg-amber-50 text-amber-700 border-amber-200";
  }
  return "bg-blue-50 text-blue-700 border-blue-200";
}

function getRevisionQuotationNumber(baseNumber: string, revLabel: string): string {
  const qNo = String(baseNumber || "").trim();
  if (!qNo) return revLabel;
  if (/-R\d+$/i.test(qNo)) {
    return qNo.replace(/-R\d+$/i, `-${revLabel}`);
  }
  return `${qNo}-${revLabel}`;
}

export default function QuotationRevisionHistoryWorkspace({
  quotationId,
}: {
  quotationId: string;
}) {
  const [activeQuotationId, setActiveQuotationId] = useState<string>(quotationId);
  const [quotation, setQuotation] = useState<QuotationRecord | null>(null);
  const [accountQuotations, setAccountQuotations] = useState<QuotationRecord[]>([]);
  const [revisionCycle, setRevisionCycle] = useState<RevisionEntry[]>([]);

  useEffect(() => {
    setActiveQuotationId(quotationId);
  }, [quotationId]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [isAuthorizedApprover, setIsAuthorizedApprover] = useState(false);
  const [userName, setUserName] = useState("Admin");
  const [approving, setApproving] = useState(false);
  const [confirmApproveRev, setConfirmApproveRev] = useState<string | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("swati_auth_user");
      if (stored) {
        const parsed = JSON.parse(stored);
        const role = String(parsed?.role || "").trim().toLowerCase();
        setIsAuthorizedApprover(Boolean(role));
        if (parsed?.name) setUserName(String(parsed.name));
      }
    } catch {
      setIsAuthorizedApprover(false);
    }
  }, []);

  const loadQuotation = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/quotations/${activeQuotationId}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok || !data.success || !data.quotation) {
        setError(data.error || "Quotation not found.");
        setQuotation(null);
        setRevisionCycle([]);
        return;
      }
      const q: QuotationRecord = data.quotation;
      setQuotation(q);

      const rawRevs: RevisionEntry[] =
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
                note: q.old_quotation_no
                  ? `Initial R0 (${q.old_quotation_no})`
                  : "Initial quotation",
              },
            ];

      const parseRevNum = (r?: string) => {
        const m = /^R(\d+)$/i.exec(String(r || "R0").trim());
        return m ? parseInt(m[1], 10) : 0;
      };
      setRevisionCycle(
        [...rawRevs].sort((a, b) => parseRevNum(a.revision) - parseRevNum(b.revision))
      );

      // Load all quotations belonging to this same account for single-by-single switching
      const acctName = String(q.account_name || "").trim();
      const acctId = q.account_id ? String(q.account_id).trim() : "";
      if (acctName || acctId) {
        try {
          const listRes = await fetch(
            `/api/quotations?search=${encodeURIComponent(acctName)}`,
            { cache: "no-store" }
          );
          if (listRes.ok) {
            const listData = await listRes.json();
            const rows: QuotationRecord[] = Array.isArray(listData.quotations)
              ? listData.quotations
              : [];
            const matched = rows.filter((item) => {
              if (acctId && item.account_id) {
                return String(item.account_id).trim() === acctId;
              }
              return (
                acctName &&
                String(item.account_name || "").trim().toLowerCase() === acctName.toLowerCase()
              );
            });
            setAccountQuotations(matched.length > 0 ? matched : [q]);
          } else {
            setAccountQuotations([q]);
          }
        } catch {
          setAccountQuotations([q]);
        }
      } else {
        setAccountQuotations([q]);
      }
    } catch (err) {
      console.error("Failed to fetch revision history:", err);
      setError("Failed to load quotation revision history.");
    } finally {
      setLoading(false);
    }
  }, [activeQuotationId]);

  useEffect(() => {
    loadQuotation();
  }, [loadQuotation]);

  const handleConfirmApprove = async () => {
    if (!quotation || !isAuthorizedApprover || approving) return;
    setApproving(true);
    setError("");
    setSuccessMsg("");
    try {
      const res = await fetch(`/api/quotations/${quotation.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          approval_status: "Approved",
          status: "Approved",
          approved_revision: confirmApproveRev || quotation.current_revision || "R0",
          updated_by: userName,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || "Failed to approve quotation.");
        return;
      }
      setSuccessMsg(
        `Quotation ${quotation.quotation_number} (${confirmApproveRev || quotation.current_revision || "R0"}) approved successfully.`
      );
      setConfirmApproveRev(null);
      await loadQuotation();
    } catch (err) {
      console.error("Failed to approve quotation:", err);
      setError("Network error while approving quotation.");
    } finally {
      setApproving(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-10 flex items-center justify-center text-sm text-slate-500 space-x-2">
        <Loader2 className="w-4 h-4 animate-spin text-[#C8102E]" />
        <span>Loading revision history...</span>
      </div>
    );
  }

  if (error && !quotation) {
    return (
      <div className="bg-white rounded-xl border border-red-200 p-6 space-y-3">
        <div className="flex items-center space-x-2 text-sm text-[#C8102E]">
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
        <Link
          href={`/admin/dashboard?tab=quotations&view=detail&id=${quotationId}`}
          className="inline-flex items-center space-x-1.5 text-xs text-slate-700 hover:text-[#C8102E]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Quotation</span>
        </Link>
      </div>
    );
  }

  if (!quotation) return null;

  const companyName = quotation.account_name?.trim() || quotation.project_name?.trim() || "Customer";
  const currentStatus =
    quotation.approval_status && quotation.approval_status !== "Pending"
      ? quotation.approval_status
      : quotation.status || "Open";
  const currentRevision = quotation.current_revision || "R0";
  const approvedRevisionsList = revisionCycle
    .filter((r) => String(r.approval_status || "").trim().toLowerCase() === "approved")
    .map((r) => r.revision || "R0");

  return (
    <div className="space-y-4 w-full font-normal">
      {/* Page Header */}
      <div className="bg-white rounded-xl border border-slate-200/90 shadow-sm p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href={`/admin/dashboard?tab=quotations&view=detail&id=${quotation.id}`}
            className="inline-flex items-center space-x-1.5 h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Quotation</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-800 border border-slate-200">
              Current Revision: <span className="ml-1 text-[#C8102E]">{currentRevision}</span>
            </span>
            {approvedRevisionsList.length > 0 && (
              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                Approved: {approvedRevisionsList.join(", ")}
              </span>
            )}
            <span
              className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusBadgeClass(
                currentStatus
              )}`}
            >
              Current Status: {currentStatus}
            </span>
          </div>
        </div>

        <div className="space-y-1">
          <h1 className="text-base sm:text-lg font-medium text-slate-900 flex flex-wrap items-center gap-2">
            <History className="w-4 h-4 text-[#C8102E] flex-shrink-0" />
            <span>
              Revision History — {companyName} ({quotation.quotation_number})
            </span>
          </h1>
          <p className="text-xs text-slate-500">
            Viewing all revision versions for {companyName}. Click any revision to view details or click Approve to approve.
          </p>
        </div>

        {accountQuotations.length > 0 && (
          <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-slate-600 mr-1">
              Quotations for {companyName}:
            </span>
            {accountQuotations.map((aq) => {
              const isSelected = aq.id === quotation.id;
              return (
                <button
                  key={aq.id}
                  type="button"
                  onClick={() => {
                    if (!isSelected) {
                      setConfirmApproveRev(null);
                      setSuccessMsg("");
                      setActiveQuotationId(aq.id);
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-medium transition-colors ${
                    isSelected
                      ? "bg-[#C8102E] text-white border-[#C8102E]"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-red-50 hover:border-[#C8102E] hover:text-[#C8102E]"
                  }`}
                >
                  <span>{aq.quotation_number}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded text-[10px] ${
                      isSelected ? "bg-white/20 text-white" : "bg-white text-slate-600 border border-slate-200"
                    }`}
                  >
                    {aq.current_revision || "R0"}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {error && (
        <div className="flex items-center space-x-2 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-[#C8102E]">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="flex items-center space-x-2 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-700">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Confirmation Banner */}
      {confirmApproveRev && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-amber-900">
            Confirm approving <span className="font-medium">{quotation.quotation_number}</span> ({confirmApproveRev}) for{" "}
            <span className="font-medium">{companyName}</span>?
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={approving}
              onClick={() => setConfirmApproveRev(null)}
              className="h-7 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs text-slate-700"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={approving}
              onClick={handleConfirmApprove}
              className="inline-flex items-center space-x-1.5 h-7 px-3.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-medium"
            >
              {approving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Confirm Approve</span>
            </button>
          </div>
        </div>
      )}

      {/* Full-Width Revision History Table */}
      <div className="bg-white rounded-xl border border-slate-200/90 shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
          <span className="text-xs font-medium text-slate-900">
            All Revisions ({revisionCycle.length})
          </span>
          <span className="text-[11px] text-slate-500">
            Sorted chronologically (R0 → R{Math.max(0, revisionCycle.length - 1)})
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#0F172A] text-white">
                <th className="py-2.5 px-3 font-medium whitespace-nowrap">Revision</th>
                <th className="py-2.5 px-3 font-medium whitespace-nowrap">Quotation Number</th>
                <th className="py-2.5 px-3 font-medium whitespace-nowrap">Owner</th>
                <th className="py-2.5 px-3 font-medium whitespace-nowrap">Quotation Date</th>
                <th className="py-2.5 px-3 font-medium whitespace-nowrap">Company Name</th>
                {revisionCycle.map((colRev, colIdx) => (
                  <th
                    key={`col-${colRev.revision || `R${colIdx}`}-${colIdx}`}
                    className="py-2.5 px-3 font-medium whitespace-nowrap text-right"
                  >
                    {colRev.revision || `R${colIdx}`} Amount
                  </th>
                ))}
                <th className="py-2.5 px-3 font-medium whitespace-nowrap">Status</th>
                <th className="py-2.5 px-3 font-medium whitespace-nowrap">Attachment</th>
                <th className="py-2.5 px-3 font-medium whitespace-nowrap">Project</th>
                <th className="py-2.5 px-3 font-medium whitespace-nowrap text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {revisionCycle.map((rev, idx) => {
                const revLabel = rev.revision || `R${idx}`;
                const revQNo = getRevisionQuotationNumber(quotation.quotation_number, revLabel);
                const detailUrl = `/admin/dashboard?tab=quotations&view=detail&id=${quotation.id}&rev=${encodeURIComponent(
                  revLabel
                )}`;
                const isLatest = revLabel.toUpperCase() === currentRevision.toUpperCase();
                const isExplicitlyApproved =
                  String(rev.approval_status || "").trim().toLowerCase() === "approved";
                const isLegacyLatestApproved =
                  approvedRevisionsList.length === 0 &&
                  isLatest &&
                  String(currentStatus).toLowerCase() === "approved";
                const isRevApproved = isExplicitlyApproved || isLegacyLatestApproved;
                const rowStatus = isRevApproved
                  ? `${revLabel} Approved`
                  : isLatest
                  ? currentStatus
                  : "Open";
                const hasAnyApproved =
                  approvedRevisionsList.length > 0 ||
                  String(currentStatus).toLowerCase() === "approved";
                const canApprove = isAuthorizedApprover && !hasAnyApproved;

                return (
                  <tr
                    key={`${revLabel}-${idx}`}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium ${
                            isLatest
                              ? "bg-[#C8102E] text-white"
                              : "bg-slate-100 text-slate-800"
                          }`}
                        >
                          {revLabel}
                        </span>
                        {rev.note && (
                          <span className="text-[11px] text-slate-500 max-w-[160px] truncate hidden xl:inline">
                            {rev.note}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <Link
                        href={detailUrl}
                        className="font-medium text-[#C8102E] hover:underline"
                      >
                        {revQNo}
                      </Link>
                    </td>

                    <td className="py-2.5 px-3 whitespace-nowrap text-slate-700">
                      {rev.by || quotation.quotation_owner || "Admin"}
                    </td>

                    <td className="py-2.5 px-3 whitespace-nowrap text-slate-700">
                      {formatDateDdMmYyyy(rev.date || quotation.quotation_date)}
                    </td>

                    <td className="py-2.5 px-3 text-slate-900 font-medium max-w-[200px] truncate">
                      {companyName}
                    </td>

                    {revisionCycle.map((colRev, colIdx) => {
                      const isApplicable = colIdx <= idx;
                      const amtVal =
                        colRev.amount ??
                        (colIdx === 0 ? quotation.r0_amount ?? quotation.total_amount : undefined);
                      return (
                        <td
                          key={`cell-${revLabel}-${colRev.revision || `R${colIdx}`}-${colIdx}`}
                          className={`py-2.5 px-3 whitespace-nowrap text-right font-medium ${
                            isApplicable && amtVal !== undefined && amtVal !== null
                              ? "text-slate-900"
                              : "text-slate-400"
                          }`}
                        >
                          {isApplicable && amtVal !== undefined && amtVal !== null
                            ? formatInr(amtVal)
                            : "—"}
                        </td>
                      );
                    })}

                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${getStatusBadgeClass(
                          isRevApproved ? "Approved" : rowStatus
                        )}`}
                      >
                        {rowStatus}
                      </span>
                    </td>

                    <td className="py-2.5 px-3 whitespace-nowrap">
                      {quotation.uploaded_file_name ? (
                        <span
                          className="inline-flex items-center space-x-1 text-[11px] text-slate-700"
                          title={quotation.uploaded_file_name}
                        >
                          <Paperclip className="w-3 h-3 text-[#C8102E]" />
                          <span className="max-w-[120px] truncate">
                            {quotation.uploaded_file_name}
                          </span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center space-x-1 text-[11px] text-slate-400">
                          <FileText className="w-3 h-3" />
                          <span>None</span>
                        </span>
                      )}
                    </td>

                    <td className="py-2.5 px-3 text-slate-700 max-w-[180px] truncate">
                      {quotation.project_name || "—"}
                    </td>

                    <td className="py-2.5 px-3 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={detailUrl}
                          className="inline-flex items-center space-x-1 h-7 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-red-50 hover:border-[#C8102E] hover:text-[#C8102E] text-[11px] font-medium text-slate-700 transition-colors"
                        >
                          <Eye className="w-3 h-3" />
                          <span>View</span>
                        </Link>
                        {canApprove && (
                          <button
                            type="button"
                            onClick={() => setConfirmApproveRev(revLabel)}
                            className="inline-flex items-center space-x-1 h-7 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-medium transition-colors"
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Approve</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
