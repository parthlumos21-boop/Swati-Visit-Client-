"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X, ExternalLink, UserPlus } from "lucide-react";
import { NAV_LINKS, SITE_CONFIG } from "@/lib/constants";

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Swati Brand Logo with Official Emblem & Link */}
          <Link href="/" className="flex items-center space-x-3 group select-none" aria-label="Swati Home">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white shadow-sm border border-slate-200/90 flex items-center justify-center p-0.5 overflow-hidden flex-shrink-0 group-hover:scale-105 transition-all">
              <Image
                src="/images/swati-emblem.png"
                alt="Swati Switchgears (India) Pvt. Ltd. Emblem"
                width={56}
                height={56}
                priority
                unoptimized
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex items-center min-w-0">
              <Image
                src="/images/swati-official-logo.png"
                alt="Swati Switchgears (India) Pvt. Ltd."
                width={200}
                height={65}
                priority
                unoptimized
                className="h-10 sm:h-12 md:h-14 w-auto object-contain"
              />
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-1 xl:space-x-2">
            {NAV_LINKS.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3 py-2 rounded-lg text-sm font-semibold transition-colors duration-150 ${
                    isActive
                      ? "text-blue-900 bg-blue-50 font-bold"
                      : "text-slate-700 hover:text-blue-900 hover:bg-slate-50"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Action Buttons: Portal Login & NEW GUEST (Replacing Book Demo) */}
          <div className="hidden lg:flex items-center space-x-3">
            <a
              href={SITE_CONFIG.crmLoginUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-4 py-2 border border-slate-300 rounded-lg text-sm font-semibold text-slate-700 bg-white hover:bg-slate-50 hover:border-slate-400 transition shadow-sm"
            >
              <span>Portal Login</span>
              <ExternalLink className="ml-1.5 w-4 h-4 text-slate-500" />
            </a>

            {/* NEW GUEST BUTTON - Directly opens /admin/form */}
            <Link
              href="/admin/form"
              className="inline-flex items-center px-4 py-2 rounded-lg text-sm font-bold text-white bg-red-600 hover:bg-red-700 transition shadow-sm hover:shadow"
            >
              <UserPlus className="mr-1.5 w-4 h-4" />
              <span>New Guest</span>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex lg:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2.5 rounded-lg text-slate-700 hover:text-blue-900 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white shadow-xl">
          <div className="px-4 pt-3 pb-6 space-y-2">
            {NAV_LINKS.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block px-4 py-3 rounded-lg text-base font-medium transition ${
                    isActive
                      ? "text-blue-900 bg-blue-50 font-bold"
                      : "text-slate-800 hover:bg-slate-50"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}

            <div className="pt-4 border-t border-slate-100 flex flex-col space-y-3">
              <a
                href={SITE_CONFIG.crmLoginUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center px-4 py-3 border border-slate-300 rounded-lg text-base font-semibold text-slate-700 bg-white"
              >
                <span>Portal Login</span>
                <ExternalLink className="ml-2 w-4 h-4 text-slate-500" />
              </a>

              {/* Mobile NEW GUEST BUTTON */}
              <Link
                href="/admin/form"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full flex items-center justify-center px-4 py-3 rounded-lg text-base font-bold text-white bg-red-600 hover:bg-red-700 text-center shadow"
              >
                <UserPlus className="mr-2 w-5 h-5" />
                <span>New Guest</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
