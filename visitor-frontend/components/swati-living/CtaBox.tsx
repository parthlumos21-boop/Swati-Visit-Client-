import React from "react";
import GreenButton from "./GreenButton";
import { SWATI_CONTENT } from "@/lib/swati-content";

export default function CtaBox() {
  const { cta } = SWATI_CONTENT;

  return (
    <section className="w-full px-3 sm:px-4 lg:px-6 mb-6">
      <div className="max-w-[1520px] mx-auto rounded-[32px] sm:rounded-[40px] bg-[#1B1E27] p-8 sm:p-12 lg:p-16 text-white flex flex-col md:flex-row items-center justify-between gap-8 shadow-[0_16px_40px_rgba(27,30,39,0.18)]">
        
        {/* Left Headline & Subtext */}
        <div className="space-y-3 max-w-2xl text-center md:text-left">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight text-white">
            {cta.heading}
          </h2>
          <p className="text-base sm:text-lg text-slate-400 font-normal">
            {cta.subtext}
          </p>
        </div>

        {/* Right Green Button */}
        <div className="flex-shrink-0">
          <GreenButton href={cta.buttonHref} className="text-base px-8 py-4">
            {cta.buttonText}
          </GreenButton>
        </div>

      </div>
    </section>
  );
}
