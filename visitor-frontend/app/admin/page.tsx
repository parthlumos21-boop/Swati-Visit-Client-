"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Mail, Lock, Eye, EyeOff, ArrowRight, CheckCircle2, AlertCircle } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Invalid credentials. Please verify your email and password.");
      }

      // Save user session in localStorage
      localStorage.setItem("swati_auth_user", JSON.stringify(data.user));

      setSuccess(true);
      setTimeout(() => {
        router.push(data.redirectUrl || (data.user.role === "Admin" ? "/admin/dashboard" : "/admin/form"));
      }, 500);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to authenticate. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-[calc(100dvh-140px)] w-full flex flex-col justify-center items-center py-6 sm:py-12 px-3 sm:px-6 lg:px-8 bg-slate-50/60 font-sans"
      style={{
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
      }}
    >
      {/* Main Login Card */}
      <div className="w-full max-w-[420px] bg-white rounded-2xl sm:rounded-[32px] p-5 sm:p-9 shadow-[0_12px_45px_rgba(0,0,0,0.08)] border border-slate-100 text-center">
        
        {/* Centered Swati Logo & Typography Lockup */}
        <div className="flex flex-col items-center justify-center text-center select-none pt-1">
          <div className="w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center mb-3">
            <Image
              src="/images/swati-emblem.png"
              alt="Swati Switchgears (India) Pvt. Ltd. Emblem"
              width={80}
              height={80}
              priority
              unoptimized
              className="w-full h-full object-contain filter drop-shadow-xs"
            />
          </div>
          <span className="text-2xl sm:text-[28px] font-bold text-slate-900 tracking-tight leading-none font-sans">
            SWATI
          </span>
          <span className="text-[11px] sm:text-xs font-normal text-slate-500 tracking-wider uppercase leading-tight mt-1.5 font-sans">
            Switchgears (India) Pvt. Ltd.
          </span>
        </div>

        {/* Heading & Subtitle */}
        <div className="mt-6 text-center font-sans">
          <h1 className="text-[22px] sm:text-2xl font-bold text-slate-900 tracking-tight font-sans">
            Sign In to Swati
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 font-normal font-sans">
            Access your event portal & data
          </p>
        </div>

        {/* Success Alert */}
        {success && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-normal flex items-center space-x-2 animate-in fade-in font-sans">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>Authenticated successfully. Redirecting to portal...</span>
          </div>
        )}

        {/* Error Alert */}
        {errorMsg && (
          <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-[#EF4444] text-xs font-normal flex items-center space-x-2 animate-in fade-in font-sans text-left">
            <AlertCircle className="w-4 h-4 text-[#EF4444] flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Sign In Form with Swati Credentials */}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4 text-left font-sans">
          
          {/* Email Address Field */}
          <div className="space-y-1.5 font-sans">
            <label
              htmlFor="email"
              className="block text-xs font-normal text-slate-700 font-sans"
            >
              Email Address <span className="text-[#EF4444]">*</span>
            </label>
            <div className="relative rounded-[14px] overflow-hidden bg-[#F0F4FA] border border-[#DCE6F5] focus-within:border-[#EF4444] focus-within:ring-2 focus-within:ring-[#EF4444]/20 transition-all font-sans">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Mail className="w-4 h-4 text-slate-400" />
              </div>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@swatiswitchgears.com"
                className="block w-full min-h-[44px] pl-10 pr-3.5 py-2.5 sm:py-3 text-sm font-normal text-slate-800 bg-transparent focus:outline-none placeholder:text-slate-400 font-sans"
              />
            </div>
          </div>

          {/* Password Field */}
          <div className="space-y-1.5 font-sans">
            <label
              htmlFor="password"
              className="block text-xs font-normal text-slate-700 font-sans"
            >
              Password <span className="text-[#EF4444]">*</span>
            </label>
            <div className="relative rounded-[14px] overflow-hidden bg-[#F0F4FA] border border-[#DCE6F5] focus-within:border-[#EF4444] focus-within:ring-2 focus-within:ring-[#EF4444]/20 transition-all font-sans">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Lock className="w-4 h-4 text-slate-400" />
              </div>
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="block w-full min-h-[44px] pl-10 pr-11 py-2.5 sm:py-3 text-sm font-normal text-slate-800 bg-transparent focus:outline-none placeholder:text-slate-400 tracking-wider font-sans"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Sign In Button (Red Theme Pill Shape with Arrow) */}
          <div className="pt-2 font-sans">
            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center space-x-2 py-3.5 px-6 rounded-full text-sm font-semibold text-white bg-[#EF4444] hover:bg-[#DC2626] transition-all shadow-sm active:scale-[0.99] disabled:opacity-70 disabled:cursor-not-allowed font-sans"
            >
              <span className="font-sans">{loading ? "Signing in..." : "Sign In"}</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </button>
          </div>

        </form>

        {/* Bottom Horizontal Divider & Back to Home */}
        <div className="mt-8 pt-6 border-t border-slate-100 text-center font-sans">
          <Link
            href="/"
            className="inline-flex items-center space-x-1.5 text-xs font-normal text-slate-500 hover:text-[#EF4444] transition-colors font-sans"
          >
            <span>← Back to Home</span>
          </Link>
        </div>

      </div>

    </div>
  );
}
