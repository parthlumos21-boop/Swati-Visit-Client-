import React from "react";

interface SectionWrapperProps {
  id?: string;
  className?: string;
  children: React.ReactNode;
  bgColor?: string;
}

export default function SectionWrapper({
  id,
  className = "",
  children,
  bgColor = "bg-white",
}: SectionWrapperProps) {
  return (
    <section id={id} className="w-full px-3 sm:px-4 lg:px-6 mb-4">
      <div
        className={`max-w-[1520px] mx-auto rounded-[32px] sm:rounded-[40px] p-6 sm:p-10 lg:p-16 transition-shadow shadow-[0_2px_12px_rgba(0,0,0,0.03)] ${bgColor} ${className}`}
      >
        {children}
      </div>
    </section>
  );
}
