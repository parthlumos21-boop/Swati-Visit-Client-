"use client";

import React, { useState, useEffect, useRef } from "react";
import { ChevronDownIcon, QrIcon } from "./InlineIcons";

interface QrDropdownProps {
  buttonText: string;
}

export default function QrDropdown({ buttonText }: QrDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
        setShowQrModal(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-haspopup="true"
        aria-expanded={isOpen}
        className="inline-flex items-center justify-center px-6 py-3.5 rounded-[16px] text-sm font-semibold text-[#1B1E27] bg-white border border-slate-200 hover:bg-slate-50 transition-all shadow-[0_2px_8px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-[#2ED47A]"
      >
        <span>{buttonText}</span>
        <ChevronDownIcon
          className={`w-4 h-4 text-[#5C6370] ml-2 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Accessible Dropdown Menu */}
      {isOpen && (
        <div
          role="menu"
          className="absolute left-0 mt-2 w-56 rounded-[16px] bg-white border border-slate-100 shadow-[0_12px_36px_rgba(0,0,0,0.08)] py-2 z-50 animate-in fade-in zoom-in-95 duration-150"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setIsOpen(false);
              setShowQrModal(true);
            }}
            className="w-full text-left px-4 py-2.5 text-xs font-semibold text-[#1B1E27] hover:bg-slate-50 flex items-center space-x-2 transition"
          >
            <QrIcon className="w-4 h-4 text-[#2ED47A]" />
            <span>View QR code</span>
          </button>

          <a
            href="/qr-code-sample.svg"
            download="Swati-Permanent-QR.svg"
            role="menuitem"
            onClick={() => setIsOpen(false)}
            className="w-full text-left px-4 py-2.5 text-xs font-semibold text-[#1B1E27] hover:bg-slate-50 flex items-center space-x-2 transition"
          >
            <span className="w-4 h-4 flex items-center justify-center text-[#2ED47A] font-bold">↓</span>
            <span>Download QR code</span>
          </a>
        </div>
      )}

      {/* Modal View QR */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[28px] p-6 sm:p-8 max-w-sm w-full text-center shadow-2xl relative">
            <h3 className="text-lg font-bold text-[#1B1E27]">Swati Permanent QR</h3>
            <p className="text-xs text-[#5C6370] mt-1 mb-4">
              Permanent visitor pass & facility access
            </p>
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 inline-block mb-4">
              <img
                src="/qr-code-sample.svg"
                alt="Swati Permanent QR Code"
                className="w-44 h-44 mx-auto"
              />
            </div>
            <div>
              <button
                type="button"
                onClick={() => setShowQrModal(false)}
                className="w-full py-2.5 rounded-[12px] text-xs font-bold text-white bg-[#1B1E27] hover:bg-slate-800 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
