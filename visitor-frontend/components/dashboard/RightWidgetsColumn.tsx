"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  TrendingUp, 
  Users, 
  CheckSquare, 
  Clock, 
  ShieldCheck, 
  Building2, 
  ChevronRight,
  CheckCircle2,
  AlertCircle
} from "lucide-react";

interface RightWidgetsColumnProps {
  userRole?: "admin" | "user";
}

export default function RightWidgetsColumn({
  userRole = "admin",
}: RightWidgetsColumnProps) {
  // Conversion Rate details
  const conversionRate = 78.4;
  const totalDeals = 328;
  const convertedDeals = 257;

  // Active Team members
  const teamMembers = [
    { name: "Keval Patel", role: "Plant Operations Lead", activities: 142, status: "online", avatar: "KP" },
    { name: "Rahul Shah", role: "Sales & Estimation", activities: 118, status: "online", avatar: "RS" },
    { name: "Priya Mehta", role: "Client Relationship", activities: 96, status: "away", avatar: "PM" },
    { name: "Anand Verma", role: "Technical Security", activities: 84, status: "offline", avatar: "AV" },
  ];

  // Upcoming Tasks with toggle state
  const [tasks, setTasks] = useState([
    { id: 1, title: "Issue VIP Gate Pass for L&T Engineers", due: "11:30 AM", priority: "urgent", done: false },
    { id: 2, title: "Review Quotation #SW-8492 (Solar Substation)", due: "02:00 PM", priority: "high", done: false },
    { id: 3, title: "Follow up with Zydus Architect regarding drawings", due: "04:30 PM", priority: "normal", done: true },
    { id: 4, title: "Audit Changodar Gate 1 Security Pass Log", due: "Tomorrow", priority: "normal", done: false },
  ]);

  const toggleTask = (id: number) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
  };

  return (
    <div className="space-y-6">
      
      {/* Widget 1: Circular Conversion Rate Ring (Swati Red Stroke) */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-2xs">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Conversion Trajectory</h3>
            <p className="text-[11px] text-slate-500">Inquiries to verified clients</p>
          </div>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
            Top Tier
          </span>
        </div>

        <div className="py-4 flex items-center justify-center gap-6">
          {/* Circular SVG Ring */}
          <div className="relative w-28 h-28 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="40"
                className="stroke-slate-100"
                strokeWidth="10"
                fill="none"
              />
              <circle
                cx="50"
                cy="50"
                r="40"
                stroke="#DC2626"
                strokeWidth="10"
                strokeDasharray="251.2"
                strokeDashoffset={251.2 - (251.2 * conversionRate) / 100}
                strokeLinecap="round"
                fill="none"
                className="transition-all duration-1000"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xl font-black text-slate-900">{conversionRate}%</span>
              <span className="text-[9px] font-semibold text-slate-400 uppercase tracking-wider">Converted</span>
            </div>
          </div>

          {/* Breakdown Stats */}
          <div className="space-y-2 text-xs">
            <div>
              <div className="text-[10px] text-slate-400 font-semibold uppercase">Total Inquiries</div>
              <div className="text-sm font-bold text-slate-800">{totalDeals}</div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400 font-semibold uppercase">Converted</div>
              <div className="text-sm font-bold text-red-600">{convertedDeals}</div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400 font-semibold uppercase">Pending</div>
              <div className="text-sm font-bold text-amber-600">{totalDeals - convertedDeals}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Widget 2: Most Active Team Members */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-2xs">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center space-x-2">
            <Users className="w-4 h-4 text-red-600" />
            <h3 className="text-sm font-bold text-slate-900">Active Team Members</h3>
          </div>
          <span className="text-[10px] font-bold text-slate-400">Weekly Log</span>
        </div>

        <div className="mt-3 divide-y divide-slate-100">
          {teamMembers.map((member) => (
            <div key={member.name} className="py-2.5 flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="relative">
                  <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center border border-slate-200">
                    {member.avatar}
                  </div>
                  <span
                    className={`absolute bottom-0 right-0 w-2 h-2 rounded-full ring-2 ring-white ${
                      member.status === "online"
                        ? "bg-emerald-500"
                        : member.status === "away"
                        ? "bg-amber-500"
                        : "bg-slate-300"
                    }`}
                  />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-800">{member.name}</div>
                  <div className="text-[10px] text-slate-400">{member.role}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs font-black text-slate-900">{member.activities}</div>
                <div className="text-[9px] text-slate-400">Actions</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Widget 3: Upcoming Tasks & Follow-ups */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-2xs">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center space-x-2">
            <CheckSquare className="w-4 h-4 text-red-600" />
            <h3 className="text-sm font-bold text-slate-900">Action Items &amp; Tasks</h3>
          </div>
          <Link
            href="/admin/form"
            className="text-[10px] font-bold text-red-600 hover:text-red-700 transition-colors"
          >
            + New Action
          </Link>
        </div>

        <div className="mt-3 space-y-2">
          {tasks.map((task) => (
            <div
              key={task.id}
              onClick={() => toggleTask(task.id)}
              className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-start space-x-2.5 ${
                task.done
                  ? "bg-slate-50 border-slate-200/60 opacity-60"
                  : "bg-white border-slate-200 hover:border-red-200 hover:bg-red-50/20"
              }`}
            >
              <input
                type="checkbox"
                checked={task.done}
                onChange={() => {}}
                className="mt-0.5 rounded text-red-600 focus:ring-red-500 cursor-pointer"
              />
              <div className="flex-1 min-w-0">
                <p className={`text-xs font-medium leading-snug ${task.done ? "line-through text-slate-400" : "text-slate-800"}`}>
                  {task.title}
                </p>
                <div className="flex items-center space-x-2 mt-1">
                  <span className="text-[10px] text-slate-400 font-semibold">{task.due}</span>
                  <span
                    className={`text-[9px] px-1.5 py-0.2 rounded font-bold uppercase tracking-wider ${
                      task.priority === "urgent"
                        ? "bg-red-50 text-red-700"
                        : task.priority === "high"
                        ? "bg-amber-50 text-amber-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {task.priority}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Widget 4: Changodar Industrial Campus Gate Status */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-5 shadow-sm border border-slate-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Building2 className="w-4 h-4 text-red-400" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Gate Access Desk
            </h4>
          </div>
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        </div>
        <p className="text-xs text-slate-300 mt-2 font-normal">
          Changodar Unit #36 gate verification terminal active. 42 guest passes logged today.
        </p>
        <div className="mt-4 pt-3 border-t border-slate-700/60 flex items-center justify-between">
          <Link
            href="/admin/form"
            className="text-xs font-bold text-red-400 hover:text-red-300 inline-flex items-center space-x-1 transition-colors"
          >
            <span>Issue Guest Pass</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
          <span className="text-[10px] text-slate-400 font-mono">Terminal #01</span>
        </div>
      </div>

    </div>
  );
}
