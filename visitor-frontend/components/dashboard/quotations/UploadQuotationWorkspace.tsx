"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, CheckCircle2, FileSpreadsheet, Loader2, Upload } from "lucide-react";
import SearchableSelect, { type SearchableOption } from "@/components/shared/SearchableSelect";

interface ExtractedPreviewItem {
  sr_no: string;
  description: string;
  qty: number;
  unit_rate: number;
  total_amount: number;
}

function formatInr(val: number): string {
  return `₹ ${(Number.isFinite(val) ? val : 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

interface AccountOptionRow {
  id: string;
  account_no: string;
  account_name: string;
  project_name?: string;
}

export default function UploadQuotationWorkspace() {
  const router = useRouter();
  const [accounts, setAccounts] = useState<AccountOptionRow[]>([]);
  const [loadingAcc, setLoadingAcc] = useState(true);
  const [saving, setSaving] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [extractMessage, setExtractMessage] = useState("");
  const [extractedItems, setExtractedItems] = useState<ExtractedPreviewItem[]>([]);
  const [error, setError] = useState("");
  const [userName, setUserName] = useState("Admin");

  const [form, setForm] = useState({
    link_type: "ACCOUNT" as "ACCOUNT" | "DEAL",
    account_id: "",
    account_name: "",
    project_name: "",
    old_quotation_no: "",
    quotation_number: "",
    quotation_date: new Date().toISOString().slice(0, 10),
    total_amount: "",
    status: "Open",
    uploaded_file_name: "",
  });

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

  useEffect(() => {
    async function load() {
      setLoadingAcc(true);
      try {
        const res = await fetch("/api/accounts", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          setAccounts(Array.isArray(data.accounts) ? data.accounts : []);
        }
      } finally {
        setLoadingAcc(false);
      }
    }
    load();
  }, []);

  const accountOptions = useMemo<SearchableOption[]>(() => {
    return accounts.map((a) => ({
      value: a.id,
      label: a.account_name || a.account_no,
      sublabel: [a.account_no, a.project_name].filter(Boolean).join(" • "),
    }));
  }, [accounts]);

  const handleAccountSelect = (id: string) => {
    const found = accounts.find((a) => a.id === id);
    if (!found) {
      setForm((p) => ({ ...p, account_id: "", account_name: "" }));
      return;
    }
    setForm((p) => ({
      ...p,
      account_id: found.id,
      account_name: found.account_name || "",
      project_name: p.project_name || found.project_name || "",
    }));
  };

  const totalPanelQuantity = useMemo(
    () =>
      Number(
        extractedItems.reduce((sum, it) => sum + (Number(it.qty) || 0), 0).toFixed(2)
      ),
    [extractedItems]
  );

  const totalExtractedPrice = useMemo(
    () =>
      Number(
        extractedItems
          .reduce((sum, it) => sum + (Number(it.total_amount) || 0), 0)
          .toFixed(2)
      ),
    [extractedItems]
  );

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setForm((p) => ({
      ...p,
      uploaded_file_name: file?.name || "",
    }));
    setExtractMessage("");
    setError("");
    setExtractedItems([]);
    if (!file) return;

    setExtracting(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/quotations/extract", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || "Could not extract items from the uploaded file.");
        return;
      }
      const items: ExtractedPreviewItem[] = Array.isArray(data.items) ? data.items : [];
      setExtractedItems(items);
      if (items.length > 0) {
        const computedTotal = Number(data.totalPrice || 0);
        if (computedTotal > 0) {
          setForm((p) => ({ ...p, total_amount: String(computedTotal) }));
        }
        setExtractMessage(
          `Extracted ${items.length} line item${items.length === 1 ? "" : "s"} from ${file.name}.`
        );
      } else {
        setExtractMessage(
          `Uploaded ${file.name}. No structured line items detected automatically; you can still save with manual Total Amount.`
        );
      }
    } catch (err) {
      console.error("File extraction error:", err);
      setError("Failed to process the uploaded file. You can still enter the amount manually.");
    } finally {
      setExtracting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving || extracting) return;
    setError("");
    if (!form.account_name.trim() && !form.project_name.trim()) {
      setError("Please select an Account or enter a Project Name.");
      return;
    }

    const mappedItems = extractedItems.map((it) => ({
      description: it.description,
      qty: Number(it.qty) || 0,
      unit: "Nos",
      rate: Number(it.unit_rate) || 0,
      amount: Number(it.total_amount) || 0,
    }));
    const finalTotal = Number(form.total_amount) || totalExtractedPrice || 0;

    setSaving(true);
    try {
      const res = await fetch("/api/quotations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          items: mappedItems,
          subtotal: totalExtractedPrice > 0 ? totalExtractedPrice : finalTotal,
          tax_amount: 0,
          total_amount: finalTotal,
          quotation_owner: userName,
          added_by: userName,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || "Failed to upload quotation.");
        return;
      }
      router.push(`/admin/dashboard?tab=quotations&view=list`);
    } catch (err) {
      console.error("Upload quotation error:", err);
      setError("Network error while uploading quotation.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-slate-200/90 p-4 sm:p-6 space-y-5 w-full font-normal">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-3.5">
        <div className="flex items-center space-x-2.5">
          <Link
            href="/admin/dashboard?tab=quotations&view=list"
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-base sm:text-lg font-medium text-slate-900">
              Upload Quotations
            </h1>
            <p className="text-xs text-slate-500">
              Upload an existing quotation record and link it to an Account or Deal
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-center space-x-2 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-[#C8102E]">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs text-slate-700 mb-1.5">Link Type</label>
          <select
            value={form.link_type}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                link_type: e.target.value === "DEAL" ? "DEAL" : "ACCOUNT",
              }))
            }
            className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:border-[#C8102E]"
          >
            <option value="ACCOUNT">ACCOUNT</option>
            <option value="DEAL">DEAL</option>
          </select>
        </div>

        <div>
          <label className="block text-xs text-slate-700 mb-1.5">Account / Company Name</label>
          <SearchableSelect
            value={form.account_id}
            onChange={handleAccountSelect}
            options={accountOptions}
            loading={loadingAcc}
            placeholder={form.account_name || "Select account..."}
            searchPlaceholder="Search account..."
          />
        </div>

        <div>
          <label className="block text-xs text-slate-700 mb-1.5">Project Name</label>
          <input
            type="text"
            value={form.project_name}
            onChange={(e) => setForm((p) => ({ ...p, project_name: e.target.value }))}
            placeholder="Enter project name"
            className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#C8102E]"
          />
        </div>

        <div>
          <label className="block text-xs text-slate-700 mb-1.5">Old Quotation No.</label>
          <input
            type="text"
            value={form.old_quotation_no}
            onChange={(e) => setForm((p) => ({ ...p, old_quotation_no: e.target.value }))}
            placeholder="Optional legacy quotation number"
            className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#C8102E]"
          />
        </div>

        <div>
          <label className="block text-xs text-slate-700 mb-1.5">Quotation Number</label>
          <input
            type="text"
            value={form.quotation_number}
            onChange={(e) => setForm((p) => ({ ...p, quotation_number: e.target.value }))}
            placeholder="Leave blank to auto-generate QTN-XXXX"
            className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#C8102E]"
          />
        </div>

        <div>
          <label className="block text-xs text-slate-700 mb-1.5">Quotation Date</label>
          <input
            type="date"
            value={form.quotation_date}
            onChange={(e) => setForm((p) => ({ ...p, quotation_date: e.target.value }))}
            className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#C8102E]"
          />
        </div>

        <div>
          <label className="block text-xs text-slate-700 mb-1.5">Amount (INR)</label>
          <input
            type="number"
            step="0.01"
            value={form.total_amount}
            onChange={(e) => setForm((p) => ({ ...p, total_amount: e.target.value }))}
            placeholder="0.00"
            className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#C8102E]"
          />
        </div>

        <div>
          <label className="block text-xs text-slate-700 mb-1.5">Status</label>
          <select
            value={form.status}
            onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
            className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:border-[#C8102E]"
          >
            <option value="Open">Open</option>
            <option value="Approved">Approved</option>
            <option value="Pending">Pending</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>

        <div className="md:col-span-2 space-y-2">
          <label className="block text-xs text-slate-700 mb-1.5">
            Attach Quotation Document (PDF / Excel / Image)
          </label>
          <input
            type="file"
            accept=".pdf,.xlsx,.xls,.csv,.jpg,.jpeg,.png"
            onChange={handleFileChange}
            className="w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-slate-200 file:text-xs file:bg-slate-50 file:text-slate-700 hover:file:bg-slate-100"
          />

          {extracting && (
            <div className="flex items-center space-x-2 p-2.5 rounded-lg bg-blue-50 border border-blue-200 text-xs text-blue-700">
              <Loader2 className="w-4 h-4 animate-spin flex-shrink-0" />
              <span>
                Processing &amp; extracting quotation items from{" "}
                <span className="font-medium">{form.uploaded_file_name}</span>...
              </span>
            </div>
          )}

          {!extracting && extractMessage && (
            <div className="flex items-center space-x-2 p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-700">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>{extractMessage}</span>
            </div>
          )}
        </div>
      </div>

      {/* Structured Quotation Preview Table */}
      {extractedItems.length > 0 && (
        <div className="rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center space-x-2 text-xs font-medium text-slate-900">
              <FileSpreadsheet className="w-4 h-4 text-[#C8102E]" />
              <span>Extracted Quotation Preview ({extractedItems.length} items)</span>
            </div>
            <span className="text-[11px] text-slate-500">{form.uploaded_file_name}</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#8B0D22] text-white">
                  <th className="py-2.5 px-3 font-medium whitespace-nowrap w-16">Sr. No.</th>
                  <th className="py-2.5 px-3 font-medium min-w-[260px]">Description</th>
                  <th className="py-2.5 px-3 font-medium whitespace-nowrap text-right w-28">
                    Total Qty.
                  </th>
                  <th className="py-2.5 px-3 font-medium whitespace-nowrap text-right w-36">
                    Unit Rate
                  </th>
                  <th className="py-2.5 px-3 font-medium whitespace-nowrap text-right w-36">
                    Total Amount
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {extractedItems.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/70 align-top">
                    <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">
                      {item.sr_no || idx + 1}
                    </td>
                    <td className="py-2.5 px-3 text-slate-900 whitespace-normal break-words leading-relaxed">
                      {item.description}
                    </td>
                    <td className="py-2.5 px-3 text-right text-slate-700 whitespace-nowrap">
                      {item.qty}
                    </td>
                    <td className="py-2.5 px-3 text-right text-slate-700 whitespace-nowrap">
                      {formatInr(item.unit_rate)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-medium text-slate-900 whitespace-nowrap">
                      {formatInr(item.total_amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-red-50/80 border-t-2 border-red-200 text-xs font-semibold text-[#8B0D22]">
                  <td colSpan={2} className="py-2.5 px-3 text-right uppercase tracking-wide">
                    TOTAL PANEL QUANTITY
                  </td>
                  <td className="py-2.5 px-3 text-right whitespace-nowrap">
                    {totalPanelQuantity}
                  </td>
                  <td className="py-2.5 px-3 text-right uppercase tracking-wide whitespace-nowrap">
                    TOTAL PRICE
                  </td>
                  <td className="py-2.5 px-3 text-right whitespace-nowrap font-bold">
                    {formatInr(totalExtractedPrice)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
        <Link
          href="/admin/dashboard?tab=quotations&view=list"
          className="px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs text-slate-700"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-lg bg-[#C8102E] hover:bg-[#A60D25] disabled:opacity-60 text-white text-xs font-medium"
        >
          {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
          <span>Upload Quotation</span>
        </button>
      </div>
    </form>
  );
}
