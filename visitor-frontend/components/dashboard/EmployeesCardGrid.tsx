"use client";

import React, { useState, useEffect } from "react";
import { 
  Users, 
  Search, 
  Plus, 
  Trash2, 
  Pencil,
  UserCheck, 
  Mail, 
  Phone, 
  Check, 
  X, 
  Loader2, 
  AlertCircle,
  Eye,
  EyeOff,
  KeyRound
} from "lucide-react";
import { EMPLOYEE_DEPARTMENTS, DEFAULT_EMPLOYEE_DEPARTMENT } from "@/lib/constants";

export interface EmployeeRecord {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  department: string;
  designation?: string;
  status: string;
  role?: string;
  password?: string;
  hosted_clients_count?: number;
  created_at?: string;
}

const ALLOWED_EMAIL_DOMAINS = [
  "@support.com",
  "@swatiswitchgears.com",
  "@gmail.com",
];

function isAllowedEmail(email?: string): boolean {
  if (!email || !email.trim()) return true;
  const lower = email.trim().toLowerCase();
  return ALLOWED_EMAIL_DOMAINS.some((d) => lower.endsWith(d));
}

export default function EmployeesCardGrid() {
  const [employees, setEmployees] = useState<EmployeeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState<string>("All");
  
  // Track visible passwords on individual cards by ID
  const [visiblePasswords, setVisiblePasswords] = useState<{ [id: string]: boolean }>({});

  const toggleCardPassword = (id: string) => {
    setVisiblePasswords((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Add Employee Modal
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [showAddPassword, setShowAddPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    role: "User",
    department: DEFAULT_EMPLOYEE_DEPARTMENT,
    status: "Active",
  });

  // Edit Employee Modal
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [showEditPassword, setShowEditPassword] = useState(false);
  const [editFormData, setEditFormData] = useState({
    id: "",
    name: "",
    email: "",
    password: "",
    phone: "",
    role: "User",
    department: DEFAULT_EMPLOYEE_DEPARTMENT,
    status: "Active",
  });

  const [submitting, setSubmitting] = useState(false);
  const [emailValidationError, setEmailValidationError] = useState<string | null>(null);
  const [editEmailValidationError, setEditEmailValidationError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EmployeeRecord | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const fetchEmployees = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/employees", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to load employees");
      }
      setEmployees(data.employees || []);
    } catch (err: any) {
      setError(err.message || "Failed to connect to database");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  // Handle Add Form Submit
  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    if (formData.email && !isAllowedEmail(formData.email)) {
      setEmailValidationError("Only @support.com, @swatiswitchgears.com, or @gmail.com are permitted.");
      return;
    }
    setEmailValidationError(null);

    setSubmitting(true);
    try {
      const res = await fetch("/api/employees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to add employee");
      }
      setAddModalOpen(false);
      setFormData({
        name: "",
        email: "",
        password: "",
        phone: "",
        role: "User",
        department: DEFAULT_EMPLOYEE_DEPARTMENT,
        status: "Active",
      });
      showToast(`Employee "${data.employee?.name}" added successfully`);
      await fetchEmployees();
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Open Edit Modal with Employee details pre-filled
  const openEditModal = (emp: EmployeeRecord) => {
    setEditFormData({
      id: emp.id,
      name: emp.name,
      email: emp.email || "",
      password: emp.password || "Swati@123",
      phone: emp.phone || "",
      role: emp.role || "User",
      department: emp.department || DEFAULT_EMPLOYEE_DEPARTMENT,
      status: emp.status || "Active",
    });
    setEditEmailValidationError(null);
    setShowEditPassword(false);
    setEditModalOpen(true);
  };

  // Handle Edit Form Submit
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editFormData.name.trim()) return;

    if (editFormData.email && !isAllowedEmail(editFormData.email)) {
      setEditEmailValidationError("Only @support.com, @swatiswitchgears.com, or @gmail.com are permitted.");
      return;
    }
    setEditEmailValidationError(null);

    setSubmitting(true);
    try {
      const res = await fetch("/api/employees", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editFormData),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to update employee");
      }
      setEditModalOpen(false);
      showToast(`Employee "${editFormData.name}" updated successfully`);
      await fetchEmployees();
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Handle Delete Confirmation
  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/employees?id=${deleteTarget.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to delete employee");
      }
      const deletedName = deleteTarget.name;
      setDeleteTarget(null);
      showToast(`Employee "${deletedName}" removed`);
      await fetchEmployees();
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Exclude seeded system admin account and apply Search & Department filter
  const filteredEmployees = employees.filter((emp) => {
    if ((emp.email || "").trim().toLowerCase() === "admin@swatiswitchgears.com") return false;

    const matchesDepartment =
      selectedDepartment === "All" ||
      (emp.department || DEFAULT_EMPLOYEE_DEPARTMENT).toLowerCase() === selectedDepartment.toLowerCase();
    if (!matchesDepartment) return false;

    const term = searchTerm.toLowerCase();
    return (
      emp.name.toLowerCase().includes(term) ||
      (emp.email && emp.email.toLowerCase().includes(term)) ||
      (emp.phone && emp.phone.toLowerCase().includes(term)) ||
      (emp.role && emp.role.toLowerCase().includes(term)) ||
      emp.department.toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-6 font-normal w-full select-none">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-4 left-4 right-4 sm:left-auto sm:top-5 sm:right-5 z-50 flex items-center space-x-2 bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-lg text-xs font-normal border border-slate-700 animate-in fade-in slide-in-from-top-3">
          <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span className="truncate">{toastMessage}</span>
        </div>
      )}

      {/* Top Header: Title with Dynamic Pill Badge & Add Employee Button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200/80">
        <div className="flex items-center space-x-3">
          <h1 className="text-xl sm:text-2xl font-normal text-slate-900 tracking-tight">
            Employees
          </h1>
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-normal bg-slate-50 border border-slate-200/90 shadow-2xs">
            <span className="text-slate-900 font-medium mr-1">
              {filteredEmployees.length}
            </span>
            <span className="text-slate-500">
              {filteredEmployees.length === 1 ? "member" : "members"}
            </span>
          </span>
        </div>

        {/* Add Employee Button */}
        <div>
          <button
            type="button"
            onClick={() => {
              setEmailValidationError(null);
              setShowAddPassword(false);
              setAddModalOpen(true);
            }}
            className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-normal text-white bg-[#DC2626] hover:bg-[#B91C1C] active:scale-95 shadow-xs transition-all whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Employee</span>
          </button>
        </div>
      </div>

      {/* Clean Single-Row Search Bar & Department Filter */}
      <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative flex-1 max-w-md w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search employee by name, department, contact..."
              className="w-full min-h-[40px] pl-9 pr-4 py-2 text-xs font-normal bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#DC2626] focus:border-[#DC2626] transition-all placeholder:text-slate-400"
            />
          </div>

          <div className="w-full sm:w-52">
            <select
              aria-label="Filter by department"
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              className="w-full min-h-[40px] px-3 py-2 text-xs font-normal bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:outline-none focus:ring-1 focus:ring-[#DC2626] focus:border-[#DC2626] transition-all cursor-pointer"
            >
              <option value="All">All Departments</option>
              {EMPLOYEE_DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Cards View / Loading / Error State */}
      {loading ? (
        <div className="bg-white rounded-2xl p-16 border border-slate-200/80 text-center space-y-3">
          <Loader2 className="w-8 h-8 text-[#DC2626] animate-spin mx-auto" />
          <p className="text-xs text-slate-500 font-normal">Loading employee directory from PostgreSQL...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 rounded-2xl p-8 border border-red-200 text-center space-y-3 text-red-800">
          <AlertCircle className="w-7 h-7 text-red-600 mx-auto" />
          <p className="text-xs font-normal">{error}</p>
          <button
            onClick={fetchEmployees}
            className="px-3.5 py-1.5 bg-white text-slate-700 rounded-lg text-xs font-normal hover:bg-slate-50 border border-slate-200"
          >
            Retry Connection
          </button>
        </div>
      ) : filteredEmployees.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 border border-slate-200/80 text-center space-y-3">
          <UserCheck className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="text-sm font-normal text-slate-700">No employees match your search</p>
          <p className="text-xs font-normal text-slate-400">
            {searchTerm ? "Try searching with a different keyword." : "No employees registered yet in the database."}
          </p>
          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              className="px-3 py-1.5 text-xs text-[#DC2626] hover:bg-red-50 rounded-lg transition-colors font-normal"
            >
              Reset Search
            </button>
          )}
        </div>
      ) : (
        /* Responsive Card Grid: 1 col on mobile (375px+), 2 cols on tablet, 3-4 cols on desktop */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
          {filteredEmployees.map((emp) => {
            const initial = emp.name ? emp.name.charAt(0).toUpperCase() : "E";
            const isPasswordShown = !!visiblePasswords[emp.id];

            return (
              <div
                key={emp.id}
                className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs hover:shadow-sm transition-all flex flex-col justify-between space-y-4 font-normal"
              >
                {/* Card Top: Avatar, Name, Role & Status (Designation is REMOVED) */}
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center space-x-3 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-[#DC2626] text-white flex items-center justify-center text-sm font-normal flex-shrink-0 shadow-2xs">
                        {initial}
                      </div>
                      <div className="min-w-0">
                        <h2 className="text-sm font-normal text-slate-900 truncate" title={emp.name}>
                          {emp.name}
                        </h2>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      {emp.role === "Admin" ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-normal bg-red-50 text-[#DC2626] border border-red-200/80">
                          Admin
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-normal bg-slate-100 text-slate-700 border border-slate-200/80">
                          User
                        </span>
                      )}
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-normal bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                        {emp.status || "Active"}
                      </span>
                    </div>
                  </div>

                  {/* Department Pill */}
                  <div>
                    <span className="inline-block px-2.5 py-1 rounded-md text-[11px] font-normal bg-slate-50 border border-slate-200/80 text-slate-700">
                      {emp.department || DEFAULT_EMPLOYEE_DEPARTMENT}
                    </span>
                  </div>

                  {/* Contact & Security Details */}
                  <div className="pt-2 space-y-1.5 text-xs text-slate-600 border-t border-slate-100">
                    {emp.phone && (
                      <div className="flex items-center space-x-2 text-[11px]">
                        <Phone className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                        <span className="truncate">{emp.phone}</span>
                      </div>
                    )}
                    {emp.email && (
                      <div className="flex items-center space-x-2 text-[11px]">
                        <Mail className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                        <span className="truncate" title={emp.email}>{emp.email}</span>
                      </div>
                    )}

                    {/* Viewable Password Line with One-Click Eye Toggle */}
                    <div className="flex items-center justify-between text-[11px] bg-slate-50/80 px-2 py-1 rounded-lg border border-slate-200/60 mt-1">
                      <div className="flex items-center space-x-1.5 text-slate-600 font-mono min-w-0">
                        <KeyRound className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                        <span className="truncate">
                          {isPasswordShown ? emp.password || "Swati@123" : "••••••••••••"}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleCardPassword(emp.id)}
                        title={isPasswordShown ? "Conceal password" : "View password"}
                        className="p-0.5 text-slate-400 hover:text-slate-700 rounded transition-colors flex-shrink-0"
                      >
                        {isPasswordShown ? (
                          <EyeOff className="w-3.5 h-3.5" />
                        ) : (
                          <Eye className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Card Footer: Hosted Clients Badge, Edit Icon & Delete Icon */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div className="inline-flex items-center space-x-1.5 text-[11px] text-slate-600 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200/70">
                    <Users className="w-3 h-3 text-slate-400" />
                    <span>
                      <strong className="font-medium text-slate-900">{emp.hosted_clients_count || 0}</strong> {emp.hosted_clients_count === 1 ? "Client" : "Clients"}
                    </span>
                  </div>

                  <div className="flex items-center space-x-1">
                    {/* Edit Icon Button */}
                    <button
                      type="button"
                      onClick={() => openEditModal(emp)}
                      title="Edit employee"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 border border-transparent hover:border-blue-100 transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>

                    {/* Delete Icon Button */}
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(emp)}
                      title="Delete employee"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-100 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal 1: Add Employee */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-md w-full max-h-[90dvh] overflow-y-auto p-5 sm:p-6 border border-slate-200 shadow-xl space-y-4 animate-in zoom-in-95 duration-200 font-normal">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-base font-normal text-slate-900">Add New Employee</h2>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-3.5 text-xs font-normal">
              {/* 1. Full Name */}
              <div>
                <label className="block text-slate-700 mb-1 font-normal">Full Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Ramesh Chandra"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#DC2626]"
                />
              </div>

              {/* 2. Email Address with Allowed Domains Info & Validation */}
              <div>
                <label className="block text-slate-700 mb-1 font-normal">Email Address</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => {
                    setFormData({ ...formData, email: e.target.value });
                    if (emailValidationError) setEmailValidationError(null);
                  }}
                  placeholder="e.g. ramesh@swatiswitchgears.com"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#DC2626]"
                />
                <p className="text-[11px] text-slate-400 mt-1 font-normal">
                  Allowed: <span className="font-mono text-slate-600">@support.com</span>, <span className="font-mono text-slate-600">@swatiswitchgears.com</span>, <span className="font-mono text-slate-600">@gmail.com</span>
                </p>
                {emailValidationError && (
                  <p className="text-[11px] text-red-600 mt-1 font-normal flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>{emailValidationError}</span>
                  </p>
                )}
              </div>

              {/* 3. Password Field with Visibility Toggle */}
              <div>
                <label className="block text-slate-700 mb-1 font-normal">Password *</label>
                <div className="relative">
                  <input
                    type={showAddPassword ? "text" : "password"}
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="e.g. Swati@2026"
                    className="w-full pl-3 pr-10 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#DC2626] font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowAddPassword(!showAddPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                    title={showAddPassword ? "Hide password" : "Show password"}
                  >
                    {showAddPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* 4. Phone Number */}
              <div>
                <label className="block text-slate-700 mb-1 font-normal">Phone Number</label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="e.g. +91 98250 12345"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#DC2626]"
                />
              </div>

              {/* 5. Role (POSITIONED DIRECTLY AFTER PHONE) */}
              <div>
                <label className="block text-slate-700 mb-1 font-normal">Role *</label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white text-xs font-normal focus:outline-none focus:ring-1 focus:ring-[#DC2626] cursor-pointer"
                >
                  <option value="User">User</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>

              {/* 6. Department */}
              <div>
                <label className="block text-slate-700 mb-1 font-normal">Department *</label>
                <select
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  className="w-full min-h-[42px] px-3 py-2 border border-slate-200 rounded-xl bg-white text-xs font-normal focus:outline-none focus:ring-1 focus:ring-[#DC2626] cursor-pointer"
                >
                  {EMPLOYEE_DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="w-full sm:w-auto min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto min-h-[42px] px-4 py-2 rounded-xl bg-[#DC2626] text-white hover:bg-[#B91C1C] transition-colors shadow-2xs disabled:opacity-50"
                >
                  {submitting ? "Saving..." : "Save Employee"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Edit Employee */}
      {editModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-md w-full max-h-[90dvh] overflow-y-auto p-5 sm:p-6 border border-slate-200 shadow-xl space-y-4 animate-in zoom-in-95 duration-200 font-normal">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-base font-normal text-slate-900">Edit Employee Details</h2>
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-3.5 text-xs font-normal">
              {/* 1. Full Name */}
              <div>
                <label className="block text-slate-700 mb-1 font-normal">Full Name *</label>
                <input
                  type="text"
                  required
                  value={editFormData.name}
                  onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#DC2626]"
                />
              </div>

              {/* 2. Email Address with Allowed Domains Info & Validation */}
              <div>
                <label className="block text-slate-700 mb-1 font-normal">Email Address</label>
                <input
                  type="email"
                  value={editFormData.email}
                  onChange={(e) => {
                    setEditFormData({ ...editFormData, email: e.target.value });
                    if (editEmailValidationError) setEditEmailValidationError(null);
                  }}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#DC2626]"
                />
                <p className="text-[11px] text-slate-400 mt-1 font-normal">
                  Allowed: <span className="font-mono text-slate-600">@support.com</span>, <span className="font-mono text-slate-600">@swatiswitchgears.com</span>, <span className="font-mono text-slate-600">@gmail.com</span>
                </p>
                {editEmailValidationError && (
                  <p className="text-[11px] text-red-600 mt-1 font-normal flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>{editEmailValidationError}</span>
                  </p>
                )}
              </div>

              {/* 3. Password Field with Visibility Toggle */}
              <div>
                <label className="block text-slate-700 mb-1 font-normal">Password *</label>
                <div className="relative">
                  <input
                    type={showEditPassword ? "text" : "password"}
                    required
                    value={editFormData.password}
                    onChange={(e) => setEditFormData({ ...editFormData, password: e.target.value })}
                    className="w-full pl-3 pr-10 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#DC2626] font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowEditPassword(!showEditPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                    title={showEditPassword ? "Hide password" : "Show password"}
                  >
                    {showEditPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* 4. Phone Number */}
              <div>
                <label className="block text-slate-700 mb-1 font-normal">Phone Number</label>
                <input
                  type="text"
                  value={editFormData.phone}
                  onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#DC2626]"
                />
              </div>

              {/* 5. Role (POSITIONED DIRECTLY AFTER PHONE) */}
              <div>
                <label className="block text-slate-700 mb-1 font-normal">Role *</label>
                <select
                  value={editFormData.role}
                  onChange={(e) => setEditFormData({ ...editFormData, role: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white text-xs font-normal focus:outline-none focus:ring-1 focus:ring-[#DC2626] cursor-pointer"
                >
                  <option value="User">User</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>

              {/* 6. Department */}
              <div>
                <label className="block text-slate-700 mb-1 font-normal">Department *</label>
                <select
                  value={editFormData.department}
                  onChange={(e) => setEditFormData({ ...editFormData, department: e.target.value })}
                  className="w-full min-h-[42px] px-3 py-2 border border-slate-200 rounded-xl bg-white text-xs font-normal focus:outline-none focus:ring-1 focus:ring-[#DC2626] cursor-pointer"
                >
                  {!EMPLOYEE_DEPARTMENTS.includes(editFormData.department as any) &&
                    editFormData.department && (
                      <option value={editFormData.department}>{editFormData.department}</option>
                    )}
                  {EMPLOYEE_DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>

              {/* 7. Status */}
              <div>
                <label className="block text-slate-700 mb-1 font-normal">Status *</label>
                <select
                  value={editFormData.status}
                  onChange={(e) => setEditFormData({ ...editFormData, status: e.target.value })}
                  className="w-full min-h-[42px] px-3 py-2 border border-slate-200 rounded-xl bg-white text-xs font-normal focus:outline-none focus:ring-1 focus:ring-[#DC2626] cursor-pointer"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  className="w-full sm:w-auto min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto min-h-[42px] px-4 py-2 rounded-xl bg-[#DC2626] text-white hover:bg-[#B91C1C] transition-colors shadow-2xs disabled:opacity-50"
                >
                  {submitting ? "Updating..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 3: Delete Confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 border border-slate-200 shadow-xl space-y-4 text-center font-normal">
            <div className="w-12 h-12 rounded-full bg-red-50 text-[#DC2626] flex items-center justify-center mx-auto border border-red-100">
              <Trash2 className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h2 className="text-base font-normal text-slate-900">Remove Employee?</h2>
              <p className="text-xs text-slate-500 font-normal">
                Are you sure you want to remove <strong className="font-medium text-slate-800">{deleteTarget.name}</strong> from the employee list?
              </p>
            </div>
            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                disabled={submitting}
                className="px-4 py-2 rounded-xl bg-[#DC2626] text-white hover:bg-[#B91C1C] text-xs transition-colors shadow-2xs disabled:opacity-50"
              >
                {submitting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
