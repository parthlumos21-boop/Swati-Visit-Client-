"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { QRCodeCanvas } from "qrcode.react";
import { Download, Printer, X } from "lucide-react";
import { VISITOR_QR_CONFIG } from "@/lib/constants";

interface VisitorFormQrCardProps {
  onClose?: () => void;
}

export default function VisitorFormQrCard({ onClose }: VisitorFormQrCardProps) {
  const [formUrl, setFormUrl] = useState<string>("");
  const qrWrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const baseUrl =
      typeof window !== "undefined"
        ? window.location.origin
        : process.env.NEXT_PUBLIC_SITE_URL || "";
    setFormUrl(`${baseUrl}${VISITOR_QR_CONFIG.targetPath}`);
  }, []);

  useEffect(() => {
    if (!onClose) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handleDownloadPng = () => {
    const sourceCanvas = qrWrapperRef.current?.querySelector("canvas");
    if (!sourceCanvas) return;

    const exportCanvas = document.createElement("canvas");
    const width = 720;
    const height = 860;
    exportCanvas.width = width;
    exportCanvas.height = height;
    const ctx = exportCanvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 4;
    ctx.strokeRect(16, 16, width - 32, height - 32);

    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 28px -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(VISITOR_QR_CONFIG.companyName, width / 2, 84);

    ctx.fillStyle = "#64748b";
    ctx.font = "18px -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif";
    ctx.fillText(VISITOR_QR_CONFIG.title, width / 2, 120);

    const qrSize = 520;
    ctx.drawImage(sourceCanvas, (width - qrSize) / 2, 165, qrSize, qrSize);

    ctx.fillStyle = "#dc2626";
    ctx.font = "bold 18px -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif";
    ctx.fillText(VISITOR_QR_CONFIG.subtitle, width / 2, 760, width - 80);

    const link = document.createElement("a");
    link.download = VISITOR_QR_CONFIG.downloadFileName;
    link.href = exportCanvas.toDataURL("image/png");
    link.click();
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150 print:static print:bg-white print:p-0"
      onClick={(e) => {
        if (e.target === e.currentTarget && onClose) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={VISITOR_QR_CONFIG.title}
    >
      <div className="relative bg-white rounded-2xl sm:rounded-3xl max-w-md w-full max-h-[90dvh] overflow-y-auto p-4 sm:p-8 border border-slate-200 shadow-2xl text-center space-y-4 sm:space-y-5 animate-in zoom-in-95 duration-150 font-normal print:shadow-none print:border-none">
        {/* Top-Right Close Button */}
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close QR popup"
            className="absolute top-3 right-3 sm:top-4 sm:right-4 p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors print:hidden"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {/* Swati Logo & Company Name */}
        <div className="flex flex-col items-center space-y-2 pt-1">
          <div className="w-14 h-14 sm:w-20 sm:h-20 relative flex items-center justify-center">
            <Image
              src={VISITOR_QR_CONFIG.logoSrc}
              alt={VISITOR_QR_CONFIG.logoAlt}
              width={80}
              height={80}
              priority
              unoptimized
              className="w-full h-full object-contain"
            />
          </div>
          <div className="space-y-1 px-2 sm:px-4">
            <h2 className="text-sm sm:text-lg font-semibold text-slate-900 tracking-tight">
              {VISITOR_QR_CONFIG.companyName}
            </h2>
            <p className="text-xs text-slate-500 font-normal">
              {VISITOR_QR_CONFIG.title}
            </p>
          </div>
        </div>

        {/* Scannable QR Code with Centered Swati Logo */}
        <div
          ref={qrWrapperRef}
          className="inline-flex items-center justify-center p-3 sm:p-5 bg-slate-50 rounded-2xl border border-slate-200/80 mx-auto max-w-full"
        >
          {formUrl ? (
            <QRCodeCanvas
              value={formUrl}
              size={240}
              level="H"
              includeMargin
              bgColor="#ffffff"
              fgColor="#0f172a"
              imageSettings={{
                src: VISITOR_QR_CONFIG.logoSrc,
                height: 48,
                width: 48,
                excavate: true,
              }}
              className="w-[180px] h-[180px] sm:w-[240px] sm:h-[240px] max-w-full"
            />
          ) : (
            <div className="w-[180px] h-[180px] sm:w-[240px] sm:h-[240px] flex items-center justify-center text-xs text-slate-400">
              Generating QR...
            </div>
          )}
        </div>

        <p className="text-[11px] sm:text-xs text-slate-500 px-2">
          {VISITOR_QR_CONFIG.subtitle}
        </p>

        {/* Responsive Action Buttons (Download PNG & Print QR only) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 print:hidden">
          <button
            type="button"
            onClick={handleDownloadPng}
            className="inline-flex items-center justify-center space-x-1.5 min-h-[42px] px-4 py-2 rounded-xl bg-[#DC2626] text-white hover:bg-[#B91C1C] text-xs font-normal transition-colors shadow-2xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{VISITOR_QR_CONFIG.downloadLabel}</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center justify-center space-x-1.5 min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs font-normal transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{VISITOR_QR_CONFIG.printLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
