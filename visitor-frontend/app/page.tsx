import React from "react";
import HeroSection from "@/components/swati-living/HeroSection";
import DeviceCarousel from "@/components/swati-living/DeviceCarousel";
import AboutSection from "@/components/swati-living/AboutSection";
import LocationSection from "@/components/swati-living/LocationSection";
import CtaBox from "@/components/swati-living/CtaBox";

export default function HomePage() {
  return (
    <>
      {/* 1. Hero Section with Pure CSS Phone Mockup, Floating Chips, Watermark & Curved Line */}
      <HeroSection />

      {/* 2. Choose Your Devices Horizontal Scroll-Snap Carousel */}
      <DeviceCarousel />

      {/* 3. About SWATI */}
      <AboutSection />

      {/* 4. Visit Our Experience Center & Map */}
      <LocationSection />

      {/* 5. Dark CTA Box */}
      <CtaBox />
    </>
  );
}
