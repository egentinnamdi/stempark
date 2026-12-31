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
    <div className="min-h-screen bg-[#f7f6f3] text-[#2a303c] flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 max-w-[820px] w-full mx-auto px-5 sm:px-8 py-12 lg:py-16">
        <Link
          href="/careers"
          className="inline-flex items-center gap-2 text-[14px] font-bold text-[#636b78] hover:text-[#1f9d55] mb-6 transition-colors"
        >
          <span>←</span>
          <span>Back to Careers</span>
        </Link>

        <div className="bg-white border border-[#e2e4e8] rounded-[28px] p-6 sm:p-10 space-y-8">
          <div className="space-y-3 border-b border-[#e2e4e8] pb-6">
            <span className="font-mono font-bold text-[12px] tracking-[0.52px] text-[#1f9d55] uppercase">
              NIGERIA DATA PROTECTION ACT 2023
            </span>
            <h1 className="font-heading font-extrabold text-[32px] sm:text-[42px] leading-tight text-[#2a303c]">
              Recruitment Privacy Notice
            </h1>
            <p className="font-body text-[15px] text-[#636b78]">
              STEM Park Super Intelligence Systems Limited · Life Camp, Abuja, Nigeria
            </p>
          </div>

          <section className="space-y-2.5">
            <h2 className="font-heading font-extrabold text-[22px] text-[#2a303c]">
              1. What personal data we collect
            </h2>
            <p className="font-body text-[15px] leading-[1.6] text-[#636b78]">
              When you apply for a role at STEM Park, we collect your personal details
              (name, date of birth, gender, contact details, residential address, state
              of origin, LGA, education and next of kin), work history and shift
              availability, identity details (11-digit NIN, 11-digit BVN, passport
              photograph, optional NIN slip and optional CV), and your guarantor&apos;s
              details (name, contact details, address, occupation, NIN, passport
              photograph and ID).
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-heading font-extrabold text-[22px] text-[#2a303c]">
              2. Why we collect it
            </h2>
            <p className="font-body text-[15px] leading-[1.6] text-[#636b78]">
              We use this information solely to assess your application, verify your
              identity and guarantor details for shortlisted candidates, schedule
              interviews, and onboard hired staff safely across our 24-hour hospitality
              and technology facility.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-heading font-extrabold text-[22px] text-[#2a303c]">
              3. Who can see your information &amp; how it is protected
            </h2>
            <ul className="space-y-2 text-[15px] leading-[1.6] text-[#636b78] list-disc pl-5">
              <li>
                <strong>Encryption &amp; private storage:</strong> All submissions travel
                over HTTPS. NIN, BVN and guarantor NIN are encrypted at rest, and
                uploaded files are stored privately with expiring signed links — never
                public URLs.
              </li>
              <li>
                <strong>Strict access control &amp; masking:</strong> Full NIN and BVN
                are visible only to authorised Admin and HR staff, and are masked (for
                example <code className="font-mono text-[13px]">7*******83</code>) for
                Department heads. NIN and BVN are never included in emails or exported
                spreadsheets.
              </li>
              <li>
                <strong>Audit logging:</strong> Every access or download of identity
                documents by staff is recorded in an audit log.
              </li>
            </ul>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-heading font-extrabold text-[22px] text-[#2a303c]">
              4. How long we keep your data
            </h2>
            <p className="font-body text-[15px] leading-[1.6] text-[#636b78]">
              Incomplete drafts saved on your device expire automatically after 14 days.
              Submitted applications that are not hired are permanently deleted{" "}
              <strong>6 months</strong> after the role closes. Records for hired staff
              move securely into STEM Park HR personnel files.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-heading font-extrabold text-[22px] text-[#2a303c]">
              5. Your rights &amp; deletion requests
            </h2>
            <p className="font-body text-[15px] leading-[1.6] text-[#636b78]">
              Under the Nigeria Data Protection Act 2023, you may withdraw your
              application, request correction, or request permanent deletion of your
              application and uploaded files at any time by contacting STEM Park HR at{" "}
              <strong>0805 375 7555</strong> / <strong>0813 969 0031</strong> or via
              email with your application number (e.g.{" "}
              <span className="font-mono text-[13px]">STP-REC-0042</span>).
            </p>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  )
}
