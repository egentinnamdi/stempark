import React from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { Navbar } from "@/components/landing/navbar"
import { Footer } from "@/components/landing/footer"
import { SHIFTS_NOTICE, formatNairaMonthly } from "@/lib/careers/roles"
import { fetchRoleBySlugFromSupabase } from "@/lib/careers/supabase-roles"

export const dynamic = "force-dynamic"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const role = await fetchRoleBySlugFromSupabase(slug)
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
  const role = await fetchRoleBySlugFromSupabase(slug)
  if (!role) notFound()

  return (
    <div className="min-h-screen bg-[#f7f6f3] text-[#2a303c] flex flex-col font-sans selection:bg-[#1f9d55] selection:text-white">
      <Navbar />

      <main className="flex-1 max-w-[1080px] w-full mx-auto px-5 sm:px-8 py-10 lg:py-16">
        <Link
          href="/careers"
          className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#636b78] hover:text-[#1f9d55] mb-8 transition-colors"
        >
          <span>←</span>
          <span>All open roles</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Main Column */}
          <div className="lg:col-span-8 space-y-8">
            {/* Editorial Title Block */}
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2.5">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: role.accentColor }}
                />
                <span className="font-mono font-bold text-[12px] tracking-[0.5px] text-[#636b78] uppercase">
                  {role.department}
                </span>
              </div>

              <h1 className="font-heading font-extrabold text-[36px] sm:text-[48px] leading-[1.06] tracking-[-0.8px] text-[#2a303c]">
                {role.title}
              </h1>

              <p className="font-body text-[17px] sm:text-[18px] text-[#636b78] leading-[1.55]">
                {role.summary}
              </p>
            </div>

            {/* Quiet Shifts Notice */}
            <div className="bg-white border-l-4 border-l-[#1f9d55] border border-[#e2e4e8] rounded-r-[16px] rounded-l-[4px] px-5 py-4">
              <p className="font-body text-[14.5px] text-[#636b78] leading-[1.55]">
                <strong className="font-semibold text-[#2a303c]">
                  Shifts and off days:
                </strong>{" "}
                {SHIFTS_NOTICE}
              </p>
            </div>

            {/* Responsibilities & Requirements in One Calm Card */}
            <div className="bg-white border border-[#e2e4e8] rounded-[22px] p-6 sm:p-8 space-y-8">
              <section className="space-y-4">
                <h2 className="font-heading font-extrabold text-[22px] text-[#2a303c]">
                  What you&apos;ll do
                </h2>
                <ul className="space-y-3">
                  {role.responsibilities.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-[15px] text-[#636b78] leading-[1.6]"
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full mt-2.5 flex-shrink-0"
                        style={{ backgroundColor: role.accentColor }}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <hr className="border-[#e2e4e8]/80" />

              <section className="space-y-4">
                <h2 className="font-heading font-extrabold text-[22px] text-[#2a303c]">
                  What we&apos;re looking for
                </h2>
                <ul className="space-y-3">
                  {role.requirements.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-[15px] text-[#636b78] leading-[1.6]"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#1f9d55] mt-2.5 flex-shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </div>

          {/* Right Sticky Apply Card */}
          <aside className="lg:col-span-4 lg:sticky lg:top-28">
            <div className="bg-white border border-[#e2e4e8] rounded-[22px] p-6 space-y-6 shadow-[0_8px_30px_rgb(30,36,48,0.04)]">
              <div className="flex items-baseline justify-between pb-5 border-b border-[#e2e4e8]/80">
                <div>
                  <span className="block font-mono text-[11px] font-bold text-[#636b78] uppercase">
                    Monthly salary
                  </span>
                  <span className="font-mono font-bold text-[26px] text-[#2a303c]">
                    {formatNairaMonthly(role.monthlySalary)}
                  </span>
                </div>
                <span className="bg-[#e3f4ea] text-[#1f9d55] font-mono font-bold text-[11px] uppercase px-2.5 py-1 rounded-full">
                  {role.status}
                </span>
              </div>

              <dl className="space-y-3.5 text-[14px]">
                <div className="flex justify-between gap-4">
                  <dt className="text-[#636b78]">Location</dt>
                  <dd className="font-semibold text-[#2a303c] text-right">
                    Life Camp, Abuja
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#636b78]">Employment</dt>
                  <dd className="font-semibold text-[#2a303c] text-right">
                    {role.employmentType}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#636b78]">Schedule</dt>
                  <dd className="font-semibold text-[#2a303c] text-right">
                    24-hour shift rota
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#636b78]">Openings</dt>
                  <dd className="font-semibold text-[#2a303c] text-right">
                    {role.openings} positions
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#636b78]">Guarantors</dt>
                  <dd className="font-semibold text-[#2a303c] text-right">
                    {role.requiredGuarantors} required
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#636b78]">Closes</dt>
                  <dd className="font-semibold text-[#2a303c] text-right">
                    {role.closingDate}
                  </dd>
                </div>
              </dl>

              <div className="space-y-2.5 pt-1">
                <Link
                  href={`/careers/${role.slug}/apply`}
                  className="block w-full bg-[#1f9d55] hover:bg-[#188346] active:scale-[0.98] text-white font-bold text-[15.5px] py-3.5 px-5 rounded-[14px] text-center transition-all shadow-sm"
                >
                  Apply for this role
                </Link>
                <p className="text-center font-body text-[12.5px] text-[#636b78]">
                  Takes under 10 mins · Progress saved automatically
                </p>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  )
}
