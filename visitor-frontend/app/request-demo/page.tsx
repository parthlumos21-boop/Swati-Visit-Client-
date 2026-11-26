import React from "react";
import DemoRequestForm from "@/components/forms/DemoRequestForm";
import { CheckCircle2, ShieldCheck, Video, Users, FileSpreadsheet } from "lucide-react";

export const metadata = {
  title: "Request a Plant Visit or Demo | Swati Visitor",
  description: "Schedule a facility visit, Factory Acceptance Test (FAT) tour, or live demonstration of the Swati Visitor system.",
};

export default function RequestDemoPage() {
  return (
    <div className="py-12 sm:py-20 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-red-600 bg-red-50 border border-red-200 px-3 py-1 rounded-full">
            Facility Access Coordination
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 mt-3 tracking-tight">
            Schedule an On-Site Plant Visit or Walkthrough
          </h1>
          <p className="text-base sm:text-lg text-slate-600 mt-3">
            Coordinate testing inspections, executive delegations, or explore how Swati Visitor manages high-security industrial clearance.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* Left Column: What you will see */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
              <h2 className="text-xl font-bold text-slate-900">
                What to Expect During the Demo:
              </h2>

              <ul className="space-y-4">
                <li className="flex items-start space-x-3">
                  <div className="p-2 rounded-lg bg-red-50 text-red-600 flex-shrink-0 mt-0.5">
                    <FileSpreadsheet className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Live BOM Quotation Calculation</h3>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Witness how a 12-panel PCC quotation is configured with itemized breakers and copper weights in under 5 minutes.
                    </p>
                  </div>
                </li>

                <li className="flex items-start space-x-3">
                  <div className="p-2 rounded-lg bg-blue-50 text-blue-900 flex-shrink-0 mt-0.5">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Contractor &amp; Account Mapping</h3>
                    <p className="text-xs text-slate-600 mt-0.5">
                      See how EPC contractors, sub-dealers, and consultants are organized with designation hierarchies.
                    </p>
                  </div>
                </li>

                <li className="flex items-start space-x-3">
                  <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600 flex-shrink-0 mt-0.5">
                    <Video className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Interactive Q&amp;A</h3>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Direct consultation with our technical product architects on custom workflows and future roadmap.
                    </p>
                  </div>
                </li>
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-slate-900 text-white text-xs flex items-center space-x-3">
              <ShieldCheck className="w-5 h-5 text-emerald-400 flex-shrink-0" />
              <span>Zero-obligation consultation. No credit card required.</span>
            </div>
          </div>

          {/* Right Column: Demo Booking Form */}
          <div className="lg:col-span-7">
            <DemoRequestForm />
          </div>

        </div>

      </div>
    </div>
  );
}
