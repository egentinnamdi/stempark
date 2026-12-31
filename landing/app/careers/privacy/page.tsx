import React from "react"
import Link from "next/link"
import type { Metadata } from "next"
import { Navbar } from "@/components/landing/navbar"
import { Footer } from "@/components/landing/footer"

export const metadata: Metadata = {
  title: "Recruitment Privacy Notice — STEM PARK",
  description:
    "How STEM Park Super Intelligence Systems Limited collects, protects and retains applicant data under the Nigeria Data Protection Act 2023.",
}

export default function CareersPrivacyPage() {
  return (
    <div className="min-h-screen bg-[#f7f6f3] text-[#2a303c] flex flex-col font-sans selection:bg-[#1f9d55] selection:text-white">
      <Navbar />

      <main className="flex-1 max-w-[680px] w-full mx-auto px-5 sm:px-6 py-10 lg:py-16">
        <Link
          href="/careers"
          className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#636b78] hover:text-[#1f9d55] mb-8 transition-colors"
        >
          <span>←</span>
          <span>Back to Careers</span>
        </Link>

        <article className="space-y-8">
          <header className="space-y-2.5">
            <span className="font-mono font-bold text-[11.5px] tracking-[0.5px] text-[#1f9d55] uppercase">
              NIGERIA DATA PROTECTION ACT 2023
            </span>
            <h1 className="font-heading font-extrabold text-[32px] sm:text-[40px] leading-[1.1] text-[#2a303c]">
              Recruitment Privacy Notice
            </h1>
            <p className="font-body text-[14.5px] text-[#636b78]">
              STEM Park Super Intelligence Systems Limited · Life Camp, Abuja
            </p>
          </header>

          <div className="bg-white border border-[#e2e4e8] rounded-[22px] p-6 sm:p-8 divide-y divide-[#e2e4e8]/70">
            <section className="pb-6 space-y-2">
              <h2 className="font-heading font-bold text-[18px] text-[#2a303c]">
                1. What we collect
              </h2>
              <p className="font-body text-[14.5px] leading-[1.65] text-[#636b78]">
                Personal details (name, date of birth, contact details, address, state of
                origin, LGA, education and next of kin), work history and shift
                availability, identity details (11-digit NIN, 11-digit BVN, passport
                photo, optional NIN slip and CV), and your guarantor&apos;s details, NIN,
                photo and ID.
              </p>
            </section>

            <section className="py-6 space-y-2">
              <h2 className="font-heading font-bold text-[18px] text-[#2a303c]">
                2. Why we collect it
              </h2>
              <p className="font-body text-[14.5px] leading-[1.65] text-[#636b78]">
                Solely to evaluate applications, verify shortlisted candidates&apos;
                identity and guarantor records, schedule interviews, and onboard hired
                staff safely.
              </p>
            </section>

            <section className="py-6 space-y-2">
              <h2 className="font-heading font-bold text-[18px] text-[#2a303c]">
                3. Security &amp; access control
              </h2>
              <ul className="space-y-2 text-[14.5px] leading-[1.65] text-[#636b78] list-disc pl-5">
                <li>
                  HTTPS everywhere; NIN, BVN and guarantor NIN are encrypted and files are
                  kept in private storage with expiring links.
                </li>
                <li>
                  Full NIN and BVN are visible only to Admin and HR staff, masked (
                  <code className="font-mono text-[12.5px]">7*******83</code>) for
                  Department heads, and never included in emails or exports.
                </li>
                <li>Every staff view or download of identity documents is audit-logged.</li>
              </ul>
            </section>

            <section className="py-6 space-y-2">
              <h2 className="font-heading font-bold text-[18px] text-[#2a303c]">
                4. Retention
              </h2>
              <p className="font-body text-[14.5px] leading-[1.65] text-[#636b78]">
                Saved drafts expire after 14 days. Applications not hired are deleted{" "}
                <strong className="text-[#2a303c]">6 months</strong> after the role
                closes. Hired staff records move into HR files.
              </p>
            </section>

            <section className="pt-6 space-y-2">
              <h2 className="font-heading font-bold text-[18px] text-[#2a303c]">
                5. Withdrawals &amp; deletion requests
              </h2>
              <p className="font-body text-[14.5px] leading-[1.65] text-[#636b78]">
                Contact STEM Park HR on{" "}
                <strong className="text-[#2a303c]">0805 375 7555</strong> or{" "}
                <strong className="text-[#2a303c]">0813 969 0031</strong> with your
                application number (e.g.{" "}
                <span className="font-mono text-[13px]">STP-REC-0042</span>) to withdraw
                or request deletion of your application and files at any time.
              </p>
            </section>
          </div>
        </article>
      </main>

      <Footer />
    </div>
  )
}
