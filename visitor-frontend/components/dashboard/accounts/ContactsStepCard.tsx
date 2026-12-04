"use client";

import React, { useState } from "react";
import { Mail, Pencil, Phone, Plus, Trash2, Users } from "lucide-react";
import SearchableSelect from "@/components/shared/SearchableSelect";
import { CONTACT_TYPES, EMPLOYEE_DEPARTMENTS } from "@/lib/constants";
import type { AccountContactItem } from "./types";

interface ContactsStepCardProps {
  contacts: AccountContactItem[];
  onChangeContacts: (contacts: AccountContactItem[]) => void;
}

const EMPTY_CONTACT: Omit<AccountContactItem, "id"> = {
  contact_name: "",
  designation: "",
  mobile_number: "",
  email: "",
  department: "",
  contact_type: "",
};

export default function ContactsStepCard({
  contacts,
  onChangeContacts,
}: ContactsStepCardProps) {
  const [draft, setDraft] = useState<Omit<AccountContactItem, "id">>(EMPTY_CONTACT);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [contactError, setContactError] = useState<string>("");

  const handleSaveContact = () => {
    setContactError("");
    if (!draft.contact_name.trim()) {
      setContactError("Contact Person Name is required.");
      return;
    }
    if (draft.mobile_number && draft.mobile_number.replace(/\D/g, "").length !== 10) {
      setContactError("Mobile Number must be 10 digits.");
      return;
    }

    if (editingId) {
      onChangeContacts(
        contacts.map((c) => (c.id === editingId ? { ...draft, id: editingId } : c))
      );
      setEditingId(null);
    } else {
      const newContact: AccountContactItem = {
        ...draft,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      };
      onChangeContacts([...contacts, newContact]);
    }
    setDraft(EMPTY_CONTACT);
  };

  const handleEdit = (item: AccountContactItem) => {
    setContactError("");
    setEditingId(item.id);
    setDraft({
      contact_name: item.contact_name,
      designation: item.designation,
      mobile_number: item.mobile_number,
      email: item.email,
      department: item.department,
      contact_type: item.contact_type,
    });
  };

  const handleRemove = (id: string) => {
    onChangeContacts(contacts.filter((c) => c.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setDraft(EMPTY_CONTACT);
    }
  };

  return (
    <div className="space-y-5">
      {/* Add / Edit Contact Card */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-4 sm:p-6 space-y-5">
        <div className="flex items-start justify-between gap-3 pb-3.5 border-b border-slate-100">
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 rounded-lg bg-red-50 text-[#C8102E] flex items-center justify-center flex-shrink-0">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-medium text-slate-900">
                {editingId ? "Edit Contact" : "Add Contact Person"}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Add one or more key client stakeholders, engineers, or procurement contacts
              </p>
            </div>
          </div>
          <span className="text-[11px] text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full flex-shrink-0">
            {contacts.length} {contacts.length === 1 ? "Contact" : "Contacts"}
          </span>
        </div>

        {contactError && (
          <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-[#C8102E]">
            {contactError}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          <div>
            <label htmlFor="contact_name" className="block text-xs text-slate-700 mb-1.5">
              Contact Person Name <span className="text-[#C8102E]">*</span>
            </label>
            <input
              id="contact_name"
              type="text"
              value={draft.contact_name}
              onChange={(e) => setDraft({ ...draft, contact_name: e.target.value })}
              placeholder="Enter full name"
              className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-200 text-base sm:text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#C8102E]"
            />
          </div>

          <div>
            <label htmlFor="contact_designation" className="block text-xs text-slate-700 mb-1.5">
              Designation
            </label>
            <input
              id="contact_designation"
              type="text"
              value={draft.designation}
              onChange={(e) => setDraft({ ...draft, designation: e.target.value })}
              placeholder="e.g. Chief Electrical Engineer"
              className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-200 text-base sm:text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#C8102E]"
            />
          </div>

          <div>
            <label htmlFor="contact_mobile" className="block text-xs text-slate-700 mb-1.5">
              Mobile Number
            </label>
            <input
              id="contact_mobile"
              type="tel"
              maxLength={10}
              value={draft.mobile_number}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  mobile_number: e.target.value.replace(/\D/g, "").slice(0, 10),
                })
              }
              placeholder="10-digit mobile number"
              className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-200 text-base sm:text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#C8102E]"
            />
          </div>

          <div>
            <label htmlFor="contact_email" className="block text-xs text-slate-700 mb-1.5">
              Email Address
            </label>
            <input
              id="contact_email"
              type="email"
              value={draft.email}
              onChange={(e) => setDraft({ ...draft, email: e.target.value })}
              placeholder="name@company.com"
              className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-200 text-base sm:text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#C8102E]"
            />
          </div>

          <div>
            <label htmlFor="contact_department" className="block text-xs text-slate-700 mb-1.5">
              Department
            </label>
            <SearchableSelect
              id="contact_department"
              value={draft.department}
              onChange={(val) => setDraft({ ...draft, department: val })}
              options={[...EMPLOYEE_DEPARTMENTS]}
              placeholder="Select department..."
            />
          </div>

          <div>
            <label htmlFor="contact_type" className="block text-xs text-slate-700 mb-1.5">
              Contact Type
            </label>
            <SearchableSelect
              id="contact_type"
              value={draft.contact_type}
              onChange={(val) => setDraft({ ...draft, contact_type: val })}
              options={[...CONTACT_TYPES]}
              placeholder="Select contact type..."
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setDraft(EMPTY_CONTACT);
                setContactError("");
              }}
              className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-xs text-slate-600 hover:bg-slate-50 transition-colors"
            >
              Cancel Edit
            </button>
          )}
          <button
            type="button"
            onClick={handleSaveContact}
            className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{editingId ? "Update Contact" : "Add Contact"}</span>
          </button>
        </div>
      </div>

      {/* Contacts List */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-4 sm:p-6 space-y-3">
        <h3 className="text-xs font-medium text-slate-700 uppercase tracking-wider">
          Added Contacts ({contacts.length})
        </h3>

        {contacts.length === 0 ? (
          <div className="p-6 rounded-lg border border-dashed border-slate-200 text-center text-xs text-slate-400">
            No contacts added yet. Use the form above to add one or more contacts.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {contacts.map((c) => (
              <div
                key={c.id}
                className="p-3.5 rounded-xl border border-slate-200/80 bg-[#F7F8FA] flex items-start justify-between gap-3"
              >
                <div className="min-w-0 space-y-1 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-slate-900 truncate">{c.contact_name}</span>
                    {c.contact_type && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600">
                        {c.contact_type}
                      </span>
                    )}
                  </div>
                  {(c.designation || c.department) && (
                    <div className="text-slate-500 truncate">
                      {[c.designation, c.department].filter(Boolean).join(" • ")}
                    </div>
                  )}
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-600 pt-0.5">
                    {c.mobile_number && (
                      <span className="inline-flex items-center space-x-1">
                        <Phone className="w-3 h-3 text-slate-400" />
                        <span>{c.mobile_number}</span>
                      </span>
                    )}
                    {c.email && (
                      <span className="inline-flex items-center space-x-1 truncate">
                        <Mail className="w-3 h-3 text-slate-400" />
                        <span className="truncate">{c.email}</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-1 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => handleEdit(c)}
                    aria-label={`Edit ${c.contact_name}`}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-white transition-colors"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemove(c.id)}
                    aria-label={`Remove ${c.contact_name}`}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-[#C8102E] hover:bg-white transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
