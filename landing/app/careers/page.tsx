import React from "react"
import Link from "next/link"
import type { Metadata } from "next"
import { Navbar } from "@/components/landing/navbar"
import { Footer } from "@/components/landing/footer"
import { SHIFTS_NOTICE, formatNairaMonthly } from "@/lib/careers/roles"
import { fetchOpenRolesFromSupabase } from "@/lib/careers/supabase-roles"

export const dynamic = "force-dynamic"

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

export default async function CareersPage() {
  const openRoles = await fetchOpenRolesFromSupabase()

  return (
    <div className="min-h-screen bg-[#f7f6f3] text-[#2a303c] flex flex-col font-sans selection:bg-[#1f9d55] selection:text-white">
      <Navbar />

      <main className="flex-1">
        {/* Clean Editorial Hero */}
        <section className="max-w-[1120px] mx-auto px-5 sm:px-8 pt-12 sm:pt-16 lg:pt-20 pb-10 sm:pb-14">
          <div className="max-w-2xl space-y-5">
            <div className="inline-flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-[#1f9d55]" />
              <span className="font-mono font-bold text-[12px] tracking-[0.52px] text-[#1f9d55] uppercase">
                CAREERS · LIFE CAMP, ABUJA
              </span>
            </div>

            <h1 className="font-heading font-extrabold text-[40px] sm:text-[56px] lg:text-[64px] leading-[1.03] tracking-[-1.2px] text-[#2a303c]">
              Join the STEM Park team.
            </h1>

            <p className="font-body text-[17px] sm:text-[19px] leading-[1.55] text-[#636b78]">
              Apply on your phone in under 10 minutes. Your progress saves automatically
              between steps so you can finish whenever you&apos;re ready.
            </p>

            {/* Subtle 6-strand brand mark */}
            <div className="flex items-center gap-1.5 pt-1 w-40">
              {STRAND_COLORS.map((color) => (
                <span
                  key={color}
                  className="h-1 flex-1 rounded-full"
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          {/* Quiet Shifts Notice */}
          <div className="mt-8 bg-white border border-[#e2e4e8] rounded-[18px] px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-4">
            <span className="inline-flex items-center gap-1.5 font-mono font-bold text-[11px] tracking-[0.5px] text-[#1f9d55] bg-[#e3f4ea] px-2.5 py-1 rounded-full uppercase w-fit flex-shrink-0">
              24/7 ROTA
            </span>
            <p className="font-body text-[14.5px] text-[#636b78] leading-[1.5]">
              <span className="font-semibold text-[#2a303c]">Shifts and off days:</span>{" "}
              {SHIFTS_NOTICE}
            </p>
          </div>
        </section>

        {/* Open Roles List */}
        <section className="max-w-[1120px] mx-auto px-5 sm:px-8 pb-16 lg:pb-24">
          <div className="flex items-baseline justify-between gap-4 mb-6">
            <h2 className="font-heading font-extrabold text-[24px] sm:text-[28px] text-[#2a303c]">
              Open roles
            </h2>
            <span className="font-mono text-[12px] font-bold text-[#636b78]">
              {openRoles.length} POSITIONS · ABUJA
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {openRoles.map((role) => (
              <div
                key={role.slug}
                className="group bg-white border border-[#e2e4e8] hover:border-[#cbd0d8] rounded-[22px] p-6 sm:p-7 flex flex-col justify-between gap-6 transition-all duration-200 hover:shadow-[0_8px_30px_rgb(30,36,48,0.06)]"
              >
                <div className="space-y-3.5">
                  {/* Department & Salary */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="inline-flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                        style={{ backgroundColor: role.accentColor }}
                      />
                      <span className="font-mono font-bold text-[11.5px] tracking-[0.45px] text-[#636b78] uppercase">
                        {role.department}
                      </span>
                    </div>
                    <span className="font-mono font-bold text-[14px] text-[#2a303c]">
                      {formatNairaMonthly(role.monthlySalary)}
                      <span className="text-[#636b78] font-normal text-[12px]">/mo</span>
                    </span>
                  </div>

                  {/* Role Title & Summary */}
                  <div className="space-y-1.5">
                    <h3 className="font-heading font-extrabold text-[24px] sm:text-[26px] leading-[1.15] text-[#2a303c] group-hover:text-[#1f9d55] transition-colors">
                      <Link href={`/careers/${role.slug}`}>{role.title}</Link>
                    </h3>
                    <p className="font-body text-[15px] leading-[1.55] text-[#636b78]">
                      {role.summary}
                    </p>
                  </div>
                </div>

                {/* Clean Card Footer */}
                <div className="flex items-center justify-between gap-3 pt-4 border-t border-[#e2e4e8]/70">
                  <span className="font-body text-[13px] text-[#636b78]">
                    {role.employmentType} · {role.openings} openings
                  </span>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/careers/${role.slug}`}
                      className="text-[14px] font-semibold text-[#636b78] hover:text-[#2a303c] px-3 py-2 rounded-[10px] transition-colors"
                    >
                      Details
                    </Link>
                    <Link
                      href={`/careers/${role.slug}/apply`}
                      className="bg-[#1f9d55] hover:bg-[#188346] active:scale-[0.98] text-white font-bold text-[14px] px-4 py-2.5 rounded-[12px] transition-all"
                    >
                      Apply →
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <p className="mt-5 font-body text-[13.5px] text-[#636b78]">
            You can apply for more than one role, with one active application per role
            per phone number.
          </p>
        </section>

        {/* Quiet Editorial Checklist */}
        <section className="w-full bg-white border-t border-[#e2e4e8]/80 py-14 lg:py-20">
          <div className="max-w-[1120px] mx-auto px-5 sm:px-8">
            <div className="max-w-xl space-y-2 mb-10">
              <span className="font-mono font-bold text-[11.5px] tracking-[0.5px] text-[#1f9d55] uppercase">
                BEFORE YOU APPLY
              </span>
              <h2 className="font-heading font-extrabold text-[26px] sm:text-[34px] leading-tight text-[#2a303c]">
                Keep four things handy on your phone.
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                {
                  num: "01",
                  title: "Phone & email",
                  desc: "Active WhatsApp number and email to confirm your application and resume later.",
                },
                {
                  num: "02",
                  title: "NIN & BVN",
                  desc: "11-digit numbers only. BVN document is not needed.",
                },
                {
                  num: "03",
                  title: "Passport photo",
                  desc: "Clear face photo on a plain background (max 5 MB). NIN slip & CV are optional.",
                },
                {
                  num: "04",
                  title: "One guarantor",
                  desc: "Guarantor's details, phone, NIN, photo and valid ID.",
                },
              ].map((item) => (
                <div key={item.num} className="space-y-2">
                  <span className="font-mono font-bold text-[13px] text-[#1f9d55]">
                    {item.num}
                  </span>
                  <h3 className="font-heading font-extrabold text-[18px] text-[#2a303c]">
                    {item.title}
                  </h3>
                  <p className="font-body text-[14px] leading-[1.55] text-[#636b78]">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-12 pt-6 border-t border-[#e2e4e8]/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[13.5px] text-[#636b78]">
              <p>
                Sensitive details (NIN, BVN, photos &amp; guarantor records) are
                encrypted and protected under the{" "}
                <strong className="text-[#2a303c] font-semibold">
                  Nigeria Data Protection Act 2023
                </strong>
                .
              </p>
              <Link
                href="/careers/privacy"
                className="text-[#1f9d55] hover:text-[#188346] font-bold whitespace-nowrap"
              >
                Privacy notice →
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
