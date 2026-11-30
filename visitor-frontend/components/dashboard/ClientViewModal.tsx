"use client";

import React, { useState } from "react";
import {
  Calendar,
  Check,
  Loader2,
  Mail,
  Pencil,
  Phone,
  Star,
  Tag,
  User,
  UserCheck,
  X,
} from "lucide-react";
import type { ClientRecord } from "./ClientsDirectoryTable";

interface ClientViewModalProps {
  client: ClientRecord;
  isGuestsView: boolean;
  formatDateDisplay: (dateStr?: string) => string;
  onClose: () => void;
  onUpdated: (updated: ClientRecord) => void;
  showToast: (msg: string) => void;
}

type EditableFieldKey =
  | "client_name"
  | "relationship"
  | "mobile"
  | "email"
  | "added_by"
  | "date_added"
  | "ratings"
  | "interests"
  | "comments";

const formatDateForInput = (dateStr?: string) => {
  if (!dateStr) return "";
  return dateStr.split("T")[0];
};

function StarRatingPicker({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (val: number) => void;
}) {
  return (
    <div className="p-2 rounded-lg bg-slate-50 border border-slate-200/80 space-y-1">
      <div className="flex items-center justify-between">
        <span className="text-[10px] text-slate-500">{label}</span>
        <span className="text-[11px] font-medium text-amber-600">★ {value}/5</span>
      </div>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => {
          const active = star <= value;
          return (
            <button
              key={star}
              type="button"
              onClick={() => onChange(star)}
              aria-label={`Set ${label} to ${star} out of 5`}
              className="min-w-[32px] min-h-[32px] flex items-center justify-center rounded-md hover:bg-amber-50 transition-colors"
            >
              <Star
                className={`w-4 h-4 transition-colors ${
                  active ? "text-amber-400 fill-amber-400" : "text-slate-300"
                }`}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function ClientViewModal({
  client,
  isGuestsView,
  formatDateDisplay,
  onClose,
  onUpdated,
  showToast,
}: ClientViewModalProps) {
  const [editingField, setEditingField] = useState<EditableFieldKey | null>(null);
  const [draftValue, setDraftValue] = useState<string>("");
  const [draftVisitRating, setDraftVisitRating] = useState<number>(5);
  const [draftStaffRating, setDraftStaffRating] = useState<number>(5);
  const [saving, setSaving] = useState(false);

  const startEdit = (field: EditableFieldKey) => {
    setEditingField(field);
    if (field === "ratings") {
      setDraftVisitRating(client.visit_rating || 5);
      setDraftStaffRating(client.staff_rating || 5);
      return;
    }
    if (field === "date_added") {
      setDraftValue(formatDateForInput(client.date_added || client.event_date));
      return;
    }
    const raw = client[field as keyof ClientRecord];
    setDraftValue(typeof raw === "string" ? raw : "");
  };

  const cancelEdit = () => {
    setEditingField(null);
    setDraftValue("");
  };

  const saveField = async (payload: Record<string, unknown>, label: string) => {
    setSaving(true);
    try {
      const res = await fetch("/api/clients", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: client.id, ...payload }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || `Failed to update ${label}`);
      }
      onUpdated(data.client);
      setEditingField(null);
      showToast(`${label} updated successfully`);
    } catch (err: any) {
      alert("Error updating: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const renderHoverPencil = (field: EditableFieldKey, label: string) => (
    <button
      type="button"
      onClick={() => startEdit(field)}
      title={`Edit ${label}`}
      aria-label={`Edit ${label}`}
      className="p-1 rounded-md text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-all opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 flex-shrink-0"
    >
      <Pencil className="w-3 h-3" />
    </button>
  );

  const renderInlineActions = (onSave: () => void) => (
    <div className="flex items-center justify-end gap-1.5 pt-1">
      <button
        type="button"
        onClick={cancelEdit}
        disabled={saving}
        className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-[11px] text-slate-600 hover:bg-slate-100"
      >
        <X className="w-3 h-3" />
        <span>Cancel</span>
      </button>
      <button
        type="button"
        onClick={onSave}
        disabled={saving}
        className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-[#DC2626] text-white text-[11px] hover:bg-[#B91C1C] disabled:opacity-50"
      >
        {saving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />}
        <span>Save</span>
      </button>
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90dvh] flex flex-col border border-slate-200 shadow-xl overflow-hidden font-normal text-slate-900 animate-in zoom-in-95">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/60 flex-shrink-0">
          <div>
            <h3 className="text-sm font-normal text-slate-900">Record Details</h3>
            <p className="text-[11px] text-slate-400">Hover any field to edit inline</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-5 space-y-3.5 text-xs font-normal overflow-y-auto flex-1">
          {/* Primary Profile Summary (Name + Relationship) */}
          <div className="flex items-start space-x-3.5 p-3 rounded-xl bg-slate-50 border border-slate-200/80">
            <div className="w-10 h-10 rounded-full bg-[#DC2626] text-white flex items-center justify-center text-sm font-normal shadow-2xs flex-shrink-0">
              {client.client_name ? client.client_name.charAt(0).toUpperCase() : "C"}
            </div>
            <div className="min-w-0 flex-1 space-y-1.5">
              {/* Name */}
              <div className="group">
                {editingField === "client_name" ? (
                  <div className="space-y-1.5">
                    <input
                      type="text"
                      value={draftValue}
                      onChange={(e) => setDraftValue(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#DC2626]"
                    />
                    {renderInlineActions(() =>
                      saveField({ client_name: draftValue }, isGuestsView ? "Guest Name" : "Client Name")
                    )}
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <User className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                      <span className="text-sm font-normal text-slate-900 truncate">
                        {client.client_name}
                      </span>
                    </div>
                    {renderHoverPencil("client_name", isGuestsView ? "Guest Name" : "Client Name")}
                  </div>
                )}
              </div>

              {/* Relationship */}
              <div className="group">
                {editingField === "relationship" ? (
                  <div className="space-y-1.5">
                    <input
                      type="text"
                      value={draftValue}
                      onChange={(e) => setDraftValue(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#DC2626]"
                    />
                    {renderInlineActions(() =>
                      saveField({ relationship: draftValue }, "Relationship")
                    )}
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500 text-[11px] truncate">{client.relationship}</span>
                    {renderHoverPencil("relationship", "Relationship")}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Detailed Fields Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {/* Mobile Contact */}
            <div className="group p-2.5 rounded-xl border border-slate-100 bg-white space-y-1 hover:border-slate-200 transition-colors">
              <div className="flex items-center justify-between text-slate-400 text-[11px]">
                <div className="flex items-center space-x-1.5">
                  <Phone className="w-3 h-3" />
                  <span>Mobile Contact</span>
                </div>
                {editingField !== "mobile" && renderHoverPencil("mobile", "Mobile Contact")}
              </div>
              {editingField === "mobile" ? (
                <div className="space-y-1.5">
                  <input
                    type="text"
                    value={draftValue}
                    onChange={(e) => setDraftValue(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs font-mono bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#DC2626]"
                  />
                  {renderInlineActions(() => saveField({ mobile: draftValue }, "Mobile Contact"))}
                </div>
              ) : (
                <div className="text-slate-800 font-normal font-mono">{client.mobile}</div>
              )}
            </div>

            {/* Email Address */}
            <div className="group p-2.5 rounded-xl border border-slate-100 bg-white space-y-1 hover:border-slate-200 transition-colors">
              <div className="flex items-center justify-between text-slate-400 text-[11px]">
                <div className="flex items-center space-x-1.5">
                  <Mail className="w-3 h-3" />
                  <span>Email Address</span>
                </div>
                {editingField !== "email" && renderHoverPencil("email", "Email Address")}
              </div>
              {editingField === "email" ? (
                <div className="space-y-1.5">
                  <input
                    type="email"
                    value={draftValue}
                    onChange={(e) => setDraftValue(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#DC2626]"
                  />
                  {renderInlineActions(() => saveField({ email: draftValue }, "Email Address"))}
                </div>
              ) : (
                <div className="text-slate-800 font-normal truncate">
                  {client.email || "Not specified"}
                </div>
              )}
            </div>

            {/* Added By */}
            <div className="group p-2.5 rounded-xl border border-slate-100 bg-white space-y-1 hover:border-slate-200 transition-colors">
              <div className="flex items-center justify-between text-slate-400 text-[11px]">
                <div className="flex items-center space-x-1.5">
                  <UserCheck className="w-3 h-3" />
                  <span>Added By</span>
                </div>
                {editingField !== "added_by" && renderHoverPencil("added_by", "Added By")}
              </div>
              {editingField === "added_by" ? (
                <div className="space-y-1.5">
                  <input
                    type="text"
                    value={draftValue}
                    onChange={(e) => setDraftValue(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#DC2626]"
                  />
                  {renderInlineActions(() => saveField({ added_by: draftValue }, "Added By"))}
                </div>
              ) : (
                <div className="text-slate-800 font-normal">{client.added_by || "Admin"}</div>
              )}
            </div>

            {/* Visit Date */}
            <div className="group p-2.5 rounded-xl border border-slate-100 bg-white space-y-1 hover:border-slate-200 transition-colors">
              <div className="flex items-center justify-between text-slate-400 text-[11px]">
                <div className="flex items-center space-x-1.5">
                  <Calendar className="w-3 h-3" />
                  <span>Visit Date</span>
                </div>
                {editingField !== "date_added" && renderHoverPencil("date_added", "Visit Date")}
              </div>
              {editingField === "date_added" ? (
                <div className="space-y-1.5">
                  <input
                    type="date"
                    value={draftValue}
                    onChange={(e) => setDraftValue(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#DC2626]"
                  />
                  {renderInlineActions(() => saveField({ date_added: draftValue }, "Visit Date"))}
                </div>
              ) : (
                <div className="text-slate-800 font-normal font-mono">
                  {formatDateDisplay(client.date_added || client.event_date)}
                </div>
              )}
            </div>

            {/* Combined Experience Rating & Staff Rating */}
            <div className="group p-2.5 rounded-xl border border-slate-100 bg-white space-y-1.5 sm:col-span-2 hover:border-slate-200 transition-colors">
              <div className="flex items-center justify-between text-slate-400 text-[11px]">
                <div className="flex items-center space-x-1.5">
                  <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                  <span>Ratings</span>
                </div>
                {editingField !== "ratings" && renderHoverPencil("ratings", "Ratings")}
              </div>
              {editingField === "ratings" ? (
                <div className="space-y-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <StarRatingPicker
                      label="Experience Rating"
                      value={draftVisitRating}
                      onChange={setDraftVisitRating}
                    />
                    <StarRatingPicker
                      label="Staff Rating"
                      value={draftStaffRating}
                      onChange={setDraftStaffRating}
                    />
                  </div>
                  {renderInlineActions(() =>
                    saveField(
                      { visit_rating: draftVisitRating, staff_rating: draftStaffRating },
                      "Ratings"
                    )
                  )}
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-800">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50/80 border border-amber-200/70">
                    <span className="text-slate-500">Experience Rating</span>
                    <span className="text-amber-600 font-medium">★ {client.visit_rating || 5}/5</span>
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50/80 border border-amber-200/70">
                    <span className="text-slate-500">Staff</span>
                    <span className="text-amber-600 font-medium">★ {client.staff_rating || 5}/5</span>
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Interest Areas */}
          <div className="group p-2.5 rounded-xl border border-slate-100 bg-white space-y-1 hover:border-slate-200 transition-colors">
            <div className="flex items-center justify-between text-slate-400 text-[11px]">
              <div className="flex items-center space-x-1.5">
                <Tag className="w-3 h-3" />
                <span>Interest Areas</span>
              </div>
              {editingField !== "interests" && renderHoverPencil("interests", "Interest Areas")}
            </div>
            {editingField === "interests" ? (
              <div className="space-y-1.5">
                <input
                  type="text"
                  value={draftValue}
                  onChange={(e) => setDraftValue(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#DC2626]"
                />
                {renderInlineActions(() => saveField({ interests: draftValue }, "Interest Areas"))}
              </div>
            ) : (
              <div className="text-slate-800 font-normal">
                {client.interests || "General Switchgears Inspection"}
              </div>
            )}
          </div>

          {/* Feedback / Comments */}
          <div className="group p-2.5 rounded-xl border border-slate-100 bg-slate-50/60 space-y-1 hover:border-slate-200 transition-colors">
            <div className="flex items-center justify-between text-slate-400 text-[11px]">
              <span>Feedback / Comments</span>
              {editingField !== "comments" && renderHoverPencil("comments", "Feedback / Comments")}
            </div>
            {editingField === "comments" ? (
              <div className="space-y-1.5">
                <textarea
                  rows={2}
                  value={draftValue}
                  onChange={(e) => setDraftValue(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#DC2626]"
                />
                {renderInlineActions(() =>
                  saveField({ comments: draftValue }, "Feedback / Comments")
                )}
              </div>
            ) : (
              <div className="text-slate-700 italic font-normal">
                {client.comments || "No comments"}
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-end flex-shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto min-h-[38px] px-4 py-2 rounded-xl text-xs font-normal text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 transition-colors"
          >
            Close Window
          </button>
        </div>
      </div>
    </div>
  );
}
