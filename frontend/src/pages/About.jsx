import React from 'react';
import { HelpCircle, FileText, PiggyBank, Scale, Database, MessageSquare } from 'lucide-react';

export default function About() {
  const faqs = [
    {
      question: "What is an off-plan property resale (assignment sale)?",
      answer: "An off-plan resale (or assignment sale) occurs when the original buyer sells their contract for a property under construction before the project is completed and handed over. The new buyer takes over the developer contract and remaining payment plan milestones.",
      icon: FileText
    },
    {
      question: "When is the best time to resell an off-plan property?",
      answer: "According to DLD historical trends, selling 6-12 months pre-handover (when construction reaches 60-80%) represents the peak demand period. The true exit peak often occurs 6-12 months post-handover when the property is completed and the initial surge of secondary market sellers has subsided.",
      icon: Clock
    },
    {
      question: "What are the requirements and fees for off-plan resale in Dubai?",
      answer: "Most developers require 30% to 40% of the original purchase price to be paid before they will issue a No Objection Certificate (NOC) for resale. Resale fees include: DLD Transfer Fee (4% of the resale price), Brokerage Commission (2%), and a fixed developer NOC fee (typically AED 5,000). Total fees equate to roughly 6% + AED 5,000.",
      icon: PiggyBank
    },
    {
      question: "How does the machine learning predictor work?",
      answer: "We train an XGBoost Regression model on over 10,000 off-plan assignment sales in Dubai. The model uses 19 input features including property characteristics (type, bedrooms, floor, size), project details (developer rating, location), timeline elements (holding months, construction stage), and real-time market PSF trends to predict the resale value with high accuracy (R² > 0.75).",
      icon: Database
    }
  ];

  return (
    <div className="max-w-4xl mx-auto py-8 space-y-8 animate-fade-in">
      
      {/* Header */}
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">About & Exit Strategy Guide</h2>
        <p className="text-sm text-slate-500 mt-1.5">
          Everything you need to know about off-plan assignment sales in Dubai.
        </p>
      </div>

      {/* Grid of FAQ Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {faqs.map((faq, idx) => {
          const Icon = faq.icon;
          return (
            <div key={idx} className="rounded-2xl border border-slate-150 bg-white p-6 shadow-sm hover:shadow-premium transition-all">
              <div className="flex items-center gap-2.5 pb-3 border-b border-slate-50">
                <div className="h-8 w-8 bg-brand-50 rounded-lg flex items-center justify-center text-brand-600">
                  <Icon className="h-4.5 w-4.5" />
                </div>
                <h3 className="text-sm font-bold text-slate-800 leading-tight">{faq.question}</h3>
              </div>
              <p className="text-xs text-slate-600 mt-4 leading-relaxed font-medium">
                {faq.answer}
              </p>
            </div>
          );
        })}
      </div>

      {/* Educational Guide Card */}
      <div className="rounded-2xl border border-brand-100 bg-brand-50/25 p-6 shadow-sm">
        <h3 className="text-base font-bold text-brand-900 flex items-center gap-1.5">
          <Scale className="h-4.5 w-4.5" />
          Regulatory Compliance & Verification
        </h3>
        <p className="text-xs text-slate-600 mt-3 leading-relaxed font-medium">
          All off-plan resales in Dubai must comply with the Dubai Land Department (DLD) regulations. The assignment process requires:
        </p>
        <ul className="text-xs text-slate-600 list-disc list-inside mt-2 space-y-1 font-medium">
          <li>Verification of the developer registration and project Escrow account via the Dubai REST app.</li>
          <li>A valid Form F (Unified Contract) signed between buyer and seller.</li>
          <li>Securing a No Objection Certificate (NOC) from the developer which takes 3-10 working days.</li>
          <li>Completing the final registration and transfer at a DLD Trustee office.</li>
        </ul>
      </div>

      {/* Contact Section */}
      <div className="rounded-2xl border border-slate-150 bg-white p-6 shadow-sm text-center">
        <h3 className="text-base font-bold text-slate-900 flex items-center justify-center gap-1.5">
          <MessageSquare className="h-4.5 w-4.5 text-brand-600" />
          Need Professional Guidance?
        </h3>
        <p className="text-xs text-slate-500 mt-1.5 max-w-lg mx-auto leading-relaxed">
          Our team of RERA-licensed resale brokers can help you evaluate your off-plan property portfolio, obtain developer NOCs, and coordinate assignment transfers.
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <a
            href="mailto:support@roi-tracker.ae"
            className="rounded-full bg-slate-900 text-white px-5 py-2 text-xs font-semibold hover:bg-slate-800 transition-colors"
          >
            Email Support
          </a>
          <button className="rounded-full bg-brand-600 text-white px-5 py-2 text-xs font-semibold hover:bg-brand-500 transition-all shadow-premium">
            Request Callback
          </button>
        </div>
      </div>

    </div>
  );
}

// Inline placeholder since Lucide Clock doesn't need custom import
function Clock(props) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}
