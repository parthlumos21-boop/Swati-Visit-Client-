import React from "react";
import { Layers, BellRing, CheckCircle2, Factory } from "lucide-react";

export default function WorkflowSection() {
  const steps = [
    {
      step: "01",
      title: "Guest Registration",
      desc: "Visitors, contractors, and auditors register contact information, host department, and expected visit duration.",
      icon: Layers,
    },
    {
      step: "02",
      title: "Host Department Alert",
      desc: "Security desk alerts the host engineer or manager instantly via real-time notifications for clearance.",
      icon: BellRing,
    },
    {
      step: "03",
      title: "Digital Pass Issuance",
      desc: "Generate an official digital pass with safety protocols, PPE declarations, and automated logging.",
      icon: CheckCircle2,
    },
    {
      step: "04",
      title: "Audited Exit Clearance",
      desc: "Timestamped exit check-out maintains an accurate real-time facility headcount for industrial safety compliance.",
      icon: Factory,
    },
  ];

  return (
    <section className="py-16 sm:py-24 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-blue-900 bg-blue-50 border border-blue-200 px-3 py-1 rounded-full">
            Security Gate Protocol
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-3 tracking-tight">
            How Swati Visitor Secures Plant &amp; Facility Access
          </h2>
          <p className="text-base text-slate-600 mt-3">
            A battle-tested 4-step workflow that ensures 100% compliance, zero paper waste, and rapid entry clearance.
          </p>
        </div>

        {/* Responsive Process Steps */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {steps.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="relative bg-slate-50/70 rounded-2xl p-6 border border-slate-200 hover:border-blue-400 transition"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="text-2xl font-black text-blue-900 font-mono">
                    {item.step}
                  </span>
                  <div className="p-2.5 rounded-lg bg-blue-100/80 text-blue-900">
                    <Icon className="w-5 h-5" />
                  </div>
                </div>

                <h3 className="text-lg font-bold text-slate-900 mb-2">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
