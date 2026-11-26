import React from "react";
import Link from "next/link";

interface GreenButtonProps {
  href?: string;
  onClick?: () => void;
  children: React.ReactNode;
  className?: string;
}

export default function GreenButton({
  href,
  onClick,
  children,
  className = "",
}: GreenButtonProps) {
  const baseClasses =
    "inline-flex items-center justify-center px-7 py-3.5 rounded-[16px] text-sm font-semibold text-white bg-[#EF4444] hover:bg-[#DC2626] transition-all shadow-[0_8px_24px_rgba(239,68,68,0.35)] hover:shadow-[0_12px_28px_rgba(239,68,68,0.45)] hover:-translate-y-0.5 active:translate-y-0";

  if (href) {
    return (
      <Link href={href} className={`${baseClasses} ${className}`}>
        {children}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className={`${baseClasses} ${className}`}>
      {children}
    </button>
  );
}
