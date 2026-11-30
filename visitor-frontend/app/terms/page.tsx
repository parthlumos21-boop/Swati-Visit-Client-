import React from "react";
import { SITE_CONFIG } from "@/lib/constants";

export const metadata = {
  title: "Terms and Conditions | Swati CRM",
  description: "Terms and conditions of use for Swati CRM visitor portal.",
};

export default function TermsPage() {
  return (
    <div className="py-12 sm:py-20 bg-white min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-4">
          Terms &amp; Conditions
        </h1>
        <p className="text-xs text-slate-500 mb-8">
          Last Updated: November 2026 &bull; {SITE_CONFIG.name}
        </p>

        <div className="prose prose-slate max-w-none text-slate-700 space-y-6 text-sm leading-relaxed">
          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-2">1. Agreement to Terms</h2>
            <p>
              By accessing the website at <code>https://swativisit.swaticrm.com</code>, you agree to be bound by these terms of service, all applicable laws and regulations in India and international jurisdictions, and agree that you are responsible for compliance with any applicable local laws.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-2">2. Product Demonstrations &amp; Enquiries</h2>
            <p>
              Submission of a demo request or enquiry form does not constitute a legally binding sales contract. All quotation features and calculations presented during product walkthroughs are indicative and subject to final formal contractual agreements with {SITE_CONFIG.company}.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-2">3. Intellectual Property</h2>
            <p>
              The Swati logo, brand elements, proprietary quotation methodologies, and application design are exclusive intellectual property of {SITE_CONFIG.company}. Unauthorized copying or reproduction is strictly prohibited.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-2">4. Governing Law</h2>
            <p>
              These terms and conditions are governed by and construed in accordance with the laws of Gujarat, India, and you irrevocably submit to the exclusive jurisdiction of the courts in Vadodara, Gujarat.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
