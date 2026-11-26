"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Star, ChevronRight, Users, Loader2 } from "lucide-react";

interface ClientItem {
  id: string;
  client_name: string;
  mobile: string;
  relationship: string;
  visit_rating: number;
}

export default function RecentRegistrationsList() {
  const [clients, setClients] = useState<ClientItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadRecent() {
      try {
        const res = await fetch("/api/clients", { cache: "no-store" });
        const data = await res.json();
        if (data.success && data.clients) {
          setClients(data.clients.slice(0, 5));
        }
      } catch (err) {
        console.error("Failed to load recent clients:", err);
      } finally {
        setLoading(false);
      }
    }
    loadRecent();
  }, []);

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs font-normal">
      {/* Header with Red Accent Bar */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="flex items-center space-x-2">
          <span className="w-1 h-4 bg-[#DC2626] rounded-full" />
          <h2 className="text-sm font-normal text-slate-900 tracking-tight">
            Recent Registrations
          </h2>
        </div>
        <Link
          href="/admin/dashboard?tab=clients"
          className="text-xs font-normal text-slate-500 hover:text-[#DC2626] flex items-center space-x-1 transition-colors"
        >
          <span>View All Clients</span>
          <span>→</span>
        </Link>
      </div>

      {/* Registrations List - 100% Dynamic from PostgreSQL */}
      {loading ? (
        <div className="py-8 text-center flex items-center justify-center space-x-2 text-xs text-slate-400">
          <Loader2 className="w-4 h-4 animate-spin text-[#DC2626]" />
          <span>Loading client entries...</span>
        </div>
      ) : clients.length === 0 ? (
        <div className="py-8 text-center space-y-1.5 text-xs text-slate-400">
          <Users className="w-5 h-5 mx-auto text-slate-300" />
          <p className="text-slate-600 font-normal">No client registrations recorded yet</p>
          <p className="text-[11px] text-slate-400">New entries from the registration form will appear here automatically.</p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {clients.map((item) => {
            const initial = item.client_name ? item.client_name.charAt(0).toUpperCase() : "C";
            return (
              <div
                key={item.id}
                className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50/50 rounded-xl px-2 transition-colors"
              >
                {/* Left: Avatar + Name + Phone */}
                <div className="flex items-center space-x-3 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-[#DC2626] text-white flex items-center justify-center text-xs font-normal flex-shrink-0 shadow-2xs">
                    {initial}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-normal text-slate-900 truncate">
                      {item.client_name}
                    </div>
                    <div className="text-[11px] font-normal text-slate-400 truncate">
                      {item.mobile}
                    </div>
                  </div>
                </div>

                {/* Right: Relationship Pill + Rating + Arrow */}
                <div className="flex items-center space-x-2.5 flex-shrink-0">
                  <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full text-[11px] font-normal bg-slate-50 border border-slate-200 text-slate-600">
                    {item.relationship}
                  </span>
                  <div className="flex items-center space-x-0.5 text-xs font-normal text-amber-500">
                    <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                    <span className="text-slate-700">{item.visit_rating || 5}/5</span>
                  </div>
                  <Link href="/admin/dashboard?tab=clients" aria-label="View client details">
                    <ChevronRight className="w-4 h-4 text-slate-400 hover:text-slate-700" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
