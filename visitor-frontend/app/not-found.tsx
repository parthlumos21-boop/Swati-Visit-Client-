import React from "react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
      <h1 className="text-6xl font-black text-[#1B1E27]">404</h1>
      <h2 className="text-xl font-bold text-slate-700 mt-2">Page Not Found</h2>
      <p className="text-sm text-slate-500 mt-2 max-w-md">
        The requested page does not exist or has been relocated.
      </p>
      <Link
        href="/"
        className="mt-6 px-6 py-3 rounded-full text-xs font-bold text-white bg-[#1B1E27] hover:bg-slate-800 transition"
      >
        Return to Home
      </Link>
    </div>
  );
}
