"use client";

import React, { useEffect, useMemo, useState } from "react";

interface ClientAnalyticsRow {
  id: string;
  relationship?: string;
  interests?: string | string[];
}

const RELATIONSHIP_BUCKETS = [
  { key: "existing", name: "Existing Customers", color: "#DC2626" },
  { key: "potential", name: "Potential Customers", color: "#2563EB" },
  { key: "builder", name: "Builders / Developers", color: "#9333EA" },
  { key: "designer", name: "Interior Designers", color: "#F59E0B" },
  { key: "other", name: "Other Categories", color: "#10B981" },
] as const;

const INTEREST_BAR_COLORS = ["bg-[#DC2626]", "bg-teal-600"] as const;
const DONUT_RADIUS = 38;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

function classifyRelationship(raw?: string): (typeof RELATIONSHIP_BUCKETS)[number]["key"] {
  const val = (raw || "").trim().toLowerCase();
  if (val.includes("existing")) return "existing";
  if (val.includes("potential")) return "potential";
  if (val.includes("builder") || val.includes("developer")) return "builder";
  if (val.includes("interior") || val.includes("architect")) return "designer";
  return "other";
}

export default function BottomAnalyticsPanels() {
  const [clients, setClients] = useState<ClientAnalyticsRow[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function fetchClients() {
      try {
        const res = await fetch("/api/clients", { cache: "no-store" });
        if (res.ok) {
          const json = await res.json();
          const list = Array.isArray(json) ? json : json.clients || [];
          if (Array.isArray(list)) {
            setClients(list);
          }
        }
      } catch (err) {
        console.error("Failed to fetch analytics clients:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchClients();
  }, []);

  const totalGuests = clients.length;

  // Dynamically aggregate guest interests from PostgreSQL rows
  const interests = useMemo(() => {
    if (totalGuests === 0) return [];
    const counts = new Map<string, { label: string; count: number }>();

    for (const client of clients) {
      const rawList = Array.isArray(client.interests)
        ? client.interests
        : typeof client.interests === "string"
        ? client.interests.split(",")
        : [];

      const seenForClient = new Set<string>();
      for (const rawItem of rawList) {
        const trimmed = String(rawItem).trim();
        if (!trimmed) continue;
        const normalized = trimmed.toLowerCase();
        if (seenForClient.has(normalized)) continue;
        seenForClient.add(normalized);

        const existing = counts.get(normalized);
        if (existing) {
          existing.count += 1;
        } else {
          counts.set(normalized, { label: trimmed, count: 1 });
        }
      }
    }

    return Array.from(counts.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 6)
      .map((entry, idx) => ({
        name: entry.label,
        count: entry.count,
        percentage: Math.round((entry.count / totalGuests) * 100),
        color: INTEREST_BAR_COLORS[idx % INTEREST_BAR_COLORS.length],
      }));
  }, [clients, totalGuests]);

  // Dynamically aggregate relationship breakdown & donut segments
  const { relationships, donutSegments } = useMemo(() => {
    const bucketCounts: Record<string, number> = {
      existing: 0,
      potential: 0,
      builder: 0,
      designer: 0,
      other: 0,
    };

    for (const client of clients) {
      const key = classifyRelationship(client.relationship);
      bucketCounts[key] += 1;
    }

    const items = RELATIONSHIP_BUCKETS.map((bucket) => {
      const count = bucketCounts[bucket.key] || 0;
      const percentage = totalGuests > 0 ? Math.round((count / totalGuests) * 100) : 0;
      return {
        name: bucket.name,
        count,
        percentage,
        color: bucket.color,
      };
    });

    let cumulativeRatio = 0;
    const segments =
      totalGuests > 0
        ? items
            .filter((item) => item.count > 0)
            .map((item) => {
              const ratio = item.count / totalGuests;
              const startAngle = cumulativeRatio * 360;
              cumulativeRatio += ratio;
              return {
                name: item.name,
                color: item.color,
                dashOffset: DONUT_CIRCUMFERENCE * (1 - ratio),
                rotateAngle: startAngle,
              };
            })
        : [];

    return { relationships: items, donutSegments: segments };
  }, [clients, totalGuests]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 font-normal">
      {/* Panel 1: Guest Interests */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-2xs">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center space-x-2">
            <span className="w-1 h-4 bg-[#DC2626] rounded-full" />
            <h2 className="text-sm font-normal text-slate-900 tracking-tight">
              Guest Interests
            </h2>
          </div>
          {!loading && (
            <span className="text-[11px] text-slate-400">
              {totalGuests} {totalGuests === 1 ? "Guest" : "Guests"}
            </span>
          )}
        </div>

        <div className="mt-4 space-y-4">
          {loading ? (
            <div className="py-8 text-center text-xs text-slate-400">
              Loading guest interests...
            </div>
          ) : interests.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">
              No guest interests recorded yet.
            </div>
          ) : (
            interests.map((item) => (
              <div key={item.name} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs font-normal">
                  <span className="text-slate-700 truncate">{item.name}</span>
                  <span className="text-slate-400 flex-shrink-0">
                    {item.percentage}% ({item.count})
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    style={{ width: `${Math.min(item.percentage, 100)}%` }}
                    className={`h-full rounded-full ${item.color} transition-all duration-500`}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Panel 2: Relationship Overview Donut */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-2xs">
        <div className="flex items-center space-x-2 pb-4 border-b border-slate-100">
          <span className="w-1 h-4 bg-[#DC2626] rounded-full" />
          <h2 className="text-sm font-normal text-slate-900 tracking-tight">
            Relationship Overview
          </h2>
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs text-slate-400">
            Loading relationship breakdown...
          </div>
        ) : (
          <div className="mt-4 flex flex-col sm:flex-row items-center justify-center gap-6">
            {/* Dynamic Donut SVG Ring */}
            <div className="relative w-32 h-32 flex items-center justify-center flex-shrink-0">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r={DONUT_RADIUS}
                  stroke="#F1F5F9"
                  strokeWidth="12"
                  fill="none"
                />
                {donutSegments.map((seg) => (
                  <circle
                    key={seg.name}
                    cx="50"
                    cy="50"
                    r={DONUT_RADIUS}
                    stroke={seg.color}
                    strokeWidth="12"
                    strokeDasharray={DONUT_CIRCUMFERENCE}
                    strokeDashoffset={seg.dashOffset}
                    transform={`rotate(${seg.rotateAngle} 50 50)`}
                    fill="none"
                  />
                ))}
              </svg>

              {/* Inner Center Label */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-xl font-normal text-slate-900 leading-none">
                  {totalGuests}
                </span>
                <span className="text-[10px] font-normal text-slate-400 mt-1">
                  {totalGuests === 1 ? "Guest" : "Guests"}
                </span>
              </div>
            </div>

            {/* Legend Items */}
            <div className="space-y-2 flex-1 w-full text-xs font-normal">
              {relationships.map((rel) => (
                <div key={rel.name} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                      style={{ backgroundColor: rel.color }}
                    />
                    <span className="text-slate-600 truncate">{rel.name}</span>
                  </div>
                  <div className="pl-2 flex-shrink-0 text-slate-500">
                    <span>{rel.count}</span>
                    <span className="text-[11px] text-slate-400 ml-1">({rel.percentage}%)</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
