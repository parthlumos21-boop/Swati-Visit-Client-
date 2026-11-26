import React from "react";
import EnquiryForm from "@/components/forms/EnquiryForm";
import Link from "next/link";
import { Mail, Phone, MapPin, Clock, Building, ShieldCheck, UserPlus } from "lucide-react";
import { SITE_CONFIG } from "@/lib/constants";

export const metadata = {
  title: "Contact Us | Swati Switchgears Security & Visitor Desk",
  description: "Get in touch with Swati Switchgears security desk and visitor reception. Vadodara, Gujarat.",
};

export default function ContactPage() {
  return (
    <div className="py-12 sm:py-20 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-blue-900 bg-blue-50 border border-blue-200 px-3 py-1 rounded-full">
            Visitor Support &amp; Security Desk
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 mt-3 tracking-tight">
            Connect With Swati Visitor Operations
          </h1>
          <p className="text-base sm:text-lg text-slate-600 mt-3">
            Have questions about contractor safety induction, plant visit approvals, or visitor pass requirements? Contact our security reception below.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* Left Column: Office & Info Cards */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
              <h2 className="text-xl font-bold text-slate-900">
                Security &amp; Gate Reception
              </h2>

              <div className="space-y-4">
                <div className="flex items-start space-x-3.5">
                  <MapPin className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-semibold text-slate-400 uppercase">Manufacturing Facility</div>
                    <div className="text-sm font-medium text-slate-800 mt-0.5">
                      {SITE_CONFIG.address}
                    </div>
                  </div>
                </div>

                <div className="flex items-start space-x-3.5">
                  <Phone className="w-5 h-5 text-blue-900 flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-semibold text-slate-400 uppercase">Gate 1 Reception Desk</div>
                    <a href={`tel:${SITE_CONFIG.supportPhone}`} className="text-sm font-medium text-blue-900 hover:underline mt-0.5 block">
                      {SITE_CONFIG.supportPhone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start space-x-3.5">
                  <Mail className="w-5 h-5 text-blue-900 flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-semibold text-slate-400 uppercase">Visitor Security Email</div>
                    <a href={`mailto:${SITE_CONFIG.supportEmail}`} className="text-sm font-medium text-blue-900 hover:underline mt-0.5 block">
                      {SITE_CONFIG.supportEmail}
                    </a>
                  </div>
                </div>

                <div className="flex items-start space-x-3.5">
                  <Clock className="w-5 h-5 text-slate-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-semibold text-slate-400 uppercase">Visitor Visiting Hours</div>
                    <div className="text-sm font-medium text-slate-800 mt-0.5">
                      Mon - Sat: 09:00 AM - 06:00 PM IST
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      (Safety induction required for plant floor entry)
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <Link
                  href="/admin/form"
                  className="w-full inline-flex items-center justify-center px-4 py-3 rounded-xl text-sm font-bold text-white bg-red-600 hover:bg-red-700 transition shadow"
                >
                  <UserPlus className="mr-2 w-4 h-4" />
                  <span>Register New Guest Online</span>
                </Link>
              </div>
            </div>

            <div className="p-6 bg-blue-900 text-white rounded-2xl shadow-sm">
              <div className="flex items-center space-x-2 text-sm font-bold text-blue-200">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <span>Zero Unauthorized Access Policy</span>
              </div>
              <p className="text-xs text-blue-100 mt-2 leading-relaxed">
                All incoming visitors must carry a valid government-issued photo ID (Aadhaar, Driving License, or Passport) to obtain gate access clearance.
              </p>
            </div>
          </div>

          {/* Right Column: Inquiry Form */}
          <div className="lg:col-span-7">
            <EnquiryForm />
          </div>

        </div>

      </div>
    </div>
  );
}
