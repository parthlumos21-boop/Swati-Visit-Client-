"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Bell,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  FileText,
  Loader2,
  Mail,
  MapPin,
  MessageSquarePlus,
  Pencil,
  Phone,
  RefreshCw,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { useLookup } from "@/hooks/useLookup";
import {
  ACCOUNT_STATUS_OPTIONS,
  ACCOUNT_VERTICALS,
  CUSTOMER_TYPES,
  INDIAN_STATES,
  INDUSTRY_TYPES,
  ORDER_STATUS_OPTIONS,
  PRODUCT_CATEGORIES,
  QUOTATION_STATUS_OPTIONS,
} from "@/lib/constants";

interface AccountContact {
  id: string;
  contact_name: string;
  designation?: string;
  mobile_number?: string;
  email?: string;
  department?: string;
  contact_type?: string;
}

interface AccountActivity {
  id: string;
  action_type: string;
  note: string;
  created_by: string;
  created_at: string;
}

interface AccountDetailRecord {
  id: string;
  account_no: string;
  status: string;
  added_by?: string;
  account_name: string;
  account_date?: string | null;
  vertical_name?: string;
  account_source?: string;
  account_owner?: string;
  state?: string;
  industry_type?: string;
  remark?: string;
  address?: string;
  customer_name?: string;
  customer_type?: string;
  consultant_ar_name?: string;
  customer_ref_no?: string;
  customer_ref_date?: string | null;
  gstin?: string;
  job_number?: string;
  quotation_status?: string;
  quotation_number?: string;
  order_status?: string;
  project_name?: string;
  deal_owner?: string;
  pmc_name?: string;
  project_description?: string;
  project_address?: string;
  project_city?: string;
  po_value?: string | number | null;
  currency?: string;
  product_category?: string;
  account_category?: string;
  reason_for_lost?: string;
  pincode?: string;
  architect_name?: string;
  secondary_phone?: string;
  alternate_phone?: string;
  alternate_email?: string;
  created_at?: string;
  updated_at?: string;
  contacts?: AccountContact[];
  activities?: AccountActivity[];
}

interface AccountDetailWorkspaceProps {
  accountId: string;
  fromView?: string;
}

const QUICK_ACTIONS = [
  { key: "Email", label: "Email", icon: Mail },
  { key: "Call Log", label: "Call Log", icon: Phone },
  { key: "Add Remark", label: "Add Remark", icon: MessageSquarePlus },
  { key: "Reminder", label: "Reminder", icon: Bell },
  { key: "Status", label: "Status", icon: RefreshCw },
  { key: "Document", label: "Document", icon: FileText },
  { key: "Convert to PO", label: "Convert to PO", icon: ShoppingBag },
] as const;

function formatDate(val?: string | null): string {
  if (!val) return "Not Available";
  const str = String(val).slice(0, 10);
  const parts = str.split("-");
  if (parts.length !== 3) return str;
  return `${parts[2]}-${parts[1]}-${parts[0]}`;
}

function formatDateTime(val?: string | null): string {
  if (!val) return "—";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return String(val);
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function computeAgeingDays(accountDate?: string | null, createdAt?: string): string {
  const base = accountDate || createdAt;
  if (!base) return "0 days";
  const d = new Date(base);
  if (Number.isNaN(d.getTime())) return "0 days";
  const diff = Math.max(0, Math.floor((Date.now() - d.getTime()) / (1000 * 60 * 60 * 24)));
  return `${diff} ${diff === 1 ? "day" : "days"}`;
}

function formatMoney(val?: string | number | null, currency?: string): string {
  if (val === null || val === undefined || val === "") return "Not Available";
  const num = Number(val);
  if (!Number.isFinite(num)) return String(val);
  return `${currency || "INR"} ${num.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

interface EditableFieldProps {
  fieldKey: string;
  label: string;
  value?: string | null;
  rawValue?: string;
  inputType?: "text" | "date" | "number" | "select";
  options?: string[];
  activeEditKey: string | null;
  savingFieldKey: string | null;
  onStartEdit: (key: string, initialVal: string) => void;
  onCancelEdit: () => void;
  onSaveEdit: (key: string, label: string, newVal: string) => Promise<void>;
  readOnly?: boolean;
}

function EditableDetailField({
  fieldKey,
  label,
  value,
  rawValue,
  inputType = "text",
  options = [],
  activeEditKey,
  savingFieldKey,
  onStartEdit,
  onCancelEdit,
  onSaveEdit,
  readOnly = false,
}: EditableFieldProps) {
  const isEditing = activeEditKey === fieldKey;
  const isSaving = savingFieldKey === fieldKey;
  const initial = rawValue !== undefined ? rawValue : value ? String(value) : "";
  const [draft, setDraft] = useState(initial);
  const cancelledRef = React.useRef(false);

  useEffect(() => {
    if (isEditing) {
      cancelledRef.current = false;
      setDraft(initial);
    }
  }, [isEditing, initial]);

  const display = value && String(value).trim() ? String(value).trim() : "Not Available";
  const isMuted = display === "Not Available" || display === "-";

  if (isEditing) {
    return (
      <div className="min-w-0 space-y-1">
        <div className="text-[11px] text-slate-500">{label}</div>
        <div className="flex items-center gap-1">
          {inputType === "select" ? (
            <select
              autoFocus
              value={draft}
              disabled={isSaving}
              onChange={(e) => {
                const nextVal = e.target.value;
                setDraft(nextVal);
                onSaveEdit(fieldKey, label, nextVal);
              }}
              onBlur={() => {
                if (!isSaving) onCancelEdit();
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  cancelledRef.current = true;
                  onCancelEdit();
                }
                if (e.key === "Enter") {
                  e.preventDefault();
                  onSaveEdit(fieldKey, label, draft);
                }
              }}
              className="w-full min-w-0 px-2 py-1 rounded-md border border-[#C8102E] bg-white text-xs text-slate-900 focus:outline-none"
            >
              <option value="">Select</option>
              {options.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          ) : (
            <input
              autoFocus
              type={inputType}
              value={draft}
              disabled={isSaving}
              onChange={(e) => setDraft(e.target.value)}
              onBlur={() => {
                if (cancelledRef.current || isSaving) return;
                if (draft !== initial) {
                  onSaveEdit(fieldKey, label, draft);
                } else {
                  onCancelEdit();
                }
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  cancelledRef.current = true;
                  onCancelEdit();
                }
                if (e.key === "Enter") {
                  e.preventDefault();
                  cancelledRef.current = true;
                  onSaveEdit(fieldKey, label, draft);
                }
              }}
              className="w-full min-w-0 px-2 py-1 rounded-md border border-[#C8102E] bg-white text-xs text-slate-900 focus:outline-none"
            />
          )}
          <button
            type="button"
            disabled={isSaving}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onSaveEdit(fieldKey, label, draft)}
            className="p-1 rounded-md bg-[#C8102E] hover:bg-[#A60D25] text-white flex-shrink-0 disabled:opacity-60"
            title="Save"
          >
            {isSaving ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <Check className="w-3 h-3" />
            )}
          </button>
          <button
            type="button"
            disabled={isSaving}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              cancelledRef.current = true;
              onCancelEdit();
            }}
            className="p-1 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 flex-shrink-0"
            title="Cancel"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      role={readOnly ? undefined : "button"}
      tabIndex={readOnly ? undefined : 0}
      onClick={() => {
        if (!readOnly) onStartEdit(fieldKey, initial);
      }}
      onKeyDown={(e) => {
        if (!readOnly && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onStartEdit(fieldKey, initial);
        }
      }}
      className={`group min-w-0 rounded-lg p-1.5 -m-1.5 transition-colors ${
        readOnly
          ? ""
          : "hover:bg-slate-50/90 focus:outline-none focus:ring-1 focus:ring-[#C8102E]/40 cursor-pointer"
      }`}
    >
      <div className="flex items-center justify-between gap-1">
        <span className="text-[11px] text-slate-400 truncate">{label}</span>
        {!readOnly && (
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.stopPropagation();
              onStartEdit(fieldKey, initial);
            }}
            className="inline-flex items-center justify-center w-5 h-5 rounded text-slate-400 hover:text-[#C8102E] hover:bg-red-50 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-all cursor-pointer flex-shrink-0"
            title={`Edit ${label}`}
            aria-label={`Edit ${label}`}
          >
            <Pencil className="w-3 h-3" />
          </button>
        )}
      </div>
      <div
        className={`text-xs mt-0.5 break-words ${
          isMuted ? "text-slate-400" : "text-slate-900 font-medium"
        }`}
      >
        {display}
      </div>
    </div>
  );
}

export default function AccountDetailWorkspace({
  accountId,
  fromView = "search-account",
}: AccountDetailWorkspaceProps) {
  const [account, setAccount] = useState<AccountDetailRecord | null>(null);
  const [ownerChoices, setOwnerChoices] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activityTab, setActivityTab] = useState<"all" | "recent" | "system">("all");
  const [activeAction, setActiveAction] = useState<string | null>(null);
  const [actionNote, setActionNote] = useState("");
  const [quickStatus, setQuickStatus] = useState<string>("");
  const [savingAction, setSavingAction] = useState(false);
  const [actionMsg, setActionMsg] = useState("");
  const [userName, setUserName] = useState("Admin");

  const [activeEditKey, setActiveEditKey] = useState<string | null>(null);
  const [savingFieldKey, setSavingFieldKey] = useState<string | null>(null);

  const industryLookup = useLookup("industry-types", 300);
  const industryOptions = useMemo(
    () =>
      industryLookup.error || industryLookup.items.length === 0
        ? [...INDUSTRY_TYPES]
        : industryLookup.items.map((i) => i.name),
    [industryLookup.error, industryLookup.items]
  );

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
    async function loadOwners() {
      try {
        const res = await fetch("/api/employees", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          const list = Array.isArray(data.employees) ? data.employees : [];
          setOwnerChoices(
            list
              .map((e: { name?: string }) => String(e.name || "").trim())
              .filter(Boolean)
          );
        }
      } catch {
        // ignore
      }
    }
    loadOwners();
  }, []);

  const loadAccount = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/accounts/${accountId}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || "Failed to load account details.");
        return;
      }
      setAccount(data.account);
    } catch (err) {
      console.error("Failed to fetch account detail:", err);
      setError("Network error while loading account details.");
    } finally {
      setLoading(false);
    }
  }, [accountId]);

  useEffect(() => {
    if (accountId) loadAccount();
  }, [accountId, loadAccount]);

  const primaryContact = useMemo<AccountContact | null>(() => {
    if (!account?.contacts || account.contacts.length === 0) return null;
    return account.contacts[0];
  }, [account]);

  const allActivities = useMemo(() => account?.activities || [], [account]);
  const recentActivities = useMemo(
    () => allActivities.filter((a) => a.action_type !== "System Update"),
    [allActivities]
  );
  const systemActivities = useMemo(
    () => allActivities.filter((a) => a.action_type === "System Update"),
    [allActivities]
  );

  const filteredActivities = useMemo(() => {
    if (activityTab === "system") return systemActivities;
    if (activityTab === "recent") return recentActivities;
    return allActivities;
  }, [activityTab, allActivities, recentActivities, systemActivities]);

  const handleSaveInlineField = async (
    fieldKey: string,
    label: string,
    newVal: string
  ) => {
    if (!account || savingFieldKey) return;
    setSavingFieldKey(fieldKey);
    setError("");
    try {
      const contactKeys = new Set([
        "contact_name",
        "contact_designation",
        "contact_email",
        "contact_mobile",
      ]);

      let payload: Record<string, unknown> = {
        partial: true,
        field_label: label,
        updated_by: userName,
      };

      if (contactKeys.has(fieldKey)) {
        const contactPayload = {
          contact_name:
            fieldKey === "contact_name"
              ? newVal
              : primaryContact?.contact_name || "Primary Contact",
          designation:
            fieldKey === "contact_designation"
              ? newVal
              : primaryContact?.designation || "",
          email:
            fieldKey === "contact_email" ? newVal : primaryContact?.email || "",
          mobile_number:
            fieldKey === "contact_mobile"
              ? newVal
              : primaryContact?.mobile_number || "",
        };
        payload = { ...payload, primary_contact: contactPayload };
      } else {
        payload = { ...payload, [fieldKey]: newVal };
      }

      const res = await fetch(`/api/accounts/${accountId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || `Failed to update ${label}.`);
        return;
      }
      setAccount(data.account);
      setActiveEditKey(null);
    } catch (err) {
      console.error("Failed to save inline field:", err);
      setError(`Network error while updating ${label}.`);
    } finally {
      setSavingFieldKey(null);
    }
  };

  const handleSaveQuickAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAction || savingAction) return;
    if (activeAction === "Status" && !quickStatus.trim()) return;
    if (activeAction !== "Status" && !actionNote.trim()) return;
    setSavingAction(true);
    setActionMsg("");
    try {
      const res = await fetch(`/api/accounts/${accountId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action_type: activeAction,
          status: activeAction === "Status" ? quickStatus.trim() : undefined,
          note: actionNote.trim(),
          created_by: userName,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || "Failed to save activity.");
        return;
      }
      setActionNote("");
      setActiveAction(null);
      setActionMsg(`${activeAction} updated.`);
      await loadAccount();
    } catch (err) {
      console.error("Failed to save quick action:", err);
      setError("Network error while saving activity.");
    } finally {
      setSavingAction(false);
    }
  };

  const backHref =
    fromView === "my-deals"
      ? "/admin/dashboard?tab=crm&view=my-deals"
      : fromView === "my-account"
      ? "/admin/dashboard?tab=crm&view=my-account"
      : "/admin/dashboard?tab=crm&view=search-account";

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-slate-200/90 py-16 flex items-center justify-center space-x-2 text-xs text-slate-500">
        <Loader2 className="w-4 h-4 animate-spin text-[#C8102E]" />
        <span>Loading account details...</span>
      </div>
    );
  }

  if (error && !account) {
    return (
      <div className="bg-white rounded-xl border border-slate-200/90 p-6 space-y-4">
        <div className="flex items-center space-x-2 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-[#C8102E]">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
        <Link
          href={backHref}
          className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-lg border border-slate-200 text-xs text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to List</span>
        </Link>
      </div>
    );
  }

  if (!account) return null;

  const category =
    account.account_category || account.vertical_name || account.industry_type || "";
  const city = account.project_city || "";

  const poNumeric =
    account.po_value !== null && account.po_value !== undefined && account.po_value !== ""
      ? Number(account.po_value)
      : 0;
  const hasQuotation = Boolean(
    (account.quotation_status && account.quotation_status.trim()) ||
      (account.quotation_number && account.quotation_number.trim())
  );
  const hasOrder = Boolean(account.order_status && account.order_status.trim());
  const hasPo = Number.isFinite(poNumeric) && poNumeric > 0;

  const sharedFieldProps = {
    activeEditKey,
    savingFieldKey,
    onStartEdit: (key: string) => setActiveEditKey(key),
    onCancelEdit: () => setActiveEditKey(null),
    onSaveEdit: handleSaveInlineField,
  };

  return (
    <div className="space-y-4 w-full font-normal">
      {error && (
        <div className="flex items-center space-x-2 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-[#C8102E]">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Top Account Summary Header Card */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href={backHref}
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition-colors"
                title="Back to list"
              >
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <h1 className="text-base sm:text-lg font-medium text-slate-900 truncate">
                {account.account_name || account.customer_name || "Untitled Account"}
              </h1>
              {savingFieldKey && (
                <span className="inline-flex items-center space-x-1 text-[11px] text-slate-500">
                  <Loader2 className="w-3 h-3 animate-spin text-[#C8102E]" />
                  <span>Saving...</span>
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
              {primaryContact?.contact_name && (
                <span className="inline-flex items-center space-x-1">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span>{primaryContact.contact_name}</span>
                </span>
              )}
              {primaryContact?.mobile_number && (
                <span className="inline-flex items-center space-x-1">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span>{primaryContact.mobile_number}</span>
                </span>
              )}
              {primaryContact?.email && (
                <span className="inline-flex items-center space-x-1">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  <span>{primaryContact.email}</span>
                </span>
              )}
              {(city || account.state) && (
                <span className="inline-flex items-center space-x-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>{[city, account.state].filter(Boolean).join(", ")}</span>
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
              <span>
                Owner:{" "}
                <strong className="font-medium text-slate-700">
                  {account.account_owner || "—"}
                </strong>
              </span>
              <span>
                Source:{" "}
                <strong className="font-medium text-slate-700">
                  {account.account_source || "—"}
                </strong>
              </span>
              <span className="inline-flex items-center space-x-1">
                <Calendar className="w-3 h-3 text-slate-400" />
                <span>Last Updated: {formatDateTime(account.updated_at || account.created_at)}</span>
              </span>
            </div>
          </div>
        </div>

        {/* KPI Metadata Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 pt-3.5 border-t border-slate-100">
          <EditableDetailField
            fieldKey="account_date"
            label="Account Date"
            value={formatDate(account.account_date)}
            rawValue={account.account_date ? String(account.account_date).slice(0, 10) : ""}
            inputType="date"
            {...sharedFieldProps}
          />
          <EditableDetailField
            fieldKey="account_category"
            label="Category"
            value={category}
            rawValue={category}
            inputType="select"
            options={[...ACCOUNT_VERTICALS]}
            {...sharedFieldProps}
          />
          <EditableDetailField
            fieldKey="status"
            label="Status"
            value={account.status || "New"}
            rawValue={account.status || ""}
            inputType="select"
            options={[...ACCOUNT_STATUS_OPTIONS]}
            {...sharedFieldProps}
          />
          <EditableDetailField
            fieldKey="state"
            label="State"
            value={account.state}
            rawValue={account.state || ""}
            inputType="select"
            options={[...INDIAN_STATES]}
            {...sharedFieldProps}
          />
          <EditableDetailField
            fieldKey="gstin"
            label="GSTIN"
            value={account.gstin}
            rawValue={account.gstin || ""}
            {...sharedFieldProps}
          />
          <EditableDetailField
            fieldKey="ageing"
            label="Ageing"
            value={computeAgeingDays(account.account_date, account.created_at)}
            readOnly
            {...sharedFieldProps}
          />
          <EditableDetailField
            fieldKey="added_by"
            label="Added By"
            value={account.added_by || account.account_owner}
            rawValue={account.added_by || account.account_owner || ""}
            inputType={ownerChoices.length > 0 ? "select" : "text"}
            options={ownerChoices}
            {...sharedFieldProps}
          />
        </div>
      </div>

      {/* 2-Column Main Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left Column */}
        <div className="lg:col-span-8 space-y-4">
          {/* Dynamic Account Summary */}
          <div className="bg-white rounded-xl border border-slate-200/90 p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-sm font-medium text-slate-900">Account Summary</h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-lg border border-red-200 bg-red-50/70 p-3">
                <div className="text-[11px] text-[#C8102E] font-medium">Current</div>
                <div className="text-xs font-medium text-slate-900 mt-1">
                  {account.status || "Pending"}
                </div>
              </div>
              <div
                className={`rounded-lg border p-3 ${
                  hasQuotation
                    ? "border-emerald-200 bg-emerald-50/60"
                    : "border-slate-200 bg-slate-50/60"
                }`}
              >
                <div
                  className={`text-[11px] font-medium ${
                    hasQuotation ? "text-emerald-700" : "text-slate-500"
                  }`}
                >
                  Quotation Sent
                </div>
                <div className="text-xs font-medium text-slate-900 mt-1 truncate">
                  {account.quotation_status || account.quotation_number || "Pending"}
                </div>
              </div>
              <div
                className={`rounded-lg border p-3 ${
                  hasOrder
                    ? "border-emerald-200 bg-emerald-50/60"
                    : "border-slate-200 bg-slate-50/60"
                }`}
              >
                <div
                  className={`text-[11px] font-medium ${
                    hasOrder ? "text-emerald-700" : "text-slate-500"
                  }`}
                >
                  Order Received
                </div>
                <div className="text-xs font-medium text-slate-900 mt-1 truncate">
                  {account.order_status || "Pending"}
                </div>
              </div>
              <div
                className={`rounded-lg border p-3 ${
                  hasPo
                    ? "border-emerald-200 bg-emerald-50/60"
                    : "border-slate-200 bg-slate-50/60"
                }`}
              >
                <div
                  className={`text-[11px] font-medium ${
                    hasPo ? "text-emerald-700" : "text-slate-500"
                  }`}
                >
                  PO Converted
                </div>
                <div className="text-xs font-medium text-slate-900 mt-1 truncate">
                  {hasPo ? formatMoney(account.po_value, account.currency) : "Pending"}
                </div>
              </div>
            </div>
          </div>

          {/* Contact & Address */}
          <div className="bg-white rounded-xl border border-slate-200/90 p-4 sm:p-5 space-y-4">
            <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
              <User className="w-4 h-4 text-[#C8102E]" />
              <h2 className="text-sm font-medium text-slate-900">Contact & Address</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div className="text-xs font-medium text-slate-700">Contact Details</div>
                <div className="grid grid-cols-2 gap-3">
                  <EditableDetailField
                    fieldKey="contact_name"
                    label="Contact Person"
                    value={primaryContact?.contact_name}
                    rawValue={primaryContact?.contact_name || ""}
                    {...sharedFieldProps}
                  />
                  <EditableDetailField
                    fieldKey="contact_designation"
                    label="Designation"
                    value={primaryContact?.designation || "-"}
                    rawValue={primaryContact?.designation || ""}
                    {...sharedFieldProps}
                  />
                  <EditableDetailField
                    fieldKey="contact_email"
                    label="Email"
                    value={primaryContact?.email}
                    rawValue={primaryContact?.email || ""}
                    {...sharedFieldProps}
                  />
                  <EditableDetailField
                    fieldKey="contact_mobile"
                    label="Mobile Phone"
                    value={primaryContact?.mobile_number}
                    rawValue={primaryContact?.mobile_number || ""}
                    {...sharedFieldProps}
                  />
                  <EditableDetailField
                    fieldKey="secondary_phone"
                    label="Secondary Phone"
                    value={account.secondary_phone}
                    rawValue={account.secondary_phone || ""}
                    {...sharedFieldProps}
                  />
                  <EditableDetailField
                    fieldKey="alternate_phone"
                    label="Alternate Phone"
                    value={account.alternate_phone || primaryContact?.mobile_number}
                    rawValue={account.alternate_phone || primaryContact?.mobile_number || ""}
                    {...sharedFieldProps}
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="text-xs font-medium text-slate-700">Address & Location</div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-2">
                    <EditableDetailField
                      fieldKey="address"
                      label="Address"
                      value={account.address || account.project_address}
                      rawValue={account.address || account.project_address || ""}
                      {...sharedFieldProps}
                    />
                  </div>
                  <EditableDetailField
                    fieldKey="project_city"
                    label="City"
                    value={account.project_city}
                    rawValue={account.project_city || ""}
                    {...sharedFieldProps}
                  />
                  <EditableDetailField
                    fieldKey="state"
                    label="State"
                    value={account.state}
                    rawValue={account.state || ""}
                    inputType="select"
                    options={[...INDIAN_STATES]}
                    {...sharedFieldProps}
                  />
                  <EditableDetailField
                    fieldKey="pincode"
                    label="Pincode"
                    value={account.pincode}
                    rawValue={account.pincode || ""}
                    {...sharedFieldProps}
                  />
                  <EditableDetailField
                    fieldKey="project_description"
                    label="Description"
                    value={account.project_description || account.remark}
                    rawValue={account.project_description || account.remark || ""}
                    {...sharedFieldProps}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Customer & Project Information */}
          <div className="bg-white rounded-xl border border-slate-200/90 p-4 sm:p-5 space-y-5">
            <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
              <Building2 className="w-4 h-4 text-[#C8102E]" />
              <h2 className="text-sm font-medium text-slate-900">
                Customer & Project Information
              </h2>
            </div>

            <div className="space-y-4">
              <div>
                <div className="text-xs font-medium text-slate-700 mb-2.5">
                  Customer Information
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <EditableDetailField
                    fieldKey="customer_type"
                    label="Customer Type"
                    value={account.customer_type}
                    rawValue={account.customer_type || ""}
                    inputType="select"
                    options={[...CUSTOMER_TYPES]}
                    {...sharedFieldProps}
                  />
                  <EditableDetailField
                    fieldKey="customer_name"
                    label="Customer Name"
                    value={account.customer_name || account.account_name}
                    rawValue={account.customer_name || account.account_name || ""}
                    {...sharedFieldProps}
                  />
                  <EditableDetailField
                    fieldKey="customer_ref_no"
                    label="Customer Ref. No."
                    value={account.customer_ref_no}
                    rawValue={account.customer_ref_no || ""}
                    {...sharedFieldProps}
                  />
                  <EditableDetailField
                    fieldKey="customer_ref_date"
                    label="Customer Ref. Date"
                    value={
                      account.customer_ref_date
                        ? formatDate(account.customer_ref_date)
                        : "Not Available"
                    }
                    rawValue={
                      account.customer_ref_date
                        ? String(account.customer_ref_date).slice(0, 10)
                        : ""
                    }
                    inputType="date"
                    {...sharedFieldProps}
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100">
                <div className="text-xs font-medium text-slate-700 mb-2.5">
                  Project / Product Information
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  <EditableDetailField
                    fieldKey="project_name"
                    label="Project Name"
                    value={account.project_name}
                    rawValue={account.project_name || ""}
                    {...sharedFieldProps}
                  />
                  <EditableDetailField
                    fieldKey="product_category"
                    label="Product Category"
                    value={account.product_category}
                    rawValue={account.product_category || ""}
                    inputType="select"
                    options={[...PRODUCT_CATEGORIES]}
                    {...sharedFieldProps}
                  />
                  <EditableDetailField
                    fieldKey="industry_type"
                    label="Industry Type"
                    value={account.industry_type}
                    rawValue={account.industry_type || ""}
                    inputType="select"
                    options={industryOptions}
                    {...sharedFieldProps}
                  />
                  <EditableDetailField
                    fieldKey="po_value"
                    label="PO Value"
                    value={formatMoney(account.po_value, account.currency)}
                    rawValue={
                      account.po_value !== null && account.po_value !== undefined
                        ? String(account.po_value)
                        : ""
                    }
                    inputType="number"
                    {...sharedFieldProps}
                  />
                  <EditableDetailField
                    fieldKey="job_number"
                    label="Job No."
                    value={account.job_number}
                    rawValue={account.job_number || ""}
                    {...sharedFieldProps}
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100">
                <div className="text-xs font-medium text-slate-700 mb-2.5">
                  Order / Commercial Information
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <EditableDetailField
                    fieldKey="order_status"
                    label="Order Status"
                    value={account.order_status}
                    rawValue={account.order_status || ""}
                    inputType="select"
                    options={[...ORDER_STATUS_OPTIONS]}
                    {...sharedFieldProps}
                  />
                  <EditableDetailField
                    fieldKey="quotation_status"
                    label="Quotation Status"
                    value={account.quotation_status}
                    rawValue={account.quotation_status || ""}
                    inputType="select"
                    options={[...QUOTATION_STATUS_OPTIONS]}
                    {...sharedFieldProps}
                  />
                  <EditableDetailField
                    fieldKey="reason_for_lost"
                    label="Reason For Lost"
                    value={account.reason_for_lost}
                    rawValue={account.reason_for_lost || ""}
                    {...sharedFieldProps}
                  />
                  <EditableDetailField
                    fieldKey="deal_owner"
                    label="Deal Owner"
                    value={account.deal_owner}
                    rawValue={account.deal_owner || ""}
                    inputType={ownerChoices.length > 0 ? "select" : "text"}
                    options={ownerChoices}
                    {...sharedFieldProps}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-4 space-y-4">
          {/* Quick Actions */}
          <div className="bg-white rounded-xl border border-slate-200/90 p-4 sm:p-5 space-y-3">
            <h2 className="text-sm font-medium text-slate-900 border-b border-slate-100 pb-2.5">
              Quick Actions
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2">
              {QUICK_ACTIONS.map((item) => {
                const Icon = item.icon;
                const isSelected = activeAction === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      const next = isSelected ? null : item.key;
                      setActiveAction(next);
                      if (next === "Status") {
                        setQuickStatus(account.status || ACCOUNT_STATUS_OPTIONS[0]);
                      }
                      setActionMsg("");
                    }}
                    className={`flex items-center space-x-2 px-3 py-2 rounded-lg border text-xs transition-colors ${
                      isSelected
                        ? "bg-red-50 border-[#C8102E] text-[#C8102E] font-medium"
                        : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>

            {activeAction && (
              <form
                onSubmit={handleSaveQuickAction}
                className="space-y-2 pt-2 border-t border-slate-100"
              >
                {activeAction === "Status" && (
                  <div>
                    <label
                      htmlFor="quick_status_select"
                      className="block text-[11px] text-slate-600 mb-1"
                    >
                      Select Status
                    </label>
                    <select
                      id="quick_status_select"
                      value={quickStatus}
                      onChange={(e) => setQuickStatus(e.target.value)}
                      className="w-full min-h-[36px] px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:border-[#C8102E]"
                    >
                      {ACCOUNT_STATUS_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                <textarea
                  rows={2}
                  value={actionNote}
                  onChange={(e) => setActionNote(e.target.value)}
                  placeholder={
                    activeAction === "Status"
                      ? "Optional status remark..."
                      : `Enter ${activeAction} note...`
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#C8102E]"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveAction(null)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px] text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={
                      savingAction ||
                      (activeAction === "Status" ? !quickStatus.trim() : !actionNote.trim())
                    }
                    className="px-3 py-1.5 rounded-lg bg-[#C8102E] hover:bg-[#A60D25] disabled:opacity-60 text-white text-[11px]"
                  >
                    {savingAction ? "Saving..." : "Save"}
                  </button>
                </div>
              </form>
            )}

            {actionMsg && (
              <div className="flex items-center space-x-1.5 text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{actionMsg}</span>
              </div>
            )}
          </div>

          {/* Activity & Updates */}
          <div className="bg-white rounded-xl border border-slate-200/90 p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <h2 className="text-sm font-medium text-slate-900">Activity & Updates</h2>
              <span className="text-[11px] text-slate-400">
                {allActivities.length} {allActivities.length === 1 ? "entry" : "entries"}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setActivityTab("all")}
                className={`px-2.5 py-1 rounded-md text-xs transition-colors ${
                  activityTab === "all"
                    ? "bg-red-50 text-[#C8102E] font-medium border border-red-200/80"
                    : "text-slate-600 hover:bg-slate-50 border border-transparent"
                }`}
              >
                All ({allActivities.length})
              </button>
              <button
                type="button"
                onClick={() => setActivityTab("recent")}
                className={`px-2.5 py-1 rounded-md text-xs transition-colors ${
                  activityTab === "recent"
                    ? "bg-red-50 text-[#C8102E] font-medium border border-red-200/80"
                    : "text-slate-600 hover:bg-slate-50 border border-transparent"
                }`}
              >
                Recent Updates ({recentActivities.length})
              </button>
              <button
                type="button"
                onClick={() => setActivityTab("system")}
                className={`px-2.5 py-1 rounded-md text-xs transition-colors ${
                  activityTab === "system"
                    ? "bg-red-50 text-[#C8102E] font-medium border border-red-200/80"
                    : "text-slate-600 hover:bg-slate-50 border border-transparent"
                }`}
              >
                System Updates ({systemActivities.length})
              </button>
            </div>

            {filteredActivities.length === 0 ? (
              <div className="py-4 text-center text-xs text-slate-400">
                No updates available
              </div>
            ) : (
              <div
                className="space-y-2.5 max-h-56 overflow-y-auto pr-1"
                style={{ scrollbarWidth: "thin" }}
              >
                {filteredActivities.map((act) => (
                  <div
                    key={act.id}
                    className="rounded-lg border border-slate-100 bg-slate-50/70 p-2.5 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-slate-800">{act.action_type}</span>
                      <span className="text-[10px] text-slate-400">
                        {formatDateTime(act.created_at)}
                      </span>
                    </div>
                    <p className="text-slate-600">{act.note}</p>
                    <div className="text-[10px] text-slate-400">By {act.created_by}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Additional Information */}
          <div className="bg-white rounded-xl border border-slate-200/90 p-4 sm:p-5 space-y-3">
            <h2 className="text-sm font-medium text-slate-900 border-b border-slate-100 pb-2.5">
              Additional Information
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <EditableDetailField
                fieldKey="project_address"
                label="Project Location"
                value={account.project_address || account.project_city}
                rawValue={account.project_address || account.project_city || ""}
                {...sharedFieldProps}
              />
              <EditableDetailField
                fieldKey="consultant_ar_name"
                label="Consultant Name"
                value={account.consultant_ar_name}
                rawValue={account.consultant_ar_name || ""}
                {...sharedFieldProps}
              />
              <EditableDetailField
                fieldKey="pmc_name"
                label="PMC Name"
                value={account.pmc_name}
                rawValue={account.pmc_name || ""}
                {...sharedFieldProps}
              />
              <EditableDetailField
                fieldKey="architect_name"
                label="Architect Name"
                value={account.architect_name}
                rawValue={account.architect_name || ""}
                {...sharedFieldProps}
              />
              <EditableDetailField
                fieldKey="alternate_phone"
                label="Alternate Phone"
                value={account.alternate_phone || primaryContact?.mobile_number}
                rawValue={account.alternate_phone || primaryContact?.mobile_number || ""}
                {...sharedFieldProps}
              />
              <EditableDetailField
                fieldKey="alternate_email"
                label="Alternate Email"
                value={account.alternate_email || primaryContact?.email}
                rawValue={account.alternate_email || primaryContact?.email || ""}
                {...sharedFieldProps}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
