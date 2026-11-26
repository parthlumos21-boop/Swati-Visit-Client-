"use client";

import React, { useState, useEffect } from "react";
import { 
  X, 
  Check, 
  RotateCcw, 
  BarChart3, 
  Users, 
  Briefcase, 
  CheckSquare, 
  Activity, 
  ShieldCheck,
  Building2,
  Sparkles
} from "lucide-react";

export interface WidgetConfig {
  kpiCards: boolean;
  mainChart: boolean;
  conversionRing: boolean;
  activeUsers: boolean;
  upcomingTasks: boolean;
  recordsTable: boolean;
  gateStatus: boolean;
}

interface AddWidgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: WidgetConfig;
  onSaveConfig: (newConfig: WidgetConfig) => void;
}

export default function AddWidgetModal({
  isOpen,
  onClose,
  config,
  onSaveConfig,
}: AddWidgetModalProps) {
  const [localConfig, setLocalConfig] = useState<WidgetConfig>(config);

  useEffect(() => {
    setLocalConfig(config);
  }, [config, isOpen]);

  if (!isOpen) return null;

  const widgetDefinitions = [
    {
      key: "kpiCards" as const,
      name: "6-Metric KPI Stat Cards",
      description: "Summary indicators for Total Accounts, Active Passes, Deals, and Visitor Satisfaction.",
      icon: BarChart3,
    },
    {
      key: "mainChart" as const,
      name: "Account & Deal Trajectory Chart",
      description: "Multi-series weekly & monthly trajectory comparison chart with interactive tooltips.",
      icon: Activity,
    },
    {
      key: "conversionRing" as const,
      name: "Conversion Rate Circle",
      description: "Circular SVG progress ring visualizing inquiry-to-deal conversion performance.",
      icon: Sparkles,
    },
    {
      key: "activeUsers" as const,
      name: "Most Active Team Members",
      description: "Real-time activity points and presence status for engineering and sales teams.",
      icon: Users,
    },
    {
      key: "upcomingTasks" as const,
      name: "Upcoming Action Tasks",
      description: "Urgent engineering reviews, drawing follow-ups, and checklist actions.",
      icon: CheckSquare,
    },
    {
      key: "recordsTable" as const,
      name: "Recent Records & Deals Table",
      description: "Tabbed data table for accounts, guests, and deals with search and pagination.",
      icon: Briefcase,
    },
  ];

  const handleToggle = (key: keyof WidgetConfig) => {
    setLocalConfig((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleReset = () => {
    const defaultConfig: WidgetConfig = {
      kpiCards: true,
      mainChart: true,
      conversionRing: true,
      activeUsers: true,
      upcomingTasks: true,
      recordsTable: true,
      gateStatus: true,
    };
    setLocalConfig(defaultConfig);
  };

  const handleSave = () => {
    onSaveConfig(localConfig);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity" 
        onClick={onClose} 
      />

      <div className="min-h-full flex items-center justify-center p-4 sm:p-6">
        <div className="relative bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
          
          {/* Modal Header */}
          <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center border border-red-100">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                  Customize Dashboard Widgets
                </h3>
                <p className="text-xs text-slate-500">
                  Select and arrange widgets visible on your Swati CRM dashboard.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Widget Toggle List */}
          <div className="p-5 sm:p-6 space-y-3 max-h-[60vh] overflow-y-auto">
            {widgetDefinitions.map((item) => {
              const Icon = item.icon;
              const isEnabled = localConfig[item.key];

              return (
                <div
                  key={item.key}
                  onClick={() => handleToggle(item.key)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    isEnabled
                      ? "bg-red-50/40 border-red-200 shadow-2xs"
                      : "bg-white border-slate-200 hover:border-slate-300 opacity-60"
                  }`}
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors ${
                        isEnabled
                          ? "bg-red-600 text-white"
                          : "bg-slate-100 text-slate-400"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900">{item.name}</div>
                      <div className="text-[11px] text-slate-500 line-clamp-1">
                        {item.description}
                      </div>
                    </div>
                  </div>

                  {/* Toggle switch in Swati Red */}
                  <div
                    className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors flex-shrink-0 ${
                      isEnabled ? "bg-red-600 justify-end" : "bg-slate-200 justify-start"
                    }`}
                  >
                    <div className="bg-white w-4 h-4 rounded-full shadow-md" />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Modal Footer */}
          <div className="p-4 sm:p-5 border-t border-slate-100 bg-slate-50/70 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Default</span>
            </button>

            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="inline-flex items-center space-x-1.5 px-5 py-2 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-700 active:scale-95 shadow-xs transition-all"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Save Dashboard</span>
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
