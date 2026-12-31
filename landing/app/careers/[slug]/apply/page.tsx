import React from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { Navbar } from "@/components/landing/navbar"
import { Footer } from "@/components/landing/footer"
import { ApplicationWizard } from "@/components/careers/application-wizard"
import { CAREER_ROLES, getRoleBySlug } from "@/lib/careers/roles"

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
  if (!role) return { title: "Apply — STEM PARK" }
  return {
    title: `Apply: ${role.title} — STEM PARK Careers`,
    description: `Complete your application for ${role.title} at STEM Park, Life Camp, Abuja.`,
  }
}

export default async function ApplyRolePage({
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

      <main className="flex-1 max-w-[820px] w-full mx-auto px-4 sm:px-8 py-8 lg:py-12">
        <Link
          href={`/careers/${role.slug}`}
          className="inline-flex items-center gap-2 text-[14px] font-bold text-[#636b78] hover:text-[#1f9d55] mb-5 transition-colors"
        >
          <span>←</span>
          <span>Back to {role.title} details</span>
        </Link>

        <ApplicationWizard role={role} />
      </main>

      <Footer />
    </div>
  )
}
