import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/swati-living/Navbar";
import Footer from "@/components/layout/Footer";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#1c5b59",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: "Swati | Powering Industries with Engineering Excellence",
  description: "Beautifully connected. A premium architectural and technology experience for Swati Switchgears.",
  keywords: [
    "Swati",
    "Swati Switchgears",
    "Engineering Excellence",
    "Facility Access",
    "Switchgear Panels",
    "Vadodara",
    "Ahmedabad",
  ],
  authors: [{ name: "Swati Switchgears Pvt. Ltd." }],
  creator: "Swati Switchgears Pvt. Ltd.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://swativisit.swaticrm.com"),
  icons: {
    icon: "/swati-emblem.png",
    shortcut: "/swati-emblem.png",
    apple: "/swati-emblem.png",
  },
  openGraph: {
    title: "Swati | Powering Industries with Engineering Excellence",
    description: "Beautifully connected. A premium architectural and technology experience.",
    url: process.env.NEXT_PUBLIC_SITE_URL || "https://swativisit.swaticrm.com",
    siteName: "Swati",
    locale: "en_US",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth" suppressHydrationWarning>
      <body className={`${inter.className} min-h-screen flex flex-col bg-white text-slate-900 antialiased`}>
        <Navbar />
        <main className="flex-1 w-full">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
