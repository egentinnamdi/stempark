"use client"

import React, { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"

const STRAND_COLORS = [
  "#eb3228",
  "#31a63a",
  "#fa7d19",
  "#1e69c6",
  "#7c68c8",
  "#eec40a",
]

export default function AdminLoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [checkingSession, setCheckingSession] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const check = async () => {
      try {
        const supabase = getSupabaseBrowserClient()
        const {
          data: { session },
        } = await supabase.auth.getSession()
        if (session?.user) {
          const { data: profile } = await supabase
            .from("staff_profiles")
            .select("id, is_active")
            .eq("id", session.user.id)
            .maybeSingle()
          if (profile?.is_active) {
            router.replace("/admin/recruitment")
            return
          }
        }
      } finally {
        setCheckingSession(false)
      }
    }
    void check()
  }, [router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const supabase = getSupabaseBrowserClient()
      const { data, error: signInErr } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      })

      if (signInErr || !data.user) {
        setError(signInErr?.message || "Invalid email or password.")
        return
      }

      const { data: profile, error: profErr } = await supabase
        .from("staff_profiles")
        .select("id, role, is_active")
        .eq("id", data.user.id)
        .maybeSingle()

      if (profErr || !profile || !profile.is_active) {
        await supabase.auth.signOut()
        setError(
          "Your account does not have active STEM Park recruitment dashboard access."
        )
        return
      }

      router.replace("/admin/recruitment")
    } catch {
      setError("Network error while signing in. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#f7f6f3] text-[#2a303c] flex flex-col justify-center items-center px-5 py-12 font-sans">
      <div className="w-full max-w-[420px] space-y-6">
        <div className="text-center space-y-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-heading font-extrabold text-[22px] text-[#2a303c]"
          >
            <span>STEM PARK</span>
          </Link>
          <div className="flex items-center justify-center gap-1.5 w-28 mx-auto">
            {STRAND_COLORS.map((c) => (
              <span
                key={c}
                className="h-1 flex-1 rounded-full"
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
          <p className="font-mono text-[11.5px] font-bold tracking-[0.5px] text-[#636b78] uppercase pt-1">
            RECRUITMENT STAFF PORTAL
          </p>
        </div>

        <div className="bg-white border border-[#e2e4e8] rounded-[22px] p-6 sm:p-8 shadow-[0_8px_30px_rgb(30,36,48,0.04)]">
          {checkingSession ? (
            <div className="py-10 text-center text-[14px] text-[#636b78]">
              Checking session…
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1">
                <h1 className="font-heading font-extrabold text-[22px] text-[#2a303c]">
                  Staff sign in
                </h1>
                <p className="text-[13.5px] text-[#636b78]">
                  Authorized Admin, HR, and Department Heads only.
                </p>
              </div>

              {error && (
                <div className="bg-[#fce4e4] rounded-[12px] px-4 py-3 text-[13px] font-medium text-[#dc2626]">
                  {error}
                </div>
              )}

              <div className="space-y-3.5">
                <div>
                  <label className="block font-semibold text-[13px] text-[#2a303c] mb-1.5">
                    Work email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@stempark.live"
                    className="w-full px-3.5 py-3 rounded-[12px] border border-[#e2e4e8] bg-[#faf9f7] focus:bg-white text-[15px] text-[#2a303c] focus:outline-none focus:border-[#1f9d55] focus:ring-2 focus:ring-[#1f9d55]/12 transition"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[13px] text-[#2a303c] mb-1.5">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-3 rounded-[12px] border border-[#e2e4e8] bg-[#faf9f7] focus:bg-white text-[15px] text-[#2a303c] focus:outline-none focus:border-[#1f9d55] focus:ring-2 focus:ring-[#1f9d55]/12 transition"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#1f9d55] hover:bg-[#188346] disabled:opacity-60 text-white font-bold text-[15px] py-3.5 rounded-[14px] transition"
              >
                {loading ? "Signing in…" : "Sign in to dashboard"}
              </button>
            </form>
          )}
        </div>

        <div className="flex items-center justify-between text-[13px] text-[#636b78] px-1">
          <Link href="/careers" className="hover:text-[#1f9d55] font-medium">
            ← Public careers page
          </Link>
          <span className="font-mono text-[11px]">NDPA 2023 PROTECTED</span>
        </div>
      </div>
    </div>
  )
}
