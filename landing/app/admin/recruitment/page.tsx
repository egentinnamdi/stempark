"use client"

import React, { useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import {
  APPLICATION_STATUSES,
  AdminRoleRow,
  ApplicationListRow,
  AuditLogRow,
  NotificationTemplate,
  RecruitmentNotification,
  StaffProfile,
  buildSafeApplicationsCsv,
  statusBadgeStyle,
} from "@/lib/admin/types"
import { ApplicationDetailDrawer } from "@/components/admin/application-detail-drawer"
import { RolesManager } from "@/components/admin/roles-manager"
import {
  AuditLogViewer,
  StaffAccessManager,
  TemplatesManager,
} from "@/components/admin/templates-and-audit"

type ActiveTab = "applications" | "roles" | "templates" | "audit" | "staff"

export default function AdminRecruitmentDashboardPage() {
  const router = useRouter()
  const [staff, setStaff] = useState<StaffProfile | null>(null)
  const [booting, setBooting] = useState(true)
  const [tab, setTab] = useState<ActiveTab>("applications")

  // Data
  const [applications, setApplications] = useState<ApplicationListRow[]>([])
  const [thumbUrls, setThumbUrls] = useState<Record<string, string>>({})
  const [roles, setRoles] = useState<AdminRoleRow[]>([])
  const [templates, setTemplates] = useState<NotificationTemplate[]>([])
  const [notifications, setNotifications] = useState<RecruitmentNotification[]>([])
  const [auditLogs, setAuditLogs] = useState<AuditLogRow[]>([])
  const [staffList, setStaffList] = useState<StaffProfile[]>([])
  const [loadingData, setLoadingData] = useState(false)

  // Filters
  const [search, setSearch] = useState("")
  const [roleFilter, setRoleFilter] = useState("ALL")
  const [statusFilter, setStatusFilter] = useState("ALL")
  const [dateFilter, setDateFilter] = useState<"ALL" | "TODAY" | "7D" | "30D">("ALL")
  const [onlyDuplicates, setOnlyDuplicates] = useState(false)

  // Selected application drawer
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null)

  const loadDashboardData = useCallback(async (profile: StaffProfile) => {
    setLoadingData(true)
    try {
      const supabase = getSupabaseBrowserClient()

      const [appsRes, rolesRes, tplRes, notifRes] = await Promise.all([
        supabase
          .from("recruitment_applications")
          .select(
            "id, application_number, role_slug, role_title, department, status, rating, duplicate_flag, duplicate_notes, first_name, middle_name, surname, phone, email, residential_area, residential_city, residential_state, years_experience, passport_photo_path, kyc_status, guarantor_checked, interview_date, created_at"
          )
          .order("created_at", { ascending: false }),
        supabase
          .from("recruitment_roles")
          .select("*")
          .order("created_at", { ascending: true }),
        supabase
          .from("recruitment_notification_templates")
          .select("*")
          .order("event", { ascending: true }),
        supabase
          .from("recruitment_notifications")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(50),
      ])

      const appRows = (appsRes.data || []) as ApplicationListRow[]
      setApplications(appRows)
      setRoles((rolesRes.data || []) as AdminRoleRow[])
      setTemplates((tplRes.data || []) as NotificationTemplate[])
      setNotifications((notifRes.data || []) as RecruitmentNotification[])

      // Sign thumbnail previews in batch
      const photoPaths = appRows
        .map((a) => a.passport_photo_path)
        .filter(Boolean)
      if (photoPaths.length > 0) {
        const { data: signedBatch } = await supabase.storage
          .from("recruitment-documents")
          .createSignedUrls(photoPaths, 300)
        if (signedBatch) {
          const map: Record<string, string> = {}
          for (const item of signedBatch) {
            if (item.path && item.signedUrl) {
              map[item.path] = item.signedUrl
            }
          }
          setThumbUrls(map)
        }
      }

      if (profile.role === "admin" || profile.role === "hr") {
        const { data: logs } = await supabase
          .from("recruitment_audit_logs")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(100)
        setAuditLogs((logs || []) as AuditLogRow[])
      }

      if (profile.role === "admin") {
        const { data: profiles } = await supabase
          .from("staff_profiles")
          .select("*")
          .order("created_at", { ascending: true })
        setStaffList((profiles || []) as StaffProfile[])
      }
    } finally {
      setLoadingData(false)
    }
  }, [])

  useEffect(() => {
    const init = async () => {
      try {
        const supabase = getSupabaseBrowserClient()
        const {
          data: { session },
        } = await supabase.auth.getSession()
        if (!session?.user) {
          router.replace("/admin/login")
          return
        }
        const { data: profile } = await supabase
          .from("staff_profiles")
          .select("*")
          .eq("id", session.user.id)
          .maybeSingle()

        if (!profile || !profile.is_active) {
          await supabase.auth.signOut()
          router.replace("/admin/login")
          return
        }

        const staffProfile = profile as StaffProfile
        setStaff(staffProfile)
        await loadDashboardData(staffProfile)
      } finally {
        setBooting(false)
      }
    }
    void init()
  }, [router, loadDashboardData])

  const filteredApps = useMemo(() => {
    const q = search.trim().toLowerCase()
    const now = Date.now()
    return applications.filter((a) => {
      if (roleFilter !== "ALL" && a.role_slug !== roleFilter) return false
      if (statusFilter !== "ALL" && a.status !== statusFilter) return false
      if (onlyDuplicates && !a.duplicate_flag) return false
      if (dateFilter !== "ALL") {
        const diffDays = (now - new Date(a.created_at).getTime()) / 86400000
        if (dateFilter === "TODAY" && diffDays > 1) return false
        if (dateFilter === "7D" && diffDays > 7) return false
        if (dateFilter === "30D" && diffDays > 30) return false
      }
      if (q) {
        const hay = `${a.application_number} ${a.first_name} ${a.middle_name || ""} ${a.surname} ${a.phone} ${a.email} ${a.role_title}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [applications, search, roleFilter, statusFilter, dateFilter, onlyDuplicates])

  const stats = useMemo(() => {
    const total = applications.length
    const fresh = applications.filter((a) => a.status === "New").length
    const pipeline = applications.filter((a) =>
      ["Shortlisted", "Interview scheduled", "Guarantor checked"].includes(
        a.status
      )
    ).length
    const hired = applications.filter((a) => a.status === "Hired").length
    const duplicates = applications.filter((a) => a.duplicate_flag).length
    return { total, fresh, pipeline, hired, duplicates }
  }, [applications])

  const handleExportCsv = async (mode: "filtered" | "shortlist_hired") => {
    const rows =
      mode === "shortlist_hired"
        ? applications.filter((a) =>
            ["Shortlisted", "Interview scheduled", "Guarantor checked", "Hired"].includes(
              a.status
            )
          )
        : filteredApps

    const csv = buildSafeApplicationsCsv(rows)
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `stempark-recruitment-${mode}-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)

    const supabase = getSupabaseBrowserClient()
    await supabase.rpc("log_recruitment_audit", {
      p_action: "EXPORT_CSV",
      p_details: { mode, row_count: rows.length, includes_nin_bvn: false },
    })
    if (staff) void loadDashboardData(staff)
  }

  const handleSignOut = async () => {
    const supabase = getSupabaseBrowserClient()
    await supabase.auth.signOut()
    router.replace("/admin/login")
  }

  if (booting || !staff) {
    return (
      <div className="min-h-screen bg-[#f7f6f3] flex items-center justify-center text-[#636b78] font-sans">
        Loading STEM Park Recruitment Dashboard…
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f7f6f3] text-[#2a303c] font-sans">
      {/* Top Staff Navigation Bar */}
      <header className="sticky top-0 z-30 bg-[#1e2430] text-white border-b border-white/10">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="font-heading font-extrabold text-[18px] tracking-[0.5px]"
            >
              STEM PARK
            </Link>
            <span className="hidden sm:inline-block text-white/25">/</span>
            <span className="hidden sm:inline-block font-mono text-[12px] font-bold text-[#4cc384] uppercase">
              RECRUITMENT ADMIN
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <Link
              href="/careers"
              target="_blank"
              className="hidden md:inline-block text-[13px] font-semibold text-[#a3abb8] hover:text-white"
            >
              Public /careers ↗
            </Link>
            <div className="text-right hidden sm:block">
              <div className="text-[13px] font-bold leading-tight">
                {staff.full_name}
              </div>
              <div className="font-mono text-[10.5px] text-[#4cc384] uppercase">
                {staff.role.replace("_", " ")}
                {staff.department ? ` · ${staff.department}` : ""}
              </div>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              className="px-3.5 py-1.5 rounded-[10px] bg-white/10 hover:bg-white/20 text-[13px] font-semibold transition"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1320px] mx-auto px-5 sm:px-8 py-8 space-y-6">
        {/* Stat Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5">
          {[
            { label: "Total applications", value: stats.total, accent: "#2a303c" },
            { label: "New / unreviewed", value: stats.fresh, accent: "#1e69c6" },
            { label: "Shortlisted & pipeline", value: stats.pipeline, accent: "#d97706" },
            { label: "Hired", value: stats.hired, accent: "#1f9d55" },
            { label: "Duplicate ID flags", value: stats.duplicates, accent: "#dc2626" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-white border border-[#e2e4e8] rounded-[16px] px-4 py-3.5"
            >
              <span className="block font-mono text-[10.5px] font-bold text-[#636b78] uppercase">
                {stat.label}
              </span>
              <span
                className="font-heading font-extrabold text-[28px] leading-tight"
                style={{ color: stat.accent }}
              >
                {stat.value}
              </span>
            </div>
          ))}
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e2e4e8] pb-3">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: "applications", label: `Applications (${applications.length})`, show: true },
                { id: "roles", label: `Roles (${roles.length})`, show: true },
                { id: "templates", label: "Templates & Notifications", show: true },
                {
                  id: "audit",
                  label: "Audit Log",
                  show: staff.role === "admin" || staff.role === "hr",
                },
                { id: "staff", label: "Staff Access", show: staff.role === "admin" },
              ] as const
            )
              .filter((t) => t.show)
              .map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`px-4 py-2 rounded-[11px] text-[13.5px] font-bold transition ${
                    tab === t.id
                      ? "bg-[#1e2430] text-white"
                      : "bg-white border border-[#e2e4e8] text-[#636b78] hover:text-[#2a303c]"
                  }`}
                >
                  {t.label}
                </button>
              ))}
          </div>

          <button
            type="button"
            disabled={loadingData}
            onClick={() => void loadDashboardData(staff)}
            className="text-[13px] font-semibold text-[#636b78] hover:text-[#1f9d55]"
          >
            {loadingData ? "Refreshing…" : "↻ Refresh"}
          </button>
        </div>

        {/* ================= APPLICATIONS TAB ================= */}
        {tab === "applications" && (
          <div className="space-y-4">
            {/* Search & Filters Bar */}
            <div className="bg-white border border-[#e2e4e8] rounded-[18px] p-4 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 flex-1">
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name, phone, STP-REC-…"
                  className="px-3.5 py-2.5 rounded-[10px] border border-[#e2e4e8] bg-[#faf9f7] focus:bg-white text-[13.5px] focus:outline-none focus:border-[#1f9d55]"
                />
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="px-3 py-2.5 rounded-[10px] border border-[#e2e4e8] bg-[#faf9f7] text-[13.5px]"
                >
                  <option value="ALL">All roles</option>
                  {roles.map((r) => (
                    <option key={r.slug} value={r.slug}>
                      {r.title}
                    </option>
                  ))}
                </select>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-2.5 rounded-[10px] border border-[#e2e4e8] bg-[#faf9f7] text-[13.5px]"
                >
                  <option value="ALL">All statuses</option>
                  {APPLICATION_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <select
                  value={dateFilter}
                  onChange={(e) =>
                    setDateFilter(e.target.value as typeof dateFilter)
                  }
                  className="px-3 py-2.5 rounded-[10px] border border-[#e2e4e8] bg-[#faf9f7] text-[13.5px]"
                >
                  <option value="ALL">All dates</option>
                  <option value="TODAY">Last 24 hours</option>
                  <option value="7D">Last 7 days</option>
                  <option value="30D">Last 30 days</option>
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <label className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#636b78] cursor-pointer px-2">
                  <input
                    type="checkbox"
                    checked={onlyDuplicates}
                    onChange={(e) => setOnlyDuplicates(e.target.checked)}
                    className="accent-[#dc2626]"
                  />
                  Duplicates only
                </label>

                <button
                  type="button"
                  onClick={() => handleExportCsv("filtered")}
                  className="px-3.5 py-2.5 rounded-[10px] border border-[#e2e4e8] bg-[#faf9f7] hover:bg-white text-[13px] font-bold text-[#2a303c] whitespace-nowrap"
                >
                  Export CSV (no NIN/BVN)
                </button>
                <button
                  type="button"
                  onClick={() => handleExportCsv("shortlist_hired")}
                  className="px-3.5 py-2.5 rounded-[10px] bg-[#1f9d55] hover:bg-[#188346] text-white text-[13px] font-bold whitespace-nowrap"
                >
                  Export Shortlist / Hired
                </button>
              </div>
            </div>

            {/* Applications Table */}
            <div className="bg-white border border-[#e2e4e8] rounded-[20px] overflow-x-auto">
              {filteredApps.length === 0 ? (
                <div className="p-12 text-center space-y-2">
                  <p className="font-heading font-bold text-[17px] text-[#2a303c]">
                    No applications match your filters
                  </p>
                  <p className="text-[13.5px] text-[#636b78]">
                    New submissions from{" "}
                    <Link href="/careers" className="text-[#1f9d55] font-semibold underline">
                      /careers
                    </Link>{" "}
                    will appear here in real time.
                  </p>
                </div>
              ) : (
                <table className="w-full text-left border-collapse text-[13.5px]">
                  <thead>
                    <tr className="border-b border-[#e2e4e8] bg-[#faf9f7] font-mono text-[11px] text-[#636b78] uppercase">
                      <th className="py-3.5 px-4">Applicant</th>
                      <th className="py-3.5 px-4">Role</th>
                      <th className="py-3.5 px-4">Location</th>
                      <th className="py-3.5 px-4">Exp</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4">Rating</th>
                      <th className="py-3.5 px-4">Applied</th>
                      <th className="py-3.5 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e2e4e8]/70">
                    {filteredApps.map((a) => {
                      const thumb = thumbUrls[a.passport_photo_path]
                      const fullName = [a.first_name, a.middle_name, a.surname]
                        .filter(Boolean)
                        .join(" ")
                      return (
                        <tr
                          key={a.id}
                          onClick={() => setSelectedAppId(a.id)}
                          className="hover:bg-[#faf9f7] cursor-pointer transition-colors"
                        >
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-[10px] bg-[#f7f6f3] border border-[#e2e4e8] overflow-hidden flex-shrink-0 flex items-center justify-center">
                                {thumb ? (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img
                                    src={thumb}
                                    alt={fullName}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <span className="font-mono text-[11px] font-bold text-[#636b78]">
                                    {a.first_name.slice(0, 1)}
                                    {a.surname.slice(0, 1)}
                                  </span>
                                )}
                              </div>
                              <div>
                                <div className="font-bold text-[#2a303c] flex items-center gap-1.5">
                                  <span>{fullName}</span>
                                  {a.duplicate_flag && (
                                    <span
                                      title={a.duplicate_notes || "Duplicate NIN/BVN"}
                                      className="px-1.5 py-0.5 rounded bg-[#fef3c7] text-[#b45309] font-mono text-[10px] font-bold"
                                    >
                                      DUP
                                    </span>
                                  )}
                                </div>
                                <div className="font-mono text-[11.5px] text-[#636b78]">
                                  {a.application_number} · {a.phone}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-semibold text-[#2a303c]">
                              {a.role_title}
                            </div>
                            <div className="text-[12px] text-[#636b78]">
                              {a.department}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-[#636b78]">
                            {a.residential_area}, {a.residential_city}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-[13px] text-[#2a303c]">
                            {a.years_experience}y
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`inline-block px-2.5 py-1 rounded-full font-mono text-[11px] font-bold uppercase whitespace-nowrap ${statusBadgeStyle(
                                a.status
                              )}`}
                            >
                              {a.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-[#d97706] font-mono text-[13px] whitespace-nowrap">
                            {a.rating ? "★".repeat(a.rating) : "—"}
                          </td>
                          <td className="py-3.5 px-4 text-[12px] text-[#636b78] whitespace-nowrap">
                            {new Date(a.created_at).toLocaleDateString("en-NG", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <span className="text-[13px] font-bold text-[#1f9d55]">
                              Review →
                            </span>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* ================= ROLES TAB ================= */}
        {tab === "roles" && (
          <RolesManager
            roles={roles}
            staff={staff}
            onChanged={() => void loadDashboardData(staff)}
          />
        )}

        {/* ================= TEMPLATES TAB ================= */}
        {tab === "templates" && (
          <TemplatesManager
            templates={templates}
            notifications={notifications}
            staff={staff}
            onSaved={() => void loadDashboardData(staff)}
          />
        )}

        {/* ================= AUDIT LOG TAB ================= */}
        {tab === "audit" && <AuditLogViewer logs={auditLogs} />}

        {/* ================= STAFF ACCESS TAB ================= */}
        {tab === "staff" && staff.role === "admin" && (
          <StaffAccessManager
            staffList={staffList}
            currentStaff={staff}
            onChanged={() => void loadDashboardData(staff)}
          />
        )}
      </main>

      {/* Application Detail Slide-Over Drawer */}
      {selectedAppId && (
        <ApplicationDetailDrawer
          applicationId={selectedAppId}
          staff={staff}
          onClose={() => setSelectedAppId(null)}
          onUpdated={() => void loadDashboardData(staff)}
          onDeleted={() => {
            setSelectedAppId(null)
            void loadDashboardData(staff)
          }}
        />
      )}
    </div>
  )
}
