"use client";

import React from "react";
import { Briefcase } from "lucide-react";
import SearchableSelect, { type SearchableOption } from "@/components/shared/SearchableSelect";
import {
  CURRENCY_OPTIONS,
  DEAL_TYPES,
  ORDER_STATUS_OPTIONS,
  PRODUCT_CATEGORIES,
  QUOTATION_STATUS_OPTIONS,
} from "@/lib/constants";
import type { AccountFieldErrors, AccountFormData } from "./types";

interface ProjectAndCommercialCardsProps {
  formData: AccountFormData;
  errors: AccountFieldErrors;
  ownerOptions: SearchableOption[];
  loadingOwners: boolean;
  onChange: <K extends keyof AccountFormData>(field: K, value: AccountFormData[K]) => void;
}

function sanitizeDecimalInput(raw: string): string {
  const cleaned = raw.replace(/[^0-9.]/g, "");
  const parts = cleaned.split(".");
  if (parts.length <= 2) return cleaned;
  return `${parts[0]}.${parts.slice(1).join("")}`;
}

export default function ProjectAndCommercialCards({
  formData,
  errors,
  ownerOptions,
  loadingOwners,
  onChange,
}: ProjectAndCommercialCardsProps) {
  return (
    <div className="bg-white rounded-xl border border-slate-200/90 p-4 sm:p-6 space-y-6">
      {/* Project Details Header */}
      <div className="flex items-start space-x-3 pb-3.5 border-b border-slate-100">
        <div className="w-8 h-8 rounded-lg bg-red-50 text-[#C8102E] flex items-center justify-center flex-shrink-0">
          <Briefcase className="w-4 h-4" />
        </div>
        <div>
          <h2 className="text-sm font-medium text-slate-900">Project Details</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Key project and deal information for this account.
          </p>
        </div>
      </div>

      {/* Project & Deal Fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <div>
          <label htmlFor="project_name" className="block text-xs text-slate-700 mb-1.5">
            Project Name
          </label>
          <input
            id="project_name"
            type="text"
            value={formData.project_name}
            onChange={(e) => onChange("project_name", e.target.value)}
            placeholder="Enter project or plant title"
            className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-200 text-base sm:text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#C8102E]"
          />
        </div>

        <div>
          <label htmlFor="deal_date" className="block text-xs text-slate-700 mb-1.5">
            Deal Date
          </label>
          <input
            id="deal_date"
            type="date"
            value={formData.deal_date}
            onChange={(e) => onChange("deal_date", e.target.value)}
            className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-200 text-base sm:text-xs text-slate-900 focus:outline-none focus:border-[#C8102E]"
          />
        </div>

        <div>
          <label htmlFor="deal_owner" className="block text-xs text-slate-700 mb-1.5">
            Deal Owner <span className="text-[#C8102E]">*</span>
          </label>
          <SearchableSelect
            id="deal_owner"
            value={formData.deal_owner}
            onChange={(val) => onChange("deal_owner", val)}
            options={ownerOptions}
            loading={loadingOwners}
            placeholder="Select"
            error={Boolean(errors.deal_owner)}
          />
          {errors.deal_owner && (
            <p className="text-[11px] text-[#C8102E] mt-1">{errors.deal_owner}</p>
          )}
        </div>

        <div>
          <label htmlFor="pmc_name" className="block text-xs text-slate-700 mb-1.5">
            PMC Name
          </label>
          <input
            id="pmc_name"
            type="text"
            value={formData.pmc_name}
            onChange={(e) => onChange("pmc_name", e.target.value)}
            placeholder="Project Management Consultant"
            className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-200 text-base sm:text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#C8102E]"
          />
        </div>

        <div>
          <label htmlFor="project_city" className="block text-xs text-slate-700 mb-1.5">
            City
          </label>
          <input
            id="project_city"
            type="text"
            value={formData.project_city}
            onChange={(e) => onChange("project_city", e.target.value)}
            placeholder="e.g. Ahmedabad, Surat, Vadodara"
            className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-200 text-base sm:text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#C8102E]"
          />
        </div>

        <div>
          <label htmlFor="project_address" className="block text-xs text-slate-700 mb-1.5">
            Address
          </label>
          <input
            id="project_address"
            type="text"
            value={formData.project_address}
            onChange={(e) => onChange("project_address", e.target.value)}
            placeholder="Project site address"
            className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-200 text-base sm:text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#C8102E]"
          />
        </div>

        <div className="md:col-span-2 xl:col-span-3">
          <label htmlFor="project_description" className="block text-xs text-slate-700 mb-1.5">
            Description
          </label>
          <textarea
            id="project_description"
            rows={2}
            value={formData.project_description}
            onChange={(e) => onChange("project_description", e.target.value)}
            placeholder="Switchgear rating, panel configuration, or project deliverables..."
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-base sm:text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#C8102E]"
          />
        </div>
      </div>

      {/* Commercial & Order Reference Fields (Unified Inside Same Card) */}
      <div className="pt-5 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <div>
          <label htmlFor="currency" className="block text-xs text-slate-700 mb-1.5">
            Currency
          </label>
          <SearchableSelect
            id="currency"
            value={formData.currency}
            onChange={(val) => onChange("currency", val || "INR")}
            options={[...CURRENCY_OPTIONS]}
            placeholder="Select"
          />
        </div>

        <div>
          <label htmlFor="po_value" className="block text-xs text-slate-700 mb-1.5">
            PO Value ({formData.currency || "INR"})
          </label>
          <input
            id="po_value"
            type="text"
            inputMode="decimal"
            value={formData.po_value}
            onChange={(e) => onChange("po_value", sanitizeDecimalInput(e.target.value))}
            placeholder="0.00"
            className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-200 text-base sm:text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#C8102E]"
          />
        </div>

        <div>
          <label htmlFor="deal_value" className="block text-xs text-slate-700 mb-1.5">
            Deal Value ({formData.currency || "INR"})
          </label>
          <input
            id="deal_value"
            type="text"
            inputMode="decimal"
            value={formData.deal_value}
            onChange={(e) => onChange("deal_value", sanitizeDecimalInput(e.target.value))}
            placeholder="0.00"
            className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-200 text-base sm:text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#C8102E]"
          />
        </div>

        <div>
          <label htmlFor="expected_closure_date" className="block text-xs text-slate-700 mb-1.5">
            Expected Closure Date
          </label>
          <input
            id="expected_closure_date"
            type="date"
            value={formData.expected_closure_date}
            onChange={(e) => onChange("expected_closure_date", e.target.value)}
            className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-200 text-base sm:text-xs text-slate-900 focus:outline-none focus:border-[#C8102E]"
          />
        </div>

        <div>
          <label htmlFor="product_category" className="block text-xs text-slate-700 mb-1.5">
            Product Category
          </label>
          <SearchableSelect
            id="product_category"
            value={formData.product_category}
            onChange={(val) => onChange("product_category", val)}
            options={[...PRODUCT_CATEGORIES]}
            placeholder="Select"
          />
        </div>

        <div>
          <label htmlFor="deal_type" className="block text-xs text-slate-700 mb-1.5">
            Deal Type
          </label>
          <SearchableSelect
            id="deal_type"
            value={formData.deal_type}
            onChange={(val) => onChange("deal_type", val)}
            options={[...DEAL_TYPES]}
            placeholder="Select"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="probability" className="text-xs text-slate-700">
              Probability (%)
            </label>
            <span className="text-xs font-medium text-[#C8102E] bg-red-50 px-2 py-0.5 rounded-md">
              {formData.probability}%
            </span>
          </div>
          <div className="min-h-[40px] px-3 py-2 rounded-lg border border-slate-200 flex items-center space-x-3 bg-white">
            <input
              id="probability"
              type="range"
              min={0}
              max={100}
              step={1}
              value={formData.probability}
              onChange={(e) => onChange("probability", Number(e.target.value))}
              className="w-full accent-[#C8102E] cursor-pointer"
            />
          </div>
        </div>

        <div>
          <label htmlFor="customer_ref_no" className="block text-xs text-slate-700 mb-1.5">
            Customer Ref. No.
          </label>
          <input
            id="customer_ref_no"
            type="text"
            value={formData.customer_ref_no}
            onChange={(e) => onChange("customer_ref_no", e.target.value)}
            placeholder="Enter PO / RFQ reference"
            className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-200 text-base sm:text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#C8102E]"
          />
        </div>

        <div>
          <label htmlFor="customer_ref_date" className="block text-xs text-slate-700 mb-1.5">
            Customer Ref. Date
          </label>
          <input
            id="customer_ref_date"
            type="date"
            value={formData.customer_ref_date}
            onChange={(e) => onChange("customer_ref_date", e.target.value)}
            className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-200 text-base sm:text-xs text-slate-900 focus:outline-none focus:border-[#C8102E]"
          />
        </div>

        <div>
          <label htmlFor="gstin" className="block text-xs text-slate-700 mb-1.5">
            GSTIN
          </label>
          <input
            id="gstin"
            type="text"
            maxLength={15}
            value={formData.gstin}
            onChange={(e) => onChange("gstin", e.target.value.toUpperCase())}
            placeholder="e.g. 24AABCS1234A1Z5"
            className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-200 text-base sm:text-xs font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#C8102E]"
          />
        </div>

        <div>
          <label htmlFor="job_number" className="block text-xs text-slate-700 mb-1.5">
            Job No
          </label>
          <input
            id="job_number"
            type="text"
            value={formData.job_number}
            onChange={(e) => onChange("job_number", e.target.value)}
            placeholder="e.g. JOB-2026-089"
            className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-200 text-base sm:text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#C8102E]"
          />
        </div>

        <div>
          <label htmlFor="quotation_status" className="block text-xs text-slate-700 mb-1.5">
            Status Of Customer as per quotation Given
          </label>
          <SearchableSelect
            id="quotation_status"
            value={formData.quotation_status}
            onChange={(val) => onChange("quotation_status", val)}
            options={[...QUOTATION_STATUS_OPTIONS]}
            placeholder="Select"
          />
        </div>

        <div>
          <label htmlFor="order_status" className="block text-xs text-slate-700 mb-1.5">
            Status of Customer as per Order Received
          </label>
          <SearchableSelect
            id="order_status"
            value={formData.order_status}
            onChange={(val) => onChange("order_status", val)}
            options={[...ORDER_STATUS_OPTIONS]}
            placeholder="Select"
          />
        </div>
      </div>
    </div>
  );
}
