"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import {
  Calendar,
  Clock,
  MapPin,
  Phone,
  Plus,
  Search,
  Trash2,
  User,
  Users,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  FileText,
  Eye,
} from "lucide-react";
import AppointmentViewModal, {
  formatAppointmentDateDisplay,
  type AppointmentRecord,
  type EmployeeOption,
} from "./AppointmentViewModal";
import { APPOINTMENT_TIME_SLOTS } from "@/lib/constants";

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

interface AppointmentsSectionProps {
  initialView?: "form" | "records";
}

export default function AppointmentsSection({ initialView = "form" }: AppointmentsSectionProps) {
  const isRecordsView = initialView === "records";
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [nextSrNo, setNextSrNo] = useState<string>("APT-1001");
  const [employees, setEmployees] = useState<EmployeeOption[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedAppointment, setSelectedAppointment] = useState<AppointmentRecord | null>(null);
  const [addedBy, setAddedBy] = useState<string>("Admin");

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

  // Form state
  const [clientName, setClientName] = useState<string>("");
  const [location, setLocation] = useState<string>("");
  const [contactNumber, setContactNumber] = useState<string>("");
  const [referenceType, setReferenceType] = useState<"Walk-in Client" | "Internal Reference">("Walk-in Client");
  const [internalReference, setInternalReference] = useState<string>("");
  const [refSearch, setRefSearch] = useState<string>("");
  const [refDropdownOpen, setRefDropdownOpen] = useState<boolean>(false);
  const [appointmentDate, setAppointmentDate] = useState<string>(getTodayIso);
  const [appointmentTime, setAppointmentTime] = useState<string>("11:00 AM");
  const [requirements, setRequirements] = useState<string>("");
  const [remark, setRemark] = useState<string>("");

  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [successMsg, setSuccessMsg] = useState<string>("");

  const refBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (refBoxRef.current && !refBoxRef.current.contains(e.target as Node)) {
        setRefDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    async function loadInitialData() {
      setLoading(true);
      try {
        const [aptRes, empRes] = await Promise.all([
          fetch("/api/appointments"),
          fetch("/api/employees"),
        ]);

        if (aptRes.ok) {
          const aptData = await aptRes.json();
          if (Array.isArray(aptData.appointments)) {
            setAppointments(aptData.appointments);
          }
          if (aptData.nextSrNo) {
            setNextSrNo(aptData.nextSrNo);
          }
        }

        if (empRes.ok) {
          const empData = await empRes.json();
          if (Array.isArray(empData.employees)) {
            setEmployees(empData.employees);
          }
        }
      } catch (err) {
        console.error("Failed to load appointments data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadInitialData();
  }, []);

  const filteredEmployees = useMemo(() => {
    const q = refSearch.trim().toLowerCase();
    if (!q) return employees;
    return employees.filter(
      (emp) =>
        emp.name.toLowerCase().includes(q) ||
        (emp.department || "").toLowerCase().includes(q)
    );
  }, [employees, refSearch]);

  const filteredAppointments = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return appointments;
    return appointments.filter(
      (a) =>
        a.sr_no.toLowerCase().includes(q) ||
        a.client_name.toLowerCase().includes(q) ||
        a.location.toLowerCase().includes(q) ||
        a.contact_number.includes(q) ||
        (a.internal_reference || "").toLowerCase().includes(q)
    );
  }, [appointments, searchTerm]);

  const resetForm = () => {
    setClientName("");
    setLocation("");
    setContactNumber("");
    setReferenceType("Walk-in Client");
    setInternalReference("");
    setRefSearch("");
    setAppointmentDate(getTodayIso());
    setAppointmentTime("11:00 AM");
    setRequirements("");
    setRemark("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    const digitsOnly = contactNumber.replace(/\D/g, "");
    if (!clientName.trim() || !location.trim() || digitsOnly.length !== 10) {
      setErrorMsg("Please enter Client Name, Location, and a valid 10-digit Contact Number.");
      return;
    }

    if (referenceType === "Internal Reference" && !internalReference.trim()) {
      setErrorMsg("Please select an internal reference employee.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client_name: clientName.trim(),
          location: location.trim(),
          contact_number: digitsOnly,
          reference_type: referenceType,
          internal_reference: referenceType === "Internal Reference" ? internalReference.trim() : "",
          appointment_date: appointmentDate,
          appointment_time: appointmentTime,
          requirements: requirements.trim(),
          remark: remark.trim(),
          added_by: addedBy,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || "Failed to save appointment.");
        return;
      }

      setAppointments((prev) => [data.appointment, ...prev]);
      if (data.nextSrNo) setNextSrNo(data.nextSrNo);
      setSuccessMsg(`Appointment ${data.appointment.sr_no} scheduled successfully.`);
      resetForm();
    } catch (err) {
      console.error("Error submitting appointment:", err);
      setErrorMsg("Network error while saving appointment.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/appointments?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setAppointments((prev) => prev.filter((item) => item.id !== id));
        if (data.nextSrNo) setNextSrNo(data.nextSrNo);
      }
    } catch (err) {
      console.error("Failed to delete appointment:", err);
    }
  };

  return (
    <div className="space-y-6 font-normal">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-2xs">
        <div>
          <h1 className="text-base sm:text-lg font-medium text-slate-900">
            {isRecordsView ? "Appointment Record" : "New Appointment"}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {isRecordsView
              ? `View and manage scheduled client appointments (${appointments.length} total)`
              : "Fill in client, schedule, and requirement details below"}
          </p>
        </div>

        {isRecordsView ? (
          <Link
            href="/admin/dashboard?tab=appointments"
            className="inline-flex items-center justify-center space-x-2 min-h-[40px] px-4 py-2 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-normal transition-colors shadow-2xs self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Appointment</span>
          </Link>
        ) : (
          <Link
            href="/admin/dashboard?tab=appointments&view=records"
            className="inline-flex items-center justify-center space-x-2 min-h-[40px] px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-normal transition-colors self-start sm:self-auto"
          >
            <FileText className="w-3.5 h-3.5 text-slate-500" />
            <span>Appointment Record ({appointments.length})</span>
          </Link>
        )}
      </div>

      {/* New Appointment Form (Only on ?tab=appointments) */}
      {!isRecordsView ? (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-4 sm:p-6 space-y-6"
        >
          {errorMsg && (
            <div className="flex items-center space-x-2 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="flex items-center space-x-2 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-700">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Section 1: Client Information */}
          <div className="space-y-4">
            <div className="border-b border-slate-100 pb-2.5">
              <h2 className="text-sm font-medium text-slate-900">Client Information</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Basic client contact, identification and location
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-600 mb-1.5">
                  Sr. No. (Auto-generated)
                </label>
                <input
                  type="text"
                  value={nextSrNo}
                  readOnly
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 font-medium focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-600 mb-1.5">
                  Client Name <span className="text-[#DC2626]">*</span>
                </label>
                <div className="relative">
                  <User className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Enter client or company name"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#DC2626]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-600 mb-1.5">
                  Location <span className="text-[#DC2626]">*</span>
                </label>
                <div className="relative">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Enter city / site location (e.g. Surat, Mumbai)"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#DC2626]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-600 mb-1.5">
                  Contact Number <span className="text-[#DC2626]">*</span>
                </label>
                <div className="flex items-center rounded-xl border border-slate-200 bg-white focus-within:border-[#DC2626] overflow-hidden">
                  <span className="px-3 py-2.5 bg-slate-50 border-r border-slate-200 text-xs text-slate-600 select-none">
                    +91
                  </span>
                  <div className="relative flex-1">
                    <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="tel"
                      required
                      maxLength={10}
                      value={contactNumber}
                      onChange={(e) => setContactNumber(e.target.value.replace(/\D/g, "").slice(0, 10))}
                      placeholder="Enter 10-digit number"
                      className="w-full pl-8 pr-3.5 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Reference & Schedule Details */}
          <div className="space-y-4">
            <div className="border-b border-slate-100 pb-2.5">
              <h2 className="text-sm font-medium text-slate-900">Reference & Schedule Details</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Referral source and scheduled meeting date & time
              </p>
            </div>

            <div className="space-y-3">
              <label className="block text-xs text-slate-600">Reference</label>
              <div className="flex flex-wrap gap-2.5">
                {(["Walk-in Client", "Internal Reference"] as const).map((option) => {
                  const active = referenceType === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setReferenceType(option)}
                      className={`inline-flex items-center space-x-2 px-4 py-2 rounded-xl border text-xs transition-colors ${
                        active
                          ? "bg-red-50 border-[#DC2626] text-[#DC2626] font-medium"
                          : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <Users className="w-3.5 h-3.5" />
                      <span>{option}</span>
                    </button>
                  );
                })}
              </div>

              {referenceType === "Internal Reference" && (
                <div className="relative max-w-md" ref={refBoxRef}>
                  <button
                    type="button"
                    onClick={() => setRefDropdownOpen((v) => !v)}
                    className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs text-left focus:outline-none focus:border-[#DC2626]"
                  >
                    <span className={internalReference ? "text-slate-900" : "text-slate-400"}>
                      {internalReference || "Select or search internal reference..."}
                    </span>
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  </button>

                  {refDropdownOpen && (
                    <div className="absolute left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-xl shadow-lg z-30 overflow-hidden">
                      <div className="p-2 border-b border-slate-100">
                        <div className="relative">
                          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            value={refSearch}
                            onChange={(e) => setRefSearch(e.target.value)}
                            placeholder="Search employee name or department..."
                            className="w-full pl-8 pr-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs focus:outline-none focus:border-[#DC2626]"
                          />
                        </div>
                      </div>
                      <div className="max-h-44 overflow-y-auto py-1">
                        {filteredEmployees.length === 0 ? (
                          <div className="px-3 py-2 text-xs text-slate-400">
                            No employees found
                          </div>
                        ) : (
                          filteredEmployees.map((emp) => (
                            <button
                              key={emp.id}
                              type="button"
                              onClick={() => {
                                setInternalReference(emp.name);
                                setRefDropdownOpen(false);
                              }}
                              className="w-full text-left px-3 py-2 text-xs hover:bg-slate-50 flex items-center justify-between"
                            >
                              <span className="text-slate-800">{emp.name}</span>
                              {emp.department && (
                                <span className="text-[11px] text-slate-400">{emp.department}</span>
                              )}
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div>
                <label className="block text-xs text-slate-600 mb-1.5">
                  Appointment Date <span className="text-[#DC2626]">*</span>
                </label>
                <div className="relative">
                  <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="date"
                    required
                    value={appointmentDate}
                    onChange={(e) => setAppointmentDate(e.target.value)}
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#DC2626]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-600 mb-1.5">
                  Appointment Time <span className="text-[#DC2626]">*</span>
                </label>
                <div className="relative">
                  <Clock className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    required
                    value={appointmentTime}
                    onChange={(e) => setAppointmentTime(e.target.value)}
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#DC2626]"
                  >
                    {APPOINTMENT_TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Requirements & Remarks */}
          <div className="space-y-4">
            <div className="border-b border-slate-100 pb-2.5">
              <h2 className="text-sm font-medium text-slate-900">Requirements & Remarks</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-600 mb-1.5">Requirements</label>
                <textarea
                  rows={3}
                  value={requirements}
                  onChange={(e) => setRequirements(e.target.value)}
                  placeholder="Describe client's automation requirements, lighting zones, HVAC specifications, audio-video needs..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#DC2626]"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-600 mb-1.5">Remark</label>
                <textarea
                  rows={3}
                  value={remark}
                  onChange={(e) => setRemark(e.target.value)}
                  placeholder="Additional notes or follow-up remarks..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#DC2626]"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 text-xs transition-colors"
            >
              Reset
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-60 text-white text-xs transition-colors shadow-2xs"
            >
              {submitting ? "Saving..." : "Save Appointment"}
            </button>
          </div>
        </form>
      ) : (
        /* Scheduled Appointments List (Only on ?tab=appointments&view=records) */
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-sm font-medium text-slate-900">Scheduled Appointments</h2>
          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by Sr. No., client, city, mobile..."
              className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#DC2626]"
            />
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400">
            Loading appointments from database...
          </div>
        ) : filteredAppointments.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            No appointments scheduled yet.
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-slate-500">
                    <th className="py-3 px-4 font-medium">Sr. No.</th>
                    <th className="py-3 px-4 font-medium">Client Name</th>
                    <th className="py-3 px-4 font-medium">Location</th>
                    <th className="py-3 px-4 font-medium">Contact</th>
                    <th className="py-3 px-4 font-medium">Reference</th>
                    <th className="py-3 px-4 font-medium">Schedule</th>
                    <th className="py-3 px-4 font-medium">Status</th>
                    <th className="py-3 px-4 font-medium">Added By</th>
                    <th className="py-3 px-4 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAppointments.map((apt) => (
                    <tr key={apt.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3 px-4 font-medium text-[#DC2626] whitespace-nowrap">
                        {apt.sr_no}
                      </td>
                      <td className="py-3 px-4 text-slate-900">{apt.client_name}</td>
                      <td className="py-3 px-4 text-slate-600">{apt.location}</td>
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                        +91 {apt.contact_number}
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        {apt.reference_type === "Internal Reference" && apt.internal_reference
                          ? `${apt.internal_reference} (Internal)`
                          : apt.reference_type}
                      </td>
                      <td className="py-3 px-4 text-slate-700 whitespace-nowrap">
                        {formatAppointmentDateDisplay(apt.appointment_date)} • {apt.appointment_time}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                          {apt.status || "Scheduled"}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                        {apt.added_by || "Admin"}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center space-x-1">
                          <button
                            type="button"
                            onClick={() => setSelectedAppointment(apt)}
                            aria-label={`View ${apt.sr_no}`}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(apt.id)}
                            aria-label={`Delete ${apt.sr_no}`}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-[#DC2626] hover:bg-red-50 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="md:hidden divide-y divide-slate-100">
              {filteredAppointments.map((apt) => (
                <div key={apt.id} className="p-4 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="font-medium text-[#DC2626]">{apt.sr_no}</span>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                        {apt.status || "Scheduled"}
                      </span>
                    </div>
                    <div className="inline-flex items-center space-x-1">
                      <button
                        type="button"
                        onClick={() => setSelectedAppointment(apt)}
                        aria-label={`View ${apt.sr_no}`}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(apt.id)}
                        aria-label={`Delete ${apt.sr_no}`}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-[#DC2626]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="font-medium text-slate-900">{apt.client_name}</div>
                  <div className="text-slate-600">
                    {apt.location} • +91 {apt.contact_number}
                  </div>
                  <div className="text-slate-500">
                    {formatAppointmentDateDisplay(apt.appointment_date)} at {apt.appointment_time} •{" "}
                    {apt.reference_type === "Internal Reference" && apt.internal_reference
                      ? apt.internal_reference
                      : apt.reference_type}
                  </div>
                  <div className="text-slate-500">
                    Added by: <span className="text-slate-700">{apt.added_by || "Admin"}</span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
        </div>
      )}

      {/* View Appointment Details Popup */}
      <AppointmentViewModal
        appointment={selectedAppointment}
        employees={employees}
        onClose={() => setSelectedAppointment(null)}
        onUpdated={(updated) => {
          setAppointments((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
          setSelectedAppointment(updated);
        }}
      />
    </div>
  );
}
