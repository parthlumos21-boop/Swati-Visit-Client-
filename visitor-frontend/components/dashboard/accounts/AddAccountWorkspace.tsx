"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { ACCOUNT_WORKFLOW_STEPS } from "@/lib/constants";
import type { SearchableOption } from "@/components/shared/SearchableSelect";
import AccountInfoCard from "./AccountInfoCard";
import ProjectAndCommercialCards from "./ProjectAndCommercialCards";
import ContactsStepCard from "./ContactsStepCard";
import type {
  AccountFieldErrors,
  AccountFormData,
  ExistingAccountRecord,
} from "./types";

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function createInitialFormData(): AccountFormData {
  return {
    is_existing_customer: false,
    existing_account_id: "",
    account_name: "",
    account_date: getTodayIso(),
    vertical_name: "",
    account_source: "",
    account_source_id: null,
    account_owner: "",
    state: "",
    industry_type: "",
    industry_type_id: null,
    inquiry_ref_no: "",
    inquiry_ref_date: "",
    remark: "",
    address: "",
    customer_name: "",
    customer_type: "",
    consultant_ar_name: "",
    customer_ref_no: "",
    customer_ref_date: "",
    gstin: "",
    job_number: "",
    expected_closure_date: "",
    quotation_status: "",
    order_status: "",
    project_name: "",
    deal_date: getTodayIso(),
    deal_owner: "",
    pmc_name: "",
    project_description: "",
    project_address: "",
    project_city: "",
    po_value: "",
    deal_value: "",
    currency: "INR",
    probability: 50,
    product_category: "",
    deal_type: "",
    contacts: [],
  };
}

interface AddAccountWorkspaceProps {
  editAccountId?: string;
  fromView?: string;
}

export default function AddAccountWorkspace({
  editAccountId,
  fromView = "search-account",
}: AddAccountWorkspaceProps) {
  const router = useRouter();
  const isEditMode = Boolean(editAccountId);
  const [activeStep, setActiveStep] = useState<number>(1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [formData, setFormData] = useState<AccountFormData>(createInitialFormData);
  const [errors, setErrors] = useState<AccountFieldErrors>({});

  const [ownerOptions, setOwnerOptions] = useState<SearchableOption[]>([]);
  const [loadingOwners, setLoadingOwners] = useState<boolean>(true);
  const [existingAccounts, setExistingAccounts] = useState<ExistingAccountRecord[]>([]);
  const [nextAccountNo, setNextAccountNo] = useState<string>("ACC-1001");
  const [addedBy, setAddedBy] = useState<string>("Admin");

  const [savingAction, setSavingAction] = useState<"draft" | "submit" | null>(null);
  const [bannerError, setBannerError] = useState<string>("");
  const [bannerSuccess, setBannerSuccess] = useState<string>("");

  useEffect(() => {
    try {
      const stored = localStorage.getItem("swati_auth_user");
      if (stored) {
        const user = JSON.parse(stored);
        if (user?.name) setAddedBy(String(user.name));
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    async function loadData() {
      setLoadingOwners(true);
      try {
        const [empRes, accRes] = await Promise.all([
          fetch("/api/employees", { cache: "no-store" }),
          fetch("/api/accounts", { cache: "no-store" }),
        ]);

        if (empRes.ok) {
          const empData = await empRes.json();
          const list = Array.isArray(empData.employees) ? empData.employees : [];
          setOwnerOptions(
            list.map((e: { name: string; department?: string }) => ({
              value: e.name,
              label: e.name,
              sublabel: e.department || undefined,
            }))
          );
        }

        if (accRes.ok) {
          const accData = await accRes.json();
          if (accData.nextAccountNo && !editAccountId) {
            setNextAccountNo(accData.nextAccountNo);
          }
          if (Array.isArray(accData.accounts)) {
            setExistingAccounts(accData.accounts);
          }
        }

        if (editAccountId) {
          const detailRes = await fetch(`/api/accounts/${editAccountId}`, {
            cache: "no-store",
          });
          if (detailRes.ok) {
            const detailData = await detailRes.json();
            const acc = detailData.account;
            if (acc) {
              if (acc.account_no) setNextAccountNo(acc.account_no);
              setFormData({
                is_existing_customer: Boolean(acc.is_existing_customer),
                existing_account_id: acc.existing_account_id || "",
                account_name: acc.account_name || "",
                account_date: acc.account_date || getTodayIso(),
                vertical_name: acc.vertical_name || "",
                account_source: acc.account_source || "",
                account_source_id: acc.account_source_id ?? null,
                account_owner: acc.account_owner || "",
                state: acc.state || "",
                industry_type: acc.industry_type || "",
                industry_type_id: acc.industry_type_id ?? null,
                inquiry_ref_no: acc.inquiry_ref_no || "",
                inquiry_ref_date: acc.inquiry_ref_date || "",
                remark: acc.remark || "",
                address: acc.address || "",
                customer_name: acc.customer_name || "",
                customer_type: acc.customer_type || "",
                consultant_ar_name: acc.consultant_ar_name || "",
                customer_ref_no: acc.customer_ref_no || "",
                customer_ref_date: acc.customer_ref_date || "",
                gstin: acc.gstin || "",
                job_number: acc.job_number || "",
                expected_closure_date: acc.expected_closure_date || "",
                quotation_status: acc.quotation_status || "",
                order_status: acc.order_status || "",
                project_name: acc.project_name || "",
                deal_date: acc.deal_date || getTodayIso(),
                deal_owner: acc.deal_owner || "",
                pmc_name: acc.pmc_name || "",
                project_description: acc.project_description || "",
                project_address: acc.project_address || "",
                project_city: acc.project_city || "",
                po_value: acc.po_value !== null && acc.po_value !== undefined ? String(acc.po_value) : "",
                deal_value: acc.deal_value !== null && acc.deal_value !== undefined ? String(acc.deal_value) : "",
                currency: acc.currency || "INR",
                probability: Number(acc.probability ?? 50),
                product_category: acc.product_category || "",
                deal_type: acc.deal_type || "",
                contacts: Array.isArray(acc.contacts) ? acc.contacts : [],
              });
            }
          }
        }
      } catch (err) {
        console.error("Failed to load account form dependencies:", err);
      } finally {
        setLoadingOwners(false);
      }
    }
    loadData();
  }, [editAccountId]);

  const updateField = <K extends keyof AccountFormData>(
    field: K,
    value: AccountFormData[K]
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSelectExistingAccount = (accountId: string) => {
    if (!accountId) {
      updateField("existing_account_id", "");
      return;
    }
    const matched = existingAccounts.find((acc) => acc.id === accountId);
    if (!matched) {
      updateField("existing_account_id", accountId);
      return;
    }

    setFormData((prev) => ({
      ...prev,
      is_existing_customer: true,
      existing_account_id: matched.id,
      account_name: matched.account_name || prev.account_name,
      vertical_name: matched.vertical_name || prev.vertical_name,
      account_source: matched.account_source || prev.account_source,
      account_source_id: matched.account_source_id ?? prev.account_source_id,
      account_owner: matched.account_owner || prev.account_owner,
      state: matched.state || prev.state,
      industry_type: matched.industry_type || prev.industry_type,
      industry_type_id: matched.industry_type_id ?? prev.industry_type_id,
      customer_name: matched.customer_name || prev.customer_name,
      customer_type: matched.customer_type || prev.customer_type,
      consultant_ar_name: matched.consultant_ar_name || prev.consultant_ar_name,
      address: matched.address || prev.address,
      gstin: matched.gstin || prev.gstin,
      contacts:
        Array.isArray(matched.contacts) && matched.contacts.length > 0
          ? matched.contacts.map((c, idx) => ({
              id: `existing-${matched.id}-${idx}-${Date.now()}`,
              contact_name: c.contact_name || "",
              designation: c.designation || "",
              mobile_number: c.mobile_number || "",
              email: c.email || "",
              department: c.department || "",
              contact_type: c.contact_type || "",
            }))
          : prev.contacts,
    }));
    setErrors({});
  };

  const validateStep = (step: number): boolean => {
    const newErrors: AccountFieldErrors = {};

    if (step === 1) {
      if (!formData.account_name.trim()) newErrors.account_name = "Account Name is required";
      if (!formData.account_date) newErrors.account_date = "Account Date is required";
      if (!formData.vertical_name) newErrors.vertical_name = "Vertical Name is required";
      if (!formData.account_source) newErrors.account_source = "Account Source is required";
      if (!formData.account_owner) newErrors.account_owner = "Account Owner is required";
      if (!formData.state) newErrors.state = "State is required";
      if (!formData.customer_type) newErrors.customer_type = "Customer Type is required";
      if (!formData.industry_type) newErrors.industry_type = "Industry Type is required";
      if (!formData.deal_owner) newErrors.deal_owner = "Deal Owner is required";
    }

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      setBannerError("Please fill in all required fields marked with * before continuing.");
      return false;
    }
    setBannerError("");
    return true;
  };

  const handleNext = () => {
    if (!validateStep(activeStep)) return;
    setCompletedSteps((prev) => (prev.includes(activeStep) ? prev : [...prev, activeStep]));
    setActiveStep((prev) => Math.min(ACCOUNT_WORKFLOW_STEPS.length, prev + 1));
  };

  const handlePrevious = () => {
    setBannerError("");
    setActiveStep((prev) => Math.max(1, prev - 1));
  };

  const handleStepSelect = (stepId: number) => {
    if (stepId === activeStep) return;
    if (stepId < activeStep || completedSteps.includes(stepId)) {
      setBannerError("");
      setActiveStep(stepId);
      return;
    }
    if (validateStep(activeStep)) {
      setCompletedSteps((prev) => (prev.includes(activeStep) ? prev : [...prev, activeStep]));
      setActiveStep(stepId);
    }
  };

  const submitAccount = async (mode: "Draft" | "Submitted") => {
    if (savingAction) return;
    setBannerError("");
    setBannerSuccess("");

    if (mode === "Submitted") {
      if (!validateStep(1)) {
        setActiveStep(1);
        return;
      }
    } else if (!formData.account_name.trim() && !formData.customer_name.trim()) {
      setBannerError("Enter at least an Account Name or Customer Name to save as draft.");
      return;
    }

    setSavingAction(mode === "Draft" ? "draft" : "submit");
    try {
      const isExistingCustomerDealOnly =
        !isEditMode &&
        mode === "Submitted" &&
        formData.is_existing_customer &&
        Boolean(formData.existing_account_id);

      if (isExistingCustomerDealOnly) {
        const dealRes = await fetch("/api/deals", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            account_id: formData.existing_account_id,
            account_name: formData.account_name,
            account_owner: formData.account_owner,
            project_name: formData.project_name,
            deal_date: formData.deal_date,
            deal_owner: formData.deal_owner,
            deal_type: formData.deal_type,
            deal_status: "New",
            deal_value: formData.deal_value,
            po_value: formData.po_value,
            currency: formData.currency,
            job_number: formData.job_number,
            quotation_owner_name: formData.deal_owner,
            added_by: addedBy,
          }),
        });
        const dealData = await dealRes.json();
        if (!dealRes.ok || !dealData.success) {
          setBannerError(dealData.error || "Failed to add deal to existing account.");
          return;
        }
        setBannerSuccess(`Deal ${dealData.deal.deal_no} added to existing account.`);
        setFormData(createInitialFormData());
        setCompletedSteps([]);
        setActiveStep(1);
        router.push("/admin/dashboard?tab=crm&view=my-deals");
        return;
      }

      const endpoint = isEditMode ? `/api/accounts/${editAccountId}` : "/api/accounts";
      const method = isEditMode ? "PATCH" : "POST";
      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          submit_mode: mode,
          ...(isEditMode ? {} : { status: mode === "Draft" ? "Draft" : "New" }),
          added_by: addedBy,
          updated_by: addedBy,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setBannerError(data.error || "Failed to save account.");
        return;
      }

      if (data.nextAccountNo && !isEditMode) setNextAccountNo(data.nextAccountNo);
      setBannerSuccess(
        isEditMode
          ? `Account ${data.account.account_no} updated successfully.`
          : mode === "Draft"
          ? `Draft ${data.account.account_no} saved successfully.`
          : `Account ${data.account.account_no} submitted successfully.`
      );

      if (mode === "Submitted") {
        if (isEditMode && editAccountId) {
          router.push(
            `/admin/dashboard?tab=crm&view=account-detail&id=${editAccountId}&from=${fromView}`
          );
        } else {
          if (data.account) {
            setExistingAccounts((prev) => [data.account, ...prev]);
          }
          setFormData(createInitialFormData());
          setCompletedSteps([]);
          setActiveStep(1);
          router.push("/admin/dashboard?tab=crm&view=search-account");
        }
      }
    } catch (err) {
      console.error("Failed to save account:", err);
      setBannerError("Network error while saving account.");
    } finally {
      setSavingAction(null);
    }
  };

  return (
    <div className="bg-[#F7F8FA] min-h-full w-full rounded-xl border border-slate-200/80 flex flex-col font-normal">
      {/* Top Header */}
      <div className="bg-white border-b border-slate-200/80 px-3 sm:px-5 py-3.5 rounded-t-xl">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-base sm:text-lg font-medium text-slate-900 tracking-tight">
                {isEditMode ? "Edit Account" : "Create New Account"}
              </h1>
              <span className="text-[11px] font-medium text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-md">
                {nextAccountNo}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Manage account, customer and project information
            </p>
          </div>
        </div>
      </div>

      {/* Unified Horizontal 2-Step Workflow Bar */}
      <div className="bg-white border-b border-slate-200/80 px-3 sm:px-5 py-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
          {ACCOUNT_WORKFLOW_STEPS.map((step) => {
            const isActive = step.id === activeStep;
            const isCompleted = completedSteps.includes(step.id);
            const canClick = isCompleted || step.id <= activeStep;
            return (
              <button
                key={step.id}
                type="button"
                disabled={!canClick}
                onClick={() => handleStepSelect(step.id)}
                className={`w-full text-left p-2.5 sm:p-3 rounded-xl border flex items-center space-x-2.5 sm:space-x-3 transition-colors ${
                  isActive
                    ? "bg-red-50/80 border-[#C8102E]"
                    : isCompleted
                    ? "bg-emerald-50/50 border-emerald-200 hover:bg-emerald-50"
                    : canClick
                    ? "bg-white border-slate-200 hover:bg-slate-50"
                    : "bg-slate-50/70 border-slate-200/70 opacity-65 cursor-not-allowed"
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs flex-shrink-0 ${
                    isActive
                      ? "bg-[#C8102E] text-white"
                      : isCompleted
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-100 text-slate-500 border border-slate-200"
                  }`}
                >
                  {isCompleted && !isActive ? <Check className="w-3.5 h-3.5" /> : step.id}
                </span>
                <div className="min-w-0">
                  <div
                    className={`text-xs font-medium truncate ${
                      isActive
                        ? "text-[#C8102E]"
                        : isCompleted
                        ? "text-emerald-800"
                        : "text-slate-800"
                    }`}
                  >
                    {step.title}
                  </div>
                  <div className="hidden sm:block text-[11px] text-slate-500 truncate mt-0.5">
                    {step.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Full-Width Horizontal Main Form Workspace */}
      <div className="flex-1 p-3 sm:p-5">
        <div className="w-full space-y-4 min-w-0">
          {bannerError && (
            <div className="flex items-center space-x-2 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-[#C8102E]">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{bannerError}</span>
            </div>
          )}

          {bannerSuccess && (
            <div className="flex items-center space-x-2 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-700">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>{bannerSuccess}</span>
            </div>
          )}

          {activeStep === 1 && (
            <>
              <AccountInfoCard
                formData={formData}
                errors={errors}
                ownerOptions={ownerOptions}
                loadingOwners={loadingOwners}
                existingAccounts={existingAccounts}
                onSelectExistingAccount={handleSelectExistingAccount}
                onChange={updateField}
              />
              <ProjectAndCommercialCards
                formData={formData}
                errors={errors}
                ownerOptions={ownerOptions}
                loadingOwners={loadingOwners}
                onChange={updateField}
              />
            </>
          )}

          {activeStep === 2 && (
            <ContactsStepCard
              contacts={formData.contacts}
              onChangeContacts={(contacts) => updateField("contacts", contacts)}
            />
          )}
        </div>
      </div>

      {/* Sticky Bottom Action Bar */}
      <div className="sticky bottom-0 z-20 bg-white/95 backdrop-blur-sm border-t border-slate-200/90 px-3 sm:px-5 py-3.5 rounded-b-xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => router.push("/admin/dashboard")}
            className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs text-slate-600 transition-colors"
          >
            Cancel
          </button>
        </div>

        <div className="flex items-center justify-end gap-2">
          {activeStep > 1 && (
            <button
              type="button"
              onClick={handlePrevious}
              className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs text-slate-700 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Previous</span>
            </button>
          )}

          {activeStep < ACCOUNT_WORKFLOW_STEPS.length ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center space-x-1.5 px-5 py-2 rounded-lg bg-[#C8102E] hover:bg-[#A60D25] text-white text-xs transition-colors"
            >
              <span>Next</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              disabled={savingAction !== null}
              onClick={() => submitAccount("Submitted")}
              className="inline-flex items-center space-x-1.5 px-5 py-2 rounded-lg bg-[#C8102E] hover:bg-[#A60D25] disabled:opacity-60 text-white text-xs transition-colors"
            >
              {savingAction === "submit" ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Check className="w-3.5 h-3.5" />
              )}
              <span>{savingAction === "submit" ? "Submitting..." : "Submit Account"}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
