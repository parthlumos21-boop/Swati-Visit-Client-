"use client";

import React from "react";
import { Navigation } from "lucide-react";

interface InteractiveMapProps {
  coordinates: {
    lat: number;
    lng: number;
  };
  companyName: string;
  address: string;
  googleMapsUrl: string;
  contactUrl?: string;
}

export default function InteractiveMap({
  coordinates,
  companyName,
  address,
  googleMapsUrl,
  contactUrl = "/admin/form",
}: InteractiveMapProps) {
  // Official Live Google Maps Embed for Swati Switchgears Changodar
  const embedUrl = `https://maps.google.com/maps?q=Swati+Switchgears+Changodar&t=m&z=15&ie=UTF8&iwloc=&output=embed`;

  return (
    <div className="relative w-full h-full select-none bg-[#1C1D26] overflow-hidden">
      {/* Live Google Maps Frame with real Swati Switchgears Changodar pin & surrounding roads */}
      <iframe
        title="Swati Switchgears Changodar Live GPS Map"
        src={embedUrl}
        width="100%"
        height="100%"
        style={{ border: 0 }}
        allowFullScreen
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="w-full h-full border-0 filter contrast-[1.02] brightness-[0.98]"
      />

      {/* Bottom-Left Live GPS Coordinates Pill Badge */}
      <div className="absolute bottom-3 left-3 sm:bottom-5 sm:left-5 z-20 flex items-center space-x-2 px-3 sm:px-3.5 py-1.5 rounded-full bg-[#0B111E]/90 text-white backdrop-blur-md border border-slate-700/70 text-[10.5px] sm:text-xs font-mono shadow-md select-none pointer-events-none">
        <span className="w-2 h-2 rounded-full bg-[#EF4444] animate-pulse" />
        <span className="font-medium text-slate-200 tracking-wider">
          {coordinates.lat}° N, {coordinates.lng}° E · Changodar
        </span>
      </div>

      {/* Bottom-Right Live Map Shortcut */}
      <a
        href={googleMapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Get Directions on Google Maps"
        title="Get Directions"
        className="absolute bottom-3 right-3 sm:bottom-5 sm:right-5 z-20 flex items-center space-x-1.5 px-3 py-1.5 sm:py-2 rounded-xl bg-[#0B111E]/90 text-white hover:bg-slate-800 transition-all backdrop-blur-md border border-slate-700/70 text-[11px] sm:text-xs font-semibold shadow-md active:scale-95"
      >
        <span>Get Directions</span>
        <Navigation className="w-3.5 h-3.5 text-[#EF4444]" />
      </a>
    </div>
  );
}
