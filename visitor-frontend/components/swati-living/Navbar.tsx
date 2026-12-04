"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X, ExternalLink } from "lucide-react";
import { SITE_CONFIG } from "@/lib/constants";

export default function Navbar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Do not render public navbar on admin pages to allow full admin portal layout
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "Solutions", href: "#devices" },
    { label: "About", href: "#about" },
    { label: "Location", href: "#location" },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-100 transition-all">
      <div className="max-w-7xl xl:max-w-[1440px] 2xl:max-w-[1520px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
        <div className="flex items-center justify-between h-20 sm:h-24">
          
          {/* Logo with Official Emblem & Crisp Responsive Brand Text */}
          <Link href="/" className="flex items-center space-x-2.5 sm:space-x-3.5 group select-none min-w-0" aria-label="Swati Home">
            {/* Circular Emblem */}
            <div className="w-11 h-11 sm:w-12 sm:h-12 md:w-14 md:h-14 flex items-center justify-center overflow-hidden flex-shrink-0 group-hover:scale-105 transition-all">
              <Image
                src="/images/swati-emblem.png"
                alt={`${SITE_CONFIG.brandWordmark} ${SITE_CONFIG.brandSubtext} Emblem`}
                width={56}
                height={56}
                priority
                unoptimized
                className="w-full h-full object-contain filter drop-shadow-sm"
              />
            </div>

            {/* Crisp Responsive Brand Text */}
            <div className="flex flex-col justify-center min-w-0">
              <span className="text-lg sm:text-xl md:text-2xl font-black text-[#DC2626] tracking-tight leading-none">
                {SITE_CONFIG.brandWordmark}
              </span>
              <span className="text-[11px] sm:text-xs md:text-[13px] font-semibold text-slate-700 tracking-wide leading-tight mt-0.5 truncate">
                {SITE_CONFIG.brandSubtext}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links (Clean, Normal Text) */}
          <nav className="hidden md:flex items-center space-x-8 lg:space-x-10">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-normal text-slate-700 hover:text-slate-900 transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Action Button: Admin Portal (Red Theme) */}
          <div className="hidden md:flex items-center space-x-3">
            <Link
              href="/admin"
              className="inline-flex items-center px-5 py-2.5 rounded-full text-xs font-semibold text-white bg-[#EF4444] hover:bg-[#DC2626] transition shadow-sm hover:shadow active:scale-95"
            >
              <span>Admin Portal</span>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white shadow-lg px-4 pt-3 pb-6 space-y-2 animate-in fade-in duration-150">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 text-sm font-normal text-slate-700 hover:bg-slate-50 rounded-lg"
            >
              {link.label}
            </a>
          ))}
          <div className="pt-2">
            <Link
              href="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full inline-flex items-center justify-center px-4 py-2.5 rounded-full text-xs font-semibold text-white bg-[#EF4444] hover:bg-[#DC2626] transition shadow-sm"
            >
              <span>Admin Portal</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
