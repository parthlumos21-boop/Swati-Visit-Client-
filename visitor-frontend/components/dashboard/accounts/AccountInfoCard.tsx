"use client";

import React, { useMemo } from "react";
import { Building2 } from "lucide-react";
import SearchableSelect, { type SearchableOption } from "@/components/shared/SearchableSelect";
import { useLookup } from "@/hooks/useLookup";
import {
  ACCOUNT_SOURCES,
  ACCOUNT_VERTICALS,
  CUSTOMER_TYPES,
  INDIAN_STATES,
  INDUSTRY_TYPES,
} from "@/lib/constants";
import type {
  AccountFieldErrors,
  AccountFormData,
  ExistingAccountRecord,
} from "./types";

interface AccountInfoCardProps {
  formData: AccountFormData;
  errors: AccountFieldErrors;
  ownerOptions: SearchableOption[];
  loadingOwners: boolean;
  existingAccounts: ExistingAccountRecord[];
  onSelectExistingAccount: (accountId: string) => void;
  onChange: <K extends keyof AccountFormData>(field: K, value: AccountFormData[K]) => void;
}

export default function AccountInfoCard({
  formData,
  errors,
  ownerOptions,
  loadingOwners,
  existingAccounts,
  onSelectExistingAccount,
  onChange,
}: AccountInfoCardProps) {
  const industryLookup = useLookup("industry-types", 300);
  const sourceLookup = useLookup("account-sources", 300);

  const industryOptions = useMemo<Array<string | SearchableOption>>(() => {
    if (industryLookup.error || industryLookup.items.length === 0) {
      return [...INDUSTRY_TYPES];
    }
    return industryLookup.items.map((item) => ({
      value: item.name,
      label: item.name,
    }));
  }, [industryLookup.error, industryLookup.items]);

  const sourceOptions = useMemo<Array<string | SearchableOption>>(() => {
    if (sourceLookup.error) return [...ACCOUNT_SOURCES];
    return sourceLookup.items.map((item) => ({
      value: item.name,
      label: item.name,
    }));
  }, [sourceLookup.error, sourceLookup.items]);

  const existingAccountOptions = useMemo<SearchableOption[]>(() => {
    return existingAccounts
      .filter((acc) => Boolean(acc.account_name || acc.customer_name))
      .map((acc) => ({
        value: acc.id,
        label: acc.account_name || acc.customer_name || acc.account_no,
        sublabel: [acc.account_no, acc.customer_name, acc.state]
          .filter(Boolean)
          .join(" • "),
      }));
  }, [existingAccounts]);

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 p-4 sm:p-6 space-y-5">
      <div className="flex items-start space-x-3 pb-3.5 border-b border-slate-100">
        <div className="w-8 h-8 rounded-lg bg-red-50 text-[#C8102E] flex items-center justify-center flex-shrink-0">
          <Building2 className="w-4 h-4" />
        </div>
        <div>
          <h2 className="text-sm font-medium text-slate-900">Account Basic Details</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Enter the key details about the account. Fields marked with an asterisk (*) are mandatory.
          </p>
        </div>
      </div>

      {/* Existing Customer Checkbox & Scrollable Customer Account Search */}
      <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 sm:p-4 space-y-3">
        <label
          htmlFor="is_existing_customer"
          className="inline-flex items-center space-x-2.5 cursor-pointer select-none"
        >
          <input
            id="is_existing_customer"
            type="checkbox"
            checked={formData.is_existing_customer}
            onChange={(e) => {
              const checked = e.target.checked;
              onChange("is_existing_customer", checked);
              if (!checked) {
                onSelectExistingAccount("");
              }
            }}
            className="w-4 h-4 rounded border-slate-300 text-[#C8102E] focus:ring-[#C8102E] accent-[#C8102E] cursor-pointer"
          />
          <span className="text-xs font-medium text-slate-800">
            Are Existing Customer?
          </span>
        </label>

        {formData.is_existing_customer && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            <div>
              <label
                htmlFor="existing_account_id"
                className="block text-xs text-slate-700 mb-1.5"
              >
                Search Customer Account
              </label>
              <SearchableSelect
                id="existing_account_id"
                value={formData.existing_account_id}
                onChange={(val) => onSelectExistingAccount(val)}
                options={existingAccountOptions}
                loading={loadingOwners}
                placeholder="Select customer account..."
                searchPlaceholder="Search by account name, code, customer, or state..."
                emptyText="No existing customer accounts found"
              />
              {formData.existing_account_id && (
                <p className="text-[11px] text-emerald-700 mt-1.5">
                  Submitting will add a new isolated Deal to this existing account (no duplicate account will be created).
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <div>
          <label htmlFor="account_name" className="block text-xs text-slate-700 mb-1.5">
            Account Name <span className="text-[#C8102E]">*</span>
          </label>
          <input
            id="account_name"
            type="text"
            value={formData.account_name}
            onChange={(e) => onChange("account_name", e.target.value)}
            placeholder="Enter account or organization name"
            className={`w-full min-h-[40px] px-3 py-2 rounded-lg border text-base sm:text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none ${
              errors.account_name
                ? "border-red-400 focus:border-[#C8102E]"
                : "border-slate-200 focus:border-[#C8102E]"
            }`}
          />
          {errors.account_name && (
            <p className="text-[11px] text-[#C8102E] mt-1">{errors.account_name}</p>
          )}
        </div>

        <div>
          <label htmlFor="account_date" className="block text-xs text-slate-700 mb-1.5">
            Account Date <span className="text-[#C8102E]">*</span>
          </label>
          <input
            id="account_date"
            type="date"
            value={formData.account_date}
            onChange={(e) => onChange("account_date", e.target.value)}
            className={`w-full min-h-[40px] px-3 py-2 rounded-lg border text-base sm:text-xs text-slate-900 focus:outline-none ${
              errors.account_date
                ? "border-red-400 focus:border-[#C8102E]"
                : "border-slate-200 focus:border-[#C8102E]"
            }`}
          />
          {errors.account_date && (
            <p className="text-[11px] text-[#C8102E] mt-1">{errors.account_date}</p>
          )}
        </div>

        <div>
          <label htmlFor="vertical_name" className="block text-xs text-slate-700 mb-1.5">
            Vertical Name <span className="text-[#C8102E]">*</span>
          </label>
          <SearchableSelect
            id="vertical_name"
            value={formData.vertical_name}
            onChange={(val) => onChange("vertical_name", val)}
            options={[...ACCOUNT_VERTICALS]}
            placeholder="Select"
            error={Boolean(errors.vertical_name)}
          />
          {errors.vertical_name && (
            <p className="text-[11px] text-[#C8102E] mt-1">{errors.vertical_name}</p>
          )}
        </div>

        <div>
          <label htmlFor="account_source" className="block text-xs text-slate-700 mb-1.5">
            Account Source <span className="text-[#C8102E]">*</span>
          </label>
          <SearchableSelect
            id="account_source"
            value={formData.account_source}
            onChange={(val) => {
              onChange("account_source", val);
              const found = sourceLookup.items.find((i) => i.name === val);
              onChange("account_source_id", found ? found.id : null);
            }}
            options={sourceOptions}
            loading={sourceLookup.loading}
            onSearchChange={sourceLookup.setSearchQuery}
            onAddNew={async (name) => {
              const created = await sourceLookup.addOption(name);
              onChange("account_source_id", created.id);
              return { value: created.name, label: created.name };
            }}
            placeholder="Select"
            error={Boolean(errors.account_source)}
          />
          {errors.account_source && (
            <p className="text-[11px] text-[#C8102E] mt-1">{errors.account_source}</p>
          )}
        </div>

        <div>
          <label htmlFor="account_owner" className="block text-xs text-slate-700 mb-1.5">
            Account Owner <span className="text-[#C8102E]">*</span>
          </label>
          <SearchableSelect
            id="account_owner"
            value={formData.account_owner}
            onChange={(val) => onChange("account_owner", val)}
            options={ownerOptions}
            loading={loadingOwners}
            placeholder="Select"
            error={Boolean(errors.account_owner)}
          />
          {errors.account_owner && (
            <p className="text-[11px] text-[#C8102E] mt-1">{errors.account_owner}</p>
          )}
        </div>

        <div>
          <label htmlFor="state" className="block text-xs text-slate-700 mb-1.5">
            State <span className="text-[#C8102E]">*</span>
          </label>
          <SearchableSelect
            id="state"
            value={formData.state}
            onChange={(val) => onChange("state", val)}
            options={[...INDIAN_STATES]}
            placeholder="Select"
            error={Boolean(errors.state)}
          />
          {errors.state && <p className="text-[11px] text-[#C8102E] mt-1">{errors.state}</p>}
        </div>

        <div>
          <label htmlFor="customer_name" className="block text-xs text-slate-700 mb-1.5">
            Customer Name
          </label>
          <input
            id="customer_name"
            type="text"
            value={formData.customer_name}
            onChange={(e) => onChange("customer_name", e.target.value)}
            placeholder="Enter customer name"
            className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-200 text-base sm:text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#C8102E]"
          />
        </div>

        <div>
          <label htmlFor="customer_type" className="block text-xs text-slate-700 mb-1.5">
            Customer Type <span className="text-[#C8102E]">*</span>
          </label>
          <SearchableSelect
            id="customer_type"
            value={formData.customer_type}
            onChange={(val) => onChange("customer_type", val)}
            options={[...CUSTOMER_TYPES]}
            placeholder="Select"
            error={Boolean(errors.customer_type)}
          />
          {errors.customer_type && (
            <p className="text-[11px] text-[#C8102E] mt-1">{errors.customer_type}</p>
          )}
        </div>

        <div>
          <label htmlFor="consultant_ar_name" className="block text-xs text-slate-700 mb-1.5">
            Consultant/AR Name
          </label>
          <input
            id="consultant_ar_name"
            type="text"
            value={formData.consultant_ar_name}
            onChange={(e) => onChange("consultant_ar_name", e.target.value)}
            placeholder="Enter consultant or architect name"
            className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-200 text-base sm:text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#C8102E]"
          />
        </div>

        <div>
          <label htmlFor="industry_type" className="block text-xs text-slate-700 mb-1.5">
            Industry Type <span className="text-[#C8102E]">*</span>
          </label>
          <SearchableSelect
            id="industry_type"
            value={formData.industry_type}
            onChange={(val) => {
              onChange("industry_type", val);
              const found = industryLookup.items.find((i) => i.name === val);
              onChange("industry_type_id", found ? found.id : null);
            }}
            options={industryOptions}
            loading={industryLookup.loading}
            onSearchChange={industryLookup.setSearchQuery}
            onAddNew={async (name) => {
              const created = await industryLookup.addOption(name);
              onChange("industry_type_id", created.id);
              return { value: created.name, label: created.name };
            }}
            placeholder="Select"
            error={Boolean(errors.industry_type)}
          />
          {errors.industry_type && (
            <p className="text-[11px] text-[#C8102E] mt-1">{errors.industry_type}</p>
          )}
        </div>

        <div>
          <label htmlFor="inquiry_ref_no" className="block text-xs text-slate-700 mb-1.5">
            Inquiry Ref No.
          </label>
          <input
            id="inquiry_ref_no"
            type="text"
            value={formData.inquiry_ref_no}
            onChange={(e) => onChange("inquiry_ref_no", e.target.value)}
            placeholder="e.g. INQ-2026-014"
            className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-200 text-base sm:text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#C8102E]"
          />
        </div>

        <div>
          <label htmlFor="inquiry_ref_date" className="block text-xs text-slate-700 mb-1.5">
            Inquiry Ref Date
          </label>
          <input
            id="inquiry_ref_date"
            type="date"
            value={formData.inquiry_ref_date}
            onChange={(e) => onChange("inquiry_ref_date", e.target.value)}
            className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-200 text-base sm:text-xs text-slate-900 focus:outline-none focus:border-[#C8102E]"
          />
        </div>

        <div className="md:col-span-2 xl:col-span-3">
          <label htmlFor="account_address" className="block text-xs text-slate-700 mb-1.5">
            Address
          </label>
          <textarea
            id="account_address"
            rows={2}
            value={formData.address}
            onChange={(e) => onChange("address", e.target.value)}
            placeholder="Registered office / industrial estate address"
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-base sm:text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#C8102E]"
          />
        </div>

        <div className="md:col-span-2 xl:col-span-3">
          <label htmlFor="account_remark" className="block text-xs text-slate-700 mb-1.5">
            Remark
          </label>
          <textarea
            id="account_remark"
            rows={2}
            value={formData.remark}
            onChange={(e) => onChange("remark", e.target.value)}
            placeholder="Internal notes or account context..."
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-base sm:text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#C8102E]"
          />
        </div>
      </div>
    </div>
  );
}
