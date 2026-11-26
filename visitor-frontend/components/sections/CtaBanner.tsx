import React from "react";
import Link from "next/link";
import { UserPlus, PhoneCall } from "lucide-react";
import { SITE_CONFIG } from "@/lib/constants";

export default function CtaBanner() {
  return (
    <section className="bg-gradient-to-r from-blue-950 via-blue-900 to-indigo-950 text-white py-14 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight max-w-3xl mx-auto">
          Visiting Swati Switchgears Manufacturing Facility?
        </h2>
        <p className="text-base sm:text-lg text-blue-200 max-w-2xl mx-auto mt-4 leading-relaxed">
          Pre-register your visit or generate an express visitor pass online for seamless clearance at our security gate.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/admin/form"
            className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 rounded-xl text-base font-bold text-white bg-red-600 hover:bg-red-700 transition shadow-lg hover:shadow-xl"
          >
            <UserPlus className="mr-2 w-5 h-5" />
            <span>New Guest</span>
          </Link>

          <Link
            href="/contact"
            className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 rounded-xl text-base font-bold text-slate-900 bg-white hover:bg-slate-100 transition shadow-md"
          >
            <PhoneCall className="mr-2 w-4 h-4 text-blue-900" />
            <span>Contact Security Desk</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
