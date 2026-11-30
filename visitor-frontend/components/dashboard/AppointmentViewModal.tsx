"use client";

import React, { useEffect, useState } from "react";
import {
  Calendar,
  Check,
  Clock,
  FileText,
  Loader2,
  MapPin,
  Pencil,
  Phone,
  User,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { APPOINTMENT_STATUS_OPTIONS, APPOINTMENT_TIME_SLOTS } from "@/lib/constants";

export interface AppointmentRecord {
  id: string;
  sr_no: string;
  client_name: string;
  location: string;
  contact_number: string;
  reference_type: "Walk-in Client" | "Internal Reference";
  internal_reference: string;
  appointment_date: string;
  appointment_time: string;
  requirements: string;
  remark: string;
  status: string;
  added_by: string;
}

export interface EmployeeOption {
  id: string;
  name: string;
  department?: string;
}

interface AppointmentViewModalProps {
  appointment: AppointmentRecord | null;
  employees: EmployeeOption[];
  onClose: () => void;
  onUpdated: (updated: AppointmentRecord) => void;
}

type EditableFieldKey =
  | "client_name"
  | "status"
  | "added_by"
  | "location"
  | "contact_number"
  | "appointment_date"
  | "appointment_time"
  | "reference"
  | "requirements"
  | "remark";

export function formatAppointmentDateDisplay(iso: string): string {
  if (!iso) return "";
  const parts = iso.split("-");
  if (parts.length !== 3) return iso;
  return `${parts[2]}-${parts[1]}-${parts[0]}`;
}

export default function AppointmentViewModal({
  appointment,
  employees,
  onClose,
  onUpdated,
}: AppointmentViewModalProps) {
  const [editingField, setEditingField] = useState<EditableFieldKey | null>(null);
  const [draftValue, setDraftValue] = useState<string>("");
  const [draftRefType, setDraftRefType] = useState<"Walk-in Client" | "Internal Reference">("Walk-in Client");
  const [draftInternalRef, setDraftInternalRef] = useState<string>("");
  const [saving, setSaving] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");

  useEffect(() => {
    setEditingField(null);
    setErrorMsg("");
  }, [appointment?.id]);

  useEffect(() => {
    if (!appointment) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (editingField) {
          setEditingField(null);
          setErrorMsg("");
        } else {
          onClose();
        }
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [appointment, editingField, onClose]);

  if (!appointment) return null;

  const startEdit = (field: EditableFieldKey) => {
    setErrorMsg("");
    setEditingField(field);
    if (field === "reference") {
      setDraftRefType(appointment.reference_type);
      setDraftInternalRef(appointment.internal_reference || "");
      return;
    }
    const raw = appointment[field as keyof AppointmentRecord];
    setDraftValue(typeof raw === "string" ? raw : "");
  };

  const cancelEdit = () => {
    setEditingField(null);
    setDraftValue("");
    setErrorMsg("");
  };

  const saveField = async (payload: Record<string, unknown>) => {
    setSaving(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/appointments", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: appointment.id, ...payload }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || "Failed to update appointment.");
        return;
      }
      onUpdated(data.appointment);
      setEditingField(null);
    } catch {
      setErrorMsg("Network error while updating appointment.");
    } finally {
      setSaving(false);
    }
  };

  const renderInlineActions = (onSave: () => void) => (
    <div className="flex items-center space-x-1.5 mt-1.5">
      <button
        type="button"
        disabled={saving}
        onClick={onSave}
        aria-label="Save change"
        className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-60 text-white text-[11px] transition-colors"
      >
        {saving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />}
        <span>Save</span>
      </button>
      <button
        type="button"
        disabled={saving}
        onClick={cancelEdit}
        aria-label="Cancel edit"
        className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 text-[11px] transition-colors"
      >
        <X className="w-3 h-3" />
        <span>Cancel</span>
      </button>
    </div>
  );

  const renderHoverPencil = (field: EditableFieldKey, label: string) => (
    <button
      type="button"
      onClick={() => startEdit(field)}
      aria-label={`Edit ${label}`}
      className="p-1 rounded-md text-slate-400 hover:text-[#DC2626] hover:bg-red-50 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus:opacity-100 transition-opacity flex-shrink-0"
    >
      <Pencil className="w-3 h-3" />
    </button>
  );

  const referenceDisplay =
    appointment.reference_type === "Internal Reference" && appointment.internal_reference
      ? `${appointment.internal_reference} (Internal Reference)`
      : appointment.reference_type;

  const clientInitial = appointment.client_name
    ? appointment.client_name.charAt(0).toUpperCase()
    : "A";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={`Appointment ${appointment.sr_no}`}
    >
      <div className="relative bg-white rounded-2xl sm:rounded-3xl max-w-lg w-full max-h-[90dvh] overflow-y-auto p-5 sm:p-6 border border-slate-200 shadow-2xl space-y-4 font-normal">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
          <div className="flex items-center space-x-2.5">
            <h3 className="text-sm sm:text-base font-normal text-slate-900">
              Appointment Details
            </h3>
            <span className="text-[11px] font-medium text-[#DC2626] bg-red-50 px-2.5 py-0.5 rounded-lg">
              {appointment.sr_no}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close appointment details"
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {errorMsg && (
          <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
            {errorMsg}
          </div>
        )}

        {/* Primary Profile Summary (Name + Status) */}
        <div className="flex items-start space-x-3.5 p-3 rounded-xl bg-slate-50 border border-slate-200/80">
          <div className="w-10 h-10 rounded-full bg-[#DC2626] text-white flex items-center justify-center text-sm font-normal shadow-2xs flex-shrink-0">
            {clientInitial}
          </div>
          <div className="min-w-0 flex-1 space-y-1.5">
            {/* Client Name */}
            <div className="group">
              {editingField === "client_name" ? (
                <div>
                  <input
                    type="text"
                    value={draftValue}
                    onChange={(e) => setDraftValue(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#DC2626]"
                  />
                  {renderInlineActions(() => saveField({ client_name: draftValue }))}
                </div>
              ) : (
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <User className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                    <span className="text-sm font-normal text-slate-900 truncate">
                      {appointment.client_name}
                    </span>
                  </div>
                  {renderHoverPencil("client_name", "Client Name")}
                </div>
              )}
            </div>

            {/* Status */}
            <div className="group">
              {editingField === "status" ? (
                <div>
                  <select
                    value={draftValue}
                    onChange={(e) => setDraftValue(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#DC2626]"
                  >
                    {APPOINTMENT_STATUS_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  {renderInlineActions(() => saveField({ status: draftValue }))}
                </div>
              ) : (
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                    {appointment.status || "Scheduled"}
                  </span>
                  {renderHoverPencil("status", "Status")}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Detailed Fields Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          {/* Location */}
          <div className="group p-2.5 rounded-xl border border-slate-100 bg-white space-y-1 hover:border-slate-200 transition-colors">
            <div className="flex items-center justify-between text-slate-400 text-[11px]">
              <div className="flex items-center space-x-1.5">
                <MapPin className="w-3 h-3" />
                <span>Location</span>
              </div>
              {editingField !== "location" && renderHoverPencil("location", "Location")}
            </div>
            {editingField === "location" ? (
              <div>
                <input
                  type="text"
                  value={draftValue}
                  onChange={(e) => setDraftValue(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#DC2626]"
                />
                {renderInlineActions(() => saveField({ location: draftValue }))}
              </div>
            ) : (
              <div className="text-slate-800 font-normal">{appointment.location}</div>
            )}
          </div>

          {/* Contact Number */}
          <div className="group p-2.5 rounded-xl border border-slate-100 bg-white space-y-1 hover:border-slate-200 transition-colors">
            <div className="flex items-center justify-between text-slate-400 text-[11px]">
              <div className="flex items-center space-x-1.5">
                <Phone className="w-3 h-3" />
                <span>Contact Number</span>
              </div>
              {editingField !== "contact_number" && renderHoverPencil("contact_number", "Contact Number")}
            </div>
            {editingField === "contact_number" ? (
              <div>
                <input
                  type="tel"
                  maxLength={10}
                  value={draftValue}
                  onChange={(e) => setDraftValue(e.target.value.replace(/\D/g, "").slice(0, 10))}
                  className="w-full px-2.5 py-1.5 text-xs font-mono bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#DC2626]"
                />
                {renderInlineActions(() => saveField({ contact_number: draftValue }))}
              </div>
            ) : (
              <div className="text-slate-800 font-normal font-mono">+91 {appointment.contact_number}</div>
            )}
          </div>

          {/* Appointment Date */}
          <div className="group p-2.5 rounded-xl border border-slate-100 bg-white space-y-1 hover:border-slate-200 transition-colors">
            <div className="flex items-center justify-between text-slate-400 text-[11px]">
              <div className="flex items-center space-x-1.5">
                <Calendar className="w-3 h-3" />
                <span>Appointment Date</span>
              </div>
              {editingField !== "appointment_date" && renderHoverPencil("appointment_date", "Appointment Date")}
            </div>
            {editingField === "appointment_date" ? (
              <div>
                <input
                  type="date"
                  value={draftValue}
                  onChange={(e) => setDraftValue(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#DC2626]"
                />
                {renderInlineActions(() => saveField({ appointment_date: draftValue }))}
              </div>
            ) : (
              <div className="text-slate-800 font-normal">
                {formatAppointmentDateDisplay(appointment.appointment_date)}
              </div>
            )}
          </div>

          {/* Appointment Time */}
          <div className="group p-2.5 rounded-xl border border-slate-100 bg-white space-y-1 hover:border-slate-200 transition-colors">
            <div className="flex items-center justify-between text-slate-400 text-[11px]">
              <div className="flex items-center space-x-1.5">
                <Clock className="w-3 h-3" />
                <span>Appointment Time</span>
              </div>
              {editingField !== "appointment_time" && renderHoverPencil("appointment_time", "Appointment Time")}
            </div>
            {editingField === "appointment_time" ? (
              <div>
                <select
                  value={draftValue}
                  onChange={(e) => setDraftValue(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#DC2626]"
                >
                  {APPOINTMENT_TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
                {renderInlineActions(() => saveField({ appointment_time: draftValue }))}
              </div>
            ) : (
              <div className="text-slate-800 font-normal">{appointment.appointment_time}</div>
            )}
          </div>

          {/* Reference */}
          <div className="group p-2.5 rounded-xl border border-slate-100 bg-white space-y-1 hover:border-slate-200 transition-colors">
            <div className="flex items-center justify-between text-slate-400 text-[11px]">
              <div className="flex items-center space-x-1.5">
                <Users className="w-3 h-3" />
                <span>Reference</span>
              </div>
              {editingField !== "reference" && renderHoverPencil("reference", "Reference")}
            </div>
            {editingField === "reference" ? (
              <div className="space-y-1.5">
                <select
                  value={draftRefType}
                  onChange={(e) =>
                    setDraftRefType(
                      e.target.value === "Internal Reference" ? "Internal Reference" : "Walk-in Client"
                    )
                  }
                  className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#DC2626]"
                >
                  <option value="Walk-in Client">Walk-in Client</option>
                  <option value="Internal Reference">Internal Reference</option>
                </select>
                {draftRefType === "Internal Reference" && (
                  <select
                    value={draftInternalRef}
                    onChange={(e) => setDraftInternalRef(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#DC2626]"
                  >
                    <option value="">Select employee...</option>
                    {employees.map((emp) => (
                      <option key={emp.id} value={emp.name}>
                        {emp.name}
                      </option>
                    ))}
                  </select>
                )}
                {renderInlineActions(() =>
                  saveField({
                    reference_type: draftRefType,
                    internal_reference: draftRefType === "Internal Reference" ? draftInternalRef : "",
                  })
                )}
              </div>
            ) : (
              <div className="text-slate-800 font-normal">{referenceDisplay}</div>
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
              <div>
                <input
                  type="text"
                  value={draftValue}
                  onChange={(e) => setDraftValue(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#DC2626]"
                />
                {renderInlineActions(() => saveField({ added_by: draftValue }))}
              </div>
            ) : (
              <div className="text-slate-800 font-normal">{appointment.added_by || "Admin"}</div>
            )}
          </div>

          {/* Requirements */}
          <div className="group p-2.5 rounded-xl border border-slate-100 bg-white space-y-1 hover:border-slate-200 transition-colors sm:col-span-2">
            <div className="flex items-center justify-between text-slate-400 text-[11px]">
              <div className="flex items-center space-x-1.5">
                <FileText className="w-3 h-3" />
                <span>Requirements</span>
              </div>
              {editingField !== "requirements" && renderHoverPencil("requirements", "Requirements")}
            </div>
            {editingField === "requirements" ? (
              <div>
                <textarea
                  rows={3}
                  value={draftValue}
                  onChange={(e) => setDraftValue(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#DC2626]"
                />
                {renderInlineActions(() => saveField({ requirements: draftValue }))}
              </div>
            ) : (
              <div className="text-slate-700 font-normal leading-relaxed whitespace-pre-wrap">
                {appointment.requirements || "Not specified"}
              </div>
            )}
          </div>

          {/* Remark */}
          <div className="group p-2.5 rounded-xl border border-slate-100 bg-white space-y-1 hover:border-slate-200 transition-colors sm:col-span-2">
            <div className="flex items-center justify-between text-slate-400 text-[11px]">
              <div className="flex items-center space-x-1.5">
                <User className="w-3 h-3" />
                <span>Remark</span>
              </div>
              {editingField !== "remark" && renderHoverPencil("remark", "Remark")}
            </div>
            {editingField === "remark" ? (
              <div>
                <textarea
                  rows={2}
                  value={draftValue}
                  onChange={(e) => setDraftValue(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#DC2626]"
                />
                {renderInlineActions(() => saveField({ remark: draftValue }))}
              </div>
            ) : (
              <div className="text-slate-700 font-normal leading-relaxed whitespace-pre-wrap">
                {appointment.remark || "Not specified"}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
