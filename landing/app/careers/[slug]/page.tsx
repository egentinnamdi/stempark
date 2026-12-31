import React from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { Navbar } from "@/components/landing/navbar"
import { Footer } from "@/components/landing/footer"
import {
  CAREER_ROLES,
  SHIFTS_NOTICE,
  formatNairaMonthly,
  getRoleBySlug,
} from "@/lib/careers/roles"

export function generateStaticParams() {
  return CAREER_ROLES.map((role) => ({ slug: role.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const role = getRoleBySlug(slug)
  if (!role) return { title: "Role not found — STEM PARK" }
  return {
    title: `${role.title} — Careers at STEM PARK`,
    description: `${role.summary}. ${formatNairaMonthly(role.monthlySalary)}/month at STEM Park, Life Camp, Abuja.`,
  }
}

export default async function RoleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const role = getRoleBySlug(slug)
  if (!role) notFound()

  return (
    <div className="min-h-screen bg-[#f7f6f3] text-[#2a303c] flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 max-w-[1040px] w-full mx-auto px-5 sm:px-8 py-10 lg:py-16">
        {/* Back link */}
        <Link
          href="/careers"
          className="inline-flex items-center gap-2 text-[14px] font-bold text-[#636b78] hover:text-[#1f9d55] mb-6 transition-colors"
        >
          <span>←</span>
          <span>All open roles</span>
        </Link>

        {/* Role Header Card */}
        <div className="bg-[#1e2430] text-white rounded-[28px] p-6 sm:p-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span
                className="w-12 h-1.5 rounded-full"
                style={{ backgroundColor: role.accentColor }}
              />
              <span className="font-mono font-bold text-[12px] tracking-[0.52px] text-[#a3abb8] uppercase">
                {role.department}
              </span>
            </div>
            <span className="bg-[#1f9d55]/20 text-[#4cc384] font-mono font-bold text-[11px] tracking-[0.6px] uppercase px-3 py-1 rounded-full">
              {role.status} · {role.openings} openings
            </span>
          </div>

          <div className="space-y-3">
            <h1 className="font-heading font-extrabold text-[34px] sm:text-[48px] leading-[1.08]">
              {role.title}
            </h1>
            <p className="font-body text-[16px] sm:text-[18px] text-[#e9ecf2] leading-[1.55] max-w-2xl">
              {role.summary}
            </p>
          </div>

          {/* Role Metadata Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="bg-[#262e3b] rounded-[16px] p-4">
              <div className="font-mono text-[11px] text-[#a3abb8] uppercase">
                Monthly salary
              </div>
              <div className="font-mono font-bold text-[18px] text-white mt-1">
                {formatNairaMonthly(role.monthlySalary)}
              </div>
            </div>
            <div className="bg-[#262e3b] rounded-[16px] p-4">
              <div className="font-mono text-[11px] text-[#a3abb8] uppercase">
                Employment
              </div>
              <div className="font-body font-bold text-[15px] text-white mt-1">
                {role.employmentType}
              </div>
            </div>
            <div className="bg-[#262e3b] rounded-[16px] p-4">
              <div className="font-mono text-[11px] text-[#a3abb8] uppercase">
                Location
              </div>
              <div className="font-body font-bold text-[15px] text-white mt-1">
                Life Camp, Abuja
              </div>
            </div>
            <div className="bg-[#262e3b] rounded-[16px] p-4">
              <div className="font-mono text-[11px] text-[#a3abb8] uppercase">
                Closing date
              </div>
              <div className="font-body font-bold text-[15px] text-white mt-1">
                {role.closingDate}
              </div>
            </div>
          </div>

          <div className="pt-2">
            <Link
              href={`/careers/${role.slug}/apply`}
              className="inline-block w-full sm:w-auto bg-[#1f9d55] hover:bg-[#188346] active:scale-[0.98] text-white font-bold text-[16px] px-8 py-4 rounded-[14px] text-center transition-all shadow-sm"
            >
              Apply for {role.title}
            </Link>
          </div>
        </div>

        {/* Mandatory Shifts & Off Days Callout */}
        <div className="mt-6 bg-[#fdf0dc] border border-[#f5d093] rounded-[20px] p-5 sm:p-6">
          <p className="font-body text-[15px] text-[#2a303c] leading-[1.5]">
            <strong className="font-bold text-[#9a5504]">Shifts and off days:</strong>{" "}
            {SHIFTS_NOTICE}
          </p>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          <div className="bg-white border border-[#e2e4e8] rounded-[24px] p-6 sm:p-8 space-y-4">
            <h2 className="font-heading font-extrabold text-[24px] text-[#2a303c]">
              Responsibilities
            </h2>
            <ul className="space-y-3">
              {role.responsibilities.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-[15px] text-[#636b78] leading-[1.5]"
                >
                  <span
                    className="w-2 h-2 rounded-full mt-2 flex-shrink-0"
                    style={{ backgroundColor: role.accentColor }}
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white border border-[#e2e4e8] rounded-[24px] p-6 sm:p-8 space-y-4">
            <h2 className="font-heading font-extrabold text-[24px] text-[#2a303c]">
              Requirements
            </h2>
            <ul className="space-y-3">
              {role.requirements.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-[15px] text-[#636b78] leading-[1.5]"
                >
                  <span className="w-2 h-2 rounded-full bg-[#1f9d55] mt-2 flex-shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Application Checklist + Bottom CTA */}
        <div className="mt-6 bg-white border border-[#e2e4e8] rounded-[24px] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h3 className="font-heading font-extrabold text-[22px] text-[#2a303c]">
              Ready to apply?
            </h3>
            <p className="font-body text-[14.5px] text-[#636b78] leading-[1.5]">
              Have your 11-digit NIN, 11-digit BVN, passport photograph, and{" "}
              {role.requiredGuarantors} guarantor&apos;s details (including guarantor
              NIN, photo and ID) ready. You can save and resume at any step.
            </p>
          </div>
          <Link
            href={`/careers/${role.slug}/apply`}
            className="bg-[#1f9d55] hover:bg-[#188346] active:scale-[0.98] text-white font-bold text-[16px] px-7 py-4 rounded-[14px] text-center whitespace-nowrap transition-all shadow-sm"
          >
            Start application
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  )
}
