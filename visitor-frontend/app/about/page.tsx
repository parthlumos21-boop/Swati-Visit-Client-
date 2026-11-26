import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Factory, Target, Users2, Award, UserPlus } from "lucide-react";
import { SITE_CONFIG } from "@/lib/constants";

export const metadata = {
  title: "About Us | Swati Switchgears Facility & Visitor Operations",
  description: "Learn about Swati Switchgears visitor access control, plant security heritage, and digital facility management.",
};

export default function AboutPage() {
  return (
    <div className="py-12 sm:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="max-w-3xl mx-auto text-center space-y-4 mb-16">
          <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-blue-900 bg-blue-50 border border-blue-200 px-3 py-1 rounded-full">
            Facility Heritage
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight">
            Industrial Safety &amp; Facility Access Control
          </h1>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            Engineered to safeguard Swati Switchgears manufacturing facilities, ensuring seamless guest reception, contractor compliance, and audited plant clearance.
          </p>
        </div>

        {/* Narrative Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-20">
          <div className="space-y-6">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              The Swati Visitor Security Standard
            </h2>
            <p className="text-slate-600 leading-relaxed">
              Industrial switchgear manufacturing facilities operate under stringent electrical safety standards, heavy machinery zones, and high-voltage testing protocols. Paper logbooks and generic sign-in sheets fail to meet critical audit and plant security requirements.
            </p>
            <p className="text-slate-600 leading-relaxed">
              <strong>Swati Visitor</strong> was established to provide instant digital badge issuance, automated host department approvals, emergency roll-call readiness, and verifiable compliance records across our manufacturing plants.
            </p>

            <div className="grid grid-cols-2 gap-4 pt-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-2xl font-black text-blue-900">100%</div>
                <div className="text-xs text-slate-600 mt-1">Paperless Security Clearance</div>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-2xl font-black text-red-600">&lt; 60s</div>
                <div className="text-xs text-slate-600 mt-1">Express Guest Registration</div>
              </div>
            </div>
          </div>

          <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 border border-slate-800 shadow-xl space-y-6 overflow-hidden">
            <div className="flex items-center space-x-3">
              <Factory className="w-8 h-8 text-red-500" />
              <div>
                <h3 className="text-xl font-bold">Makarpura Plant Facilities</h3>
                <p className="text-xs text-slate-400">Vadodara, Gujarat, India</p>
              </div>
            </div>

            {/* Architectural Complex Image */}
            <div className="relative w-full aspect-[16/9] rounded-xl overflow-hidden border border-slate-700 bg-slate-800">
              <Image
                src="/images/swati-facility-complex.jpg"
                alt="Swati Switchgears Facility 3D Model"
                fill
                className="object-cover"
              />
              <div className="absolute bottom-2 left-2 bg-slate-950/80 px-2.5 py-1 rounded text-[10px] text-slate-300 font-mono">
                3D Architectural View • Gate 1
              </div>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed">
              Our advanced switchgear assembly floor, sheet metal fabrication units, and testing bays welcome hundreds of EPC engineers, utility auditors, and supply chain partners weekly.
            </p>

            <div className="space-y-3 pt-2">
              <div className="flex items-center space-x-3 text-sm text-slate-200">
                <ShieldCheck className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                <span>Mandatory PPE Verification &amp; Induction</span>
              </div>
              <div className="flex items-center space-x-3 text-sm text-slate-200">
                <Target className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                <span>Automated Department Host Routing</span>
              </div>
              <div className="flex items-center space-x-3 text-sm text-slate-200">
                <Award className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                <span>ISO &amp; OHSAS Compliance Auditing</span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800">
              <Link
                href="/admin/form"
                className="inline-flex items-center justify-center w-full px-5 py-3 rounded-xl text-sm font-bold text-white bg-red-600 hover:bg-red-700 transition shadow"
              >
                <UserPlus className="mr-2 w-4 h-4" />
                <span>Register as a New Guest</span>
              </Link>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
