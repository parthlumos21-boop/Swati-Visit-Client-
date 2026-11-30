import React from "react";
import { SITE_CONFIG } from "@/lib/constants";

export const metadata = {
  title: "Privacy Policy | Swati CRM",
  description: "Privacy policy for Swati CRM visitor portal.",
};

export default function PrivacyPage() {
  return (
    <div className="py-12 sm:py-20 bg-white min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-4">
          Privacy Policy
        </h1>
        <p className="text-xs text-slate-500 mb-8">
          Last Updated: November 2026 &bull; {SITE_CONFIG.name}
        </p>

        <div className="prose prose-slate max-w-none text-slate-700 space-y-6 text-sm leading-relaxed">
          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-2">1. Introduction</h2>
            <p>
              {SITE_CONFIG.company} (&ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;us&rdquo;) operates the public visitor website at <code>https://swativisit.swaticrm.com</code>. This Privacy Policy informs visitors of our policies regarding the collection, use, and disclosure of personal data when you use our Service and the choices you have associated with that data.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-2">2. Information Collection</h2>
            <p>
              When submitting inquiries or demo requests, we collect personal and corporate details such as your name, corporate email address, phone number, company name, and preferred demonstration timings.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-2">3. Dedicated Database Isolation</h2>
            <p>
              In accordance with our strict data architecture standards, all visitor inquiries are stored in a dedicated, isolated PostgreSQL database (<code>swaticrm_visitor</code>) and are not shared with unauthorized third parties or combined indiscriminately with operational production CRM databases.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-2">4. Contact Information</h2>
            <p>
              If you have any questions about this Privacy Policy, please contact our data compliance officer at: <a href={`mailto:${SITE_CONFIG.supportEmail}`} className="text-blue-900 underline font-medium">{SITE_CONFIG.supportEmail}</a>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
