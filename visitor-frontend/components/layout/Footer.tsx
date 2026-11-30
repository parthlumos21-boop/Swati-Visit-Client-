"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Mail, Phone, MapPin, ExternalLink, ShieldCheck, UserPlus } from "lucide-react";
import { SITE_CONFIG, NAV_LINKS } from "@/lib/constants";

export default function Footer() {
  const pathname = usePathname();

  // Do not render public footer on admin pages to allow full admin portal layout
  if (pathname?.startsWith("/admin")) {
    return null;
  }
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          
          {/* Brand & Corporate Overview */}
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center space-x-3 select-none group" aria-label="Swati Home">
              <div className="w-10 h-10 flex items-center justify-center overflow-hidden flex-shrink-0 group-hover:scale-105 transition-all">
                <Image
                  src="/images/swati-emblem.png"
                  alt="Swati Switchgears Emblem"
                  width={40}
                  height={40}
                  unoptimized
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="flex flex-col justify-center">
                <span className="text-xl font-black text-white tracking-tight leading-none group-hover:text-[#EF4444] transition-colors">
                  SWATI
                </span>
                <span className="text-[10px] font-semibold text-slate-400 tracking-wide uppercase leading-tight mt-0.5">
                  Switchgears (India) Pvt. Ltd.
                </span>
              </div>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed">
              Official visitor check-in and security clearance system for Swati Switchgears manufacturing plants and corporate offices.
            </p>
            <div className="flex items-center space-x-2 text-xs text-slate-400 bg-slate-800/80 px-3 py-2 rounded-lg border border-slate-700 w-fit">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Isolated Visitor Architecture</span>
            </div>
          </div>

          {/* Fast Navigation */}
          <div>
            <h3 className="text-white text-sm font-semibold tracking-wider uppercase mb-4">
              Website Navigation
            </h3>
            <ul className="space-y-2.5">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-400 hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/admin/form"
                  className="inline-flex items-center text-sm text-red-400 hover:text-red-300 font-bold"
                >
                  <UserPlus className="mr-1.5 w-3.5 h-3.5" />
                  <span>New Guest</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Facility Operations */}
          <div>
            <h3 className="text-white text-sm font-semibold tracking-wider uppercase mb-4">
              Facility Modules
            </h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>Digital Visitor Pass Issuance</li>
              <li>Contractor &amp; Vendor Entry Clearance</li>
              <li>Host Department Notifications</li>
              <li>Factory Acceptance Test (FAT) Check-in</li>
              <li>Facility Safety Declarations</li>
              <li>Security Gate Footfall Logs</li>
            </ul>
          </div>

          {/* Corporate Contact Info */}
          <div>
            <h3 className="text-white text-sm font-semibold tracking-wider uppercase mb-4">
              Corporate Headquarters
            </h3>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start">
                <MapPin className="w-5 h-5 text-red-400 mr-2.5 flex-shrink-0 mt-0.5" />
                <span>{SITE_CONFIG.address}</span>
              </li>
              <li className="flex items-center">
                <Phone className="w-4 h-4 text-blue-400 mr-2.5 flex-shrink-0" />
                <a href={`tel:${SITE_CONFIG.supportPhone}`} className="hover:text-white">
                  {SITE_CONFIG.supportPhone}
                </a>
              </li>
              <li className="flex items-center">
                <Mail className="w-4 h-4 text-blue-400 mr-2.5 flex-shrink-0" />
                <a href={`mailto:${SITE_CONFIG.supportEmail}`} className="hover:text-white">
                  {SITE_CONFIG.supportEmail}
                </a>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar: Copyright & Legal */}
        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 space-y-4 sm:space-y-0">
          <div>
            &copy; {new Date().getFullYear()} {SITE_CONFIG.company}. All rights reserved.
          </div>
          <div className="flex space-x-6">
            <Link href="/privacy" className="hover:text-slate-400 transition">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-slate-400 transition">
              Terms &amp; Conditions
            </Link>
            <span className="text-slate-600">swativisit.swaticrm.com</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
