"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Phone, MapPin, ShieldCheck, UserPlus } from "lucide-react";
import { SITE_CONFIG, NAV_LINKS } from "@/lib/constants";

export default function Footer() {
  const pathname = usePathname();

  // Do not render public footer on admin pages to allow full admin portal layout
  if (pathname?.startsWith("/admin")) {
    return null;
  }
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-start">
          
          {/* Brand & Corporate Overview */}
          <div className="space-y-3">
            <Link href="/" className="inline-flex items-center space-x-3 select-none group" aria-label="Swati Home">
              <div className="w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center overflow-hidden flex-shrink-0 group-hover:scale-105 transition-all">
                <Image
                  src="/images/swati-emblem.png"
                  alt="Swati Switchgears Emblem"
                  width={56}
                  height={56}
                  unoptimized
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="flex flex-col justify-center">
                <span className="text-xl sm:text-2xl font-black text-white tracking-tight leading-none group-hover:text-[#EF4444] transition-colors">
                  SWATI
                </span>
                <span className="text-xs sm:text-[13px] font-semibold text-slate-300 tracking-wide uppercase leading-tight mt-1">
                  {SITE_CONFIG.company}
                </span>
              </div>
            </Link>
            <div className="flex items-center space-x-2 text-xs text-slate-400 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700 w-fit">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Isolated Visitor Architecture</span>
            </div>
          </div>

          {/* Fast Navigation */}
          <div>
            <h3 className="text-white text-sm font-semibold tracking-wider uppercase mb-3">
              Website Navigation
            </h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-xs sm:text-sm text-slate-400 hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/admin/form"
                  className="inline-flex items-center text-xs sm:text-sm text-red-400 hover:text-red-300 font-bold"
                >
                  <UserPlus className="mr-1.5 w-3.5 h-3.5" />
                  <span>New Guest</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Corporate Contact Info */}
          <div>
            <h3 className="text-white text-sm font-semibold tracking-wider uppercase mb-3">
              Corporate Headquarters
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-400">
              <li className="flex items-start">
                <MapPin className="w-4 h-4 text-red-400 mr-2.5 flex-shrink-0 mt-0.5" />
                <a
                  href={SITE_CONFIG.addressMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  {SITE_CONFIG.address}
                </a>
              </li>
              <li className="flex items-center">
                <Phone className="w-4 h-4 text-blue-400 mr-2.5 flex-shrink-0" />
                <a href={`tel:${SITE_CONFIG.supportPhone}`} className="hover:text-white">
                  {SITE_CONFIG.supportPhone}
                </a>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar: Copyright & Legal */}
        <div className="mt-6 sm:mt-8 pt-5 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 space-y-3 sm:space-y-0">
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
