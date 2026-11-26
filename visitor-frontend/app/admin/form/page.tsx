"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { 
  ArrowLeft,
  Calendar, 
  Star, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  RotateCcw,
  Check,
  LogOut
} from "lucide-react";

export default function AdminGuestFormPage() {
  const today = new Date().toISOString().split("T")[0];

  const [currentUser, setCurrentUser] = useState<{ name: string; email: string; role: string }>({
    name: "Staff",
    email: "",
    role: "User",
  });

  useEffect(() => {
    try {
      const stored = localStorage.getItem("swati_auth_user");
      if (stored) {
        const u = JSON.parse(stored);
        if (u.name) setCurrentUser(u);
      }
    } catch (e) {
      // ignore
    }
  }, []);

  const [formData, setFormData] = useState({
    guest_name: "",
    mobile: "",
    email: "",
    event_date: today,
    relationship: "",
    interests: [] as string[],
    visit_rating: 0, // Starts unselected (0 stars)
    staff_rating: 0, // Starts unselected (0 stars)
    comments: "",
  });

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const relationshipOptions = [
    "Builder / Developer",
    "Existing Customer",
    "Potential Customer",
    "Architect / Interior Designer",
    "Business Partner",
    "Vendor / Supplier",
    "Friend / Family",
    "Other",
  ];

  // "CSS" is removed as requested
  const interestOptions = [
    "Switchgears",
    "Automation",
    "HT & LT Panels",
    "Power Quality",
    "Lighting",
    "Security",
    "Other",
  ];

  const handleInterestToggle = (interest: string) => {
    setFormData((prev) => {
      const exists = prev.interests.includes(interest);
      if (exists) {
        return { ...prev, interests: prev.interests.filter((i) => i !== interest) };
      } else {
        return { ...prev, interests: [...prev.interests, interest] };
      }
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    if (!formData.relationship) {
      setErrorMsg("Please select your relationship with Swati before submitting.");
      setLoading(false);
      return;
    }

    try {
      const cleanMobileDigits = formData.mobile.replace(/\D/g, "");
      const fullMobile = cleanMobileDigits.length === 10 
        ? `+91 ${cleanMobileDigits.slice(0, 5)} ${cleanMobileDigits.slice(5)}`
        : `+91 ${formData.mobile.trim()}`;

      const response = await fetch("/api/clients", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          client_name: formData.guest_name.trim(),
          mobile: fullMobile,
          email: formData.email ? formData.email.trim() : null,
          event_date: formData.event_date,
          date_added: formData.event_date,
          relationship: formData.relationship,
          interests: formData.interests,
          employee: currentUser.name || "Keval V Shah",
          added_by: currentUser.name || "Admin",
          visit_rating: formData.visit_rating > 0 ? formData.visit_rating : 5,
          staff_rating: formData.staff_rating > 0 ? formData.staff_rating : 5,
          comments: formData.comments,
        }),
      });

      const res = await response.json();

      if (!response.ok || !res.success) {
        throw new Error(res.error || "Failed to submit registration. Please verify connection.");
      }

      setSubmittedSuccess(true);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to submit registration. Please verify connection.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSubmittedSuccess(false);
    setFormData({
      guest_name: "",
      mobile: "",
      email: "",
      event_date: today,
      relationship: "",
      interests: [],
      visit_rating: 0,
      staff_rating: 0,
      comments: "",
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 font-normal select-none">
      {/* Content Area */}
      <main className="p-4 sm:p-8 max-w-4xl mx-auto w-full font-normal">
        {/* Top-Left Navigation / Logout Group */}
        <div className="mb-5 flex items-center justify-between">
          {currentUser.role === "Admin" ? (
            <Link
              href="/admin/dashboard?tab=clients"
              className="inline-flex items-center space-x-2 text-xs font-normal text-slate-700 bg-white hover:bg-slate-50 hover:text-[#DC2626] px-3.5 py-2 rounded-xl border border-slate-200/80 shadow-2xs transition-colors"
            >
              <ArrowLeft className="w-4 h-4 text-slate-500" />
              <span>Back to Dashboard</span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => {
                localStorage.removeItem("swati_auth_user");
                window.location.href = "/admin";
              }}
              className="inline-flex items-center space-x-2 text-xs font-normal text-slate-700 bg-white hover:bg-red-50 hover:text-[#DC2626] px-3.5 py-2 rounded-xl border border-slate-200/80 shadow-2xs transition-colors"
            >
              <LogOut className="w-4 h-4 text-slate-500" />
              <span>Logout</span>
            </button>
          )}

          {currentUser.role === "Admin" && (
            <button
              type="button"
              onClick={() => {
                localStorage.removeItem("swati_auth_user");
                window.location.href = "/admin";
              }}
              title="Logout"
              className="inline-flex items-center space-x-1.5 text-xs text-slate-500 hover:text-[#DC2626] px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          )}
        </div>

        {/* ========================================================================= */}
        {/* 1. POST-SUBMISSION SUCCESS VIEW (Appears after submit with subtle animation) */}
        {/* ========================================================================= */}
        {submittedSuccess ? (
          <div className="min-h-[70vh] sm:min-h-[75vh] flex flex-col items-center justify-center px-4 font-normal">
            {/* Compact Decreased Square Card - Centered in middle, fully responsive */}
            <div className="w-full max-w-[380px] bg-white rounded-2xl p-6 sm:p-7 border border-slate-200/80 shadow-sm text-center space-y-4 animate-in fade-in zoom-in-95 duration-200">
              {/* Centered Checkmark */}
              <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto border border-emerald-100 shadow-2xs">
                <CheckCircle2 className="w-7 h-7" />
              </div>

              {/* Centered Success Message */}
              <div className="space-y-1">
                <h2 className="text-lg sm:text-xl font-normal text-slate-900 tracking-tight">
                  Registration Submitted Successfully
                </h2>
                <p className="text-xs text-slate-500 font-normal leading-relaxed">
                  Client record has been saved directly to PostgreSQL database.
                </p>
              </div>

              {/* Centered Action Controls */}
              <div className="flex items-center justify-center gap-2.5 pt-1.5">
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center justify-center px-3.5 py-2 rounded-xl text-xs font-normal text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-colors shadow-2xs whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5 mr-1 text-slate-500" />
                  <span>+ Register Another</span>
                </button>

                <Link
                  href="/admin/dashboard?tab=clients"
                  className="inline-flex items-center justify-center px-5 py-2 rounded-xl text-xs font-normal text-white bg-[#DC2626] hover:bg-[#B91C1C] transition-colors shadow-2xs whitespace-nowrap"
                >
                  <span>View</span>
                </Link>
              </div>
            </div>
          </div>
        ) : (
          /* ========================================================================= */
          /* 2. REGISTRATION FORM VIEW (Clean, Simple, Normal-Weight Corporate Styling)  */
          /* ========================================================================= */
          <div className="bg-white rounded-3xl p-6 sm:p-9 border border-slate-200/80 shadow-2xs space-y-6 font-normal">
            
            {/* Centered Form Header with Authentic Swati Logo */}
            <div className="flex flex-col items-center justify-center text-center pb-5 border-b border-slate-100 space-y-2">
              {/* Prominent Clear Visible Swati Circular Emblem */}
              <div className="w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center">
                <Image
                  src="/images/swati-emblem.png"
                  alt="Swati Logo"
                  width={96}
                  height={96}
                  className="w-full h-full object-contain"
                  style={{ imageRendering: "-webkit-optimize-contrast" }}
                  priority
                  unoptimized
                />
              </div>

              {/* Centered Title */}
              <h1 className="text-xl sm:text-2xl font-normal text-slate-900 tracking-tight">
                Admin Event Entry
              </h1>

              {/* Centered Logged-in Info */}
              <p className="text-xs font-normal text-slate-500">
                Logged in as: <span className="text-slate-800 font-normal">{currentUser.name}</span>{" "}
                <span className="text-slate-400 font-mono text-[11px]">({currentUser.email})</span>
              </p>
            </div>

              {errorMsg && (
                <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-start space-x-2.5 text-xs text-red-700 font-normal">
                  <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5 text-xs font-normal">
                
                {/* Client Full Name */}
                <div>
                  <label className="block text-xs font-normal text-slate-600 mb-1.5">
                    Client Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.guest_name}
                    onChange={(e) => setFormData({ ...formData, guest_name: e.target.value })}
                    placeholder="Enter client full name"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 text-xs font-normal focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#DC2626] focus:border-[#DC2626] transition-colors"
                  />
                </div>

                {/* Mobile Number & Email Address */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-normal text-slate-600 mb-1.5">
                      Mobile Number *
                    </label>
                    <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 focus-within:bg-white focus-within:ring-1 focus-within:ring-[#DC2626] focus-within:border-[#DC2626] transition-colors overflow-hidden">
                      <span className="px-3 py-2.5 bg-slate-100 text-slate-600 text-xs font-normal border-r border-slate-200 select-none">
                        +91
                      </span>
                      <input
                        type="tel"
                        required
                        value={formData.mobile}
                        onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                        placeholder="Enter 10-digit number"
                        className="w-full px-3 py-2.5 text-xs font-normal text-slate-800 bg-transparent focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-normal text-slate-600 mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="client@example.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 text-xs font-normal focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#DC2626] focus:border-[#DC2626] transition-colors"
                    />
                  </div>
                </div>

                {/* Visit Date (without the extra date text) */}
                <div>
                  <label className="block text-xs font-normal text-slate-600 mb-1.5">
                    Visit Date *
                  </label>
                  <div className="relative flex items-center max-w-sm">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
                    <input
                      type="date"
                      required
                      value={formData.event_date}
                      onChange={(e) => setFormData({ ...formData, event_date: e.target.value })}
                      onClick={(e) => {
                        try { (e.currentTarget as any).showPicker?.(); } catch {}
                      }}
                      className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 text-xs font-normal focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#DC2626] focus:border-[#DC2626] transition-colors cursor-pointer"
                    />
                  </div>
                </div>

                {/* Relationship with Swati (CLICKABLE SELECTION - NO DROPDOWN) */}
                <div>
                  <label className="block text-xs font-normal text-slate-600 mb-2">
                    Relationship with Swati * <span className="text-[11px] text-slate-400">(click to select)</span>
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {relationshipOptions.map((opt) => {
                      const isSelected = formData.relationship === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setFormData({ ...formData, relationship: opt })}
                          className={`px-3 py-2.5 rounded-xl text-xs font-normal border transition-colors flex items-center justify-between text-left ${
                            isSelected
                              ? "bg-red-50 text-[#DC2626] border-red-200 shadow-2xs font-normal"
                              : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                          }`}
                        >
                          <span className="truncate">{opt}</span>
                          {isSelected && <Check className="w-3.5 h-3.5 text-[#DC2626] flex-shrink-0 ml-1" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Areas of Interest (Interactive Multi-Selection - "CSS" REMOVED) */}
                <div>
                  <label className="block text-xs font-normal text-slate-600 mb-2">
                    Areas of Interest <span className="text-[11px] text-slate-400">(select all that apply)</span>
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {interestOptions.map((interest) => {
                      const isChecked = formData.interests.includes(interest);
                      return (
                        <button
                          key={interest}
                          type="button"
                          onClick={() => handleInterestToggle(interest)}
                          className={`inline-flex items-center space-x-1 px-3 py-1.5 rounded-xl text-xs font-normal transition-colors border ${
                            isChecked
                              ? "bg-red-50 text-[#DC2626] border-red-200 shadow-2xs font-normal"
                              : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                          }`}
                        >
                          {isChecked && <Check className="w-3 h-3 text-[#DC2626]" />}
                          <span>{interest}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Dual Ratings: Visit Experience Rating & Staff Rating (Together Side-by-Side, Both Start Unselected) */}
                <div className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/60 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  
                  {/* 1. Visit Experience Rating */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-normal text-slate-700">
                        Visit Experience Rating
                      </span>
                      <span className="text-[11px] text-slate-400 font-normal">
                        {formData.visit_rating > 0 ? `(${formData.visit_rating}/5)` : "(Click to rate experience)"}
                      </span>
                    </div>
                    <div className="flex items-center space-x-1 pt-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setFormData({ ...formData, visit_rating: star })}
                          className="p-1 focus:outline-none transition-transform hover:scale-110"
                          title={`Rate ${star} star`}
                        >
                          <Star
                            className={`w-5 h-5 transition-colors ${
                              star <= formData.visit_rating
                                ? "text-amber-400 fill-amber-400"
                                : "text-slate-300"
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 2. Staff Rating ("HOSPITALITY" REMOVED) */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-normal text-slate-700">
                        Staff Rating
                      </span>
                      <span className="text-[11px] text-slate-400 font-normal">
                        {formData.staff_rating > 0 ? `(${formData.staff_rating}/5)` : "(Click to rate staff)"}
                      </span>
                    </div>
                    <div className="flex items-center space-x-1 pt-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setFormData({ ...formData, staff_rating: star })}
                          className="p-1 focus:outline-none transition-transform hover:scale-110"
                          title={`Rate ${star} star`}
                        >
                          <Star
                            className={`w-5 h-5 transition-colors ${
                              star <= formData.staff_rating
                                ? "text-amber-400 fill-amber-400"
                                : "text-slate-300"
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                </div>

                {/* Comments / Suggestions */}
                <div>
                  <label className="block text-xs font-normal text-slate-600 mb-1.5">
                    Comments / Feedback
                  </label>
                  <textarea
                    rows={3}
                    value={formData.comments}
                    onChange={(e) => setFormData({ ...formData, comments: e.target.value })}
                    placeholder="Share any thoughts, observations, or feedback on your visit..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 text-xs font-normal focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#DC2626] focus:border-[#DC2626] transition-colors"
                  />
                </div>

                {/* Submit Button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 px-5 rounded-xl text-xs font-normal text-white bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-50 transition-all shadow-xs flex items-center justify-center space-x-2"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Submitting Registration...</span>
                      </>
                    ) : (
                      <span>Submit Registration</span>
                    )}
                  </button>
                </div>

              </form>
            </div>
          )}

        </main>
    </div>
  );
}
