import React from "react"
import Link from "next/link"
import type { Metadata } from "next"
import { Navbar } from "@/components/landing/navbar"
import { Footer } from "@/components/landing/footer"
import {
  CAREER_ROLES,
  SHIFTS_NOTICE,
  formatNairaMonthly,
} from "@/lib/careers/roles"

export const metadata: Metadata = {
  title: "Careers & Recruitment — STEM PARK",
  description:
    "Join the STEM Park team in Life Camp, Abuja. Apply online for Cleaner, Cook, Waiter, and Customer Relationship Manager roles.",
}

const STRAND_COLORS = [
  "#eb3228",
  "#31a63a",
  "#fa7d19",
  "#1e69c6",
  "#7c68c8",
  "#eec40a",
]

export default function CareersPage() {
  const openRoles = CAREER_ROLES.filter((r) => r.status === "Open")

  return (
    <div className="min-h-screen bg-[#f7f6f3] text-[#2a303c] flex flex-col font-sans">
      <Navbar />

      <main className="flex-1">
        {/* Hero Banner */}
        <section className="w-full bg-[#1e2430] text-white">
          <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-20 xl:px-28 py-14 lg:py-20">
            <div className="max-w-3xl space-y-5">
              <div className="inline-flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#4cc384]" />
                <span className="font-mono font-bold text-[11px] sm:text-[13px] tracking-[0.52px] text-[#4cc384] uppercase">
                  CAREERS &amp; RECRUITMENT · LIFE CAMP, ABUJA
                </span>
              </div>

              <h1 className="font-heading font-extrabold text-[40px] sm:text-[54px] lg:text-[64px] leading-[1.04] tracking-[-0.8px] text-white">
                Join the STEM Park team.
              </h1>

              <p className="font-body text-[16px] sm:text-[19px] leading-[1.55] text-[#e9ecf2] max-w-2xl">
                We are building Abuja&apos;s 24-hour tech-integrated resort, outdoor
                restaurant, sports park and co-working hub. Apply on your phone in under
                10 minutes — your progress saves automatically between steps.
              </p>

              {/* Six rainbow strand accent bars */}
              <div className="flex items-center gap-2 pt-2 max-w-xs">
                {STRAND_COLORS.map((color) => (
                  <span
                    key={color}
                    className="h-1.5 flex-1 rounded-full"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            {/* Mandatory Shifts & Off Days Notice */}
            <div className="mt-10 bg-[#262e3b] border border-white/10 rounded-[20px] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="inline-flex items-center justify-center px-3.5 py-1.5 rounded-full bg-[#1f9d55]/20 text-[#4cc384] font-mono font-bold text-[12px] tracking-[0.5px] uppercase w-fit flex-shrink-0">
                OPEN 24 HOURS
              </div>
              <p className="font-body text-[15px] sm:text-[16px] text-[#e9ecf2] leading-[1.5]">
                <strong className="text-white font-bold">Shifts and off days:</strong>{" "}
                {SHIFTS_NOTICE}
              </p>
            </div>
          </div>
        </section>

        {/* Open Roles Grid */}
        <section className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-20 xl:px-28 py-14 lg:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="space-y-2">
              <span className="font-mono font-bold text-[12px] tracking-[0.52px] text-[#636b78] uppercase">
                ROLES OPEN ({openRoles.length})
              </span>
              <h2 className="font-heading font-extrabold text-[30px] sm:text-[42px] leading-[1.1] text-[#2a303c]">
                Open positions at STEM Park
              </h2>
            </div>
            <p className="font-body text-[14px] sm:text-[15px] text-[#636b78] max-w-md">
              You can apply for more than one role, with one active application per role
              per phone number.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {openRoles.map((role) => (
              <div
                key={role.slug}
                className="bg-white border border-[#e2e4e8] rounded-[24px] p-6 sm:p-8 flex flex-col justify-between gap-6 transition-all duration-200 hover:shadow-md hover:border-[#cbd0d8]"
              >
                <div className="space-y-4">
                  {/* Top row: strand bar + Open pill */}
                  <div className="flex items-center justify-between gap-3">
                    <div
                      className="w-12 h-1.5 rounded-full"
                      style={{ backgroundColor: role.accentColor }}
                    />
                    <span className="bg-[#e3f4ea] text-[#1f9d55] font-body font-bold text-[11px] tracking-[0.6px] uppercase px-3 py-1 rounded-full">
                      {role.status} · {role.openings} openings
                    </span>
                  </div>

                  {/* Department + Role Title */}
                  <div className="space-y-1.5">
                    <span className="block font-mono font-bold text-[12px] tracking-[0.5px] text-[#636b78] uppercase">
                      {role.department}
                    </span>
                    <h3 className="font-heading font-extrabold text-[26px] sm:text-[30px] leading-tight text-[#2a303c]">
                      {role.title}
                    </h3>
                  </div>

                  {/* Summary */}
                  <p className="font-body text-[15px] sm:text-[16px] leading-[1.55] text-[#636b78]">
                    {role.summary}
                  </p>

                  {/* Meta Pills: Salary, Shift, Location */}
                  <div className="flex flex-wrap gap-2 pt-1">
                    <span className="inline-flex items-center bg-[#f7f6f3] border border-[#e2e4e8] rounded-full px-3.5 py-1.5 font-mono font-bold text-[13px] text-[#2a303c]">
                      {formatNairaMonthly(role.monthlySalary)} / month
                    </span>
                    <span className="inline-flex items-center bg-[#f7f6f3] border border-[#e2e4e8] rounded-full px-3.5 py-1.5 font-body font-medium text-[13px] text-[#636b78]">
                      {role.employmentType}
                    </span>
                    <span className="inline-flex items-center bg-[#f7f6f3] border border-[#e2e4e8] rounded-full px-3.5 py-1.5 font-body font-medium text-[13px] text-[#636b78]">
                      Life Camp, Abuja
                    </span>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2 border-t border-[#e2e4e8]/70">
                  <Link
                    href={`/careers/${role.slug}/apply`}
                    className="flex-1 bg-[#1f9d55] hover:bg-[#188346] active:scale-[0.98] text-white font-bold text-[15px] px-5 py-3.5 rounded-[14px] text-center transition-all shadow-sm"
                  >
                    Apply now
                  </Link>
                  <Link
                    href={`/careers/${role.slug}`}
                    className="bg-white hover:bg-[#f7f6f3] border border-[#e2e4e8] text-[#2a303c] font-bold text-[15px] px-5 py-3.5 rounded-[14px] text-center transition-all"
                  >
                    Role details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* What You Need Before You Apply */}
        <section className="w-full bg-white border-y border-[#e2e4e8]/70 py-14 lg:py-20">
          <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-20 xl:px-28">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-10">
              <div className="space-y-2">
                <span className="font-mono font-bold text-[12px] tracking-[0.52px] text-[#1f9d55] uppercase">
                  BEFORE YOU START
                </span>
                <h2 className="font-heading font-extrabold text-[28px] sm:text-[38px] leading-tight text-[#2a303c]">
                  What you&apos;ll need to apply
                </h2>
              </div>
              <p className="font-body text-[15px] text-[#636b78] max-w-md">
                Have these ready on your phone so you can finish in under 10 minutes.
                Drafts save automatically for 14 days.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                {
                  num: "01",
                  title: "Phone & Email",
                  desc: "An active Nigerian WhatsApp number and email address to verify your application and receive updates.",
                },
                {
                  num: "02",
                  title: "NIN & BVN (11 digits)",
                  desc: "Your 11-digit National Identification Number and 11-digit Bank Verification Number (numbers only, BVN document not required).",
                },
                {
                  num: "03",
                  title: "Passport Photo",
                  desc: "A clear face photograph on a plain background (JPG or PNG, max 5 MB). Optional NIN slip and CV.",
                },
                {
                  num: "04",
                  title: "1 Guarantor",
                  desc: "Guarantor's full name, phone (different from yours), address, occupation, NIN, passport photo and valid ID.",
                },
              ].map((item) => (
                <div
                  key={item.num}
                  className="bg-[#f7f6f3] rounded-[20px] p-6 space-y-2.5"
                >
                  <span className="font-mono font-bold text-[14px] text-[#1f9d55]">
                    {item.num}
                  </span>
                  <h3 className="font-heading font-extrabold text-[20px] text-[#2a303c]">
                    {item.title}
                  </h3>
                  <p className="font-body text-[14px] leading-[1.5] text-[#636b78]">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>

            {/* NDPA Data Protection Strip */}
            <div className="mt-10 bg-[#f7f6f3] border border-[#e2e4e8] rounded-[20px] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="font-body font-bold text-[15px] text-[#2a303c]">
                  Your personal data is protected under the Nigeria Data Protection Act
                  2023.
                </p>
                <p className="font-body text-[13.5px] text-[#636b78]">
                  NIN, BVN, photographs and guarantor details are encrypted, stored
                  privately, and never shared publicly.
                </p>
              </div>
              <Link
                href="/careers/privacy"
                className="text-[#1f9d55] hover:text-[#188346] font-bold text-[14px] whitespace-nowrap underline underline-offset-4"
              >
                Read Privacy Notice
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
