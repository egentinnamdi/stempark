"use client"

import React, { useState } from "react"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { RoleQuestion, formatNairaMonthly } from "@/lib/careers/roles"
import { AdminRoleRow, StaffProfile } from "@/lib/admin/types"

interface Props {
  roles: AdminRoleRow[]
  staff: StaffProfile
  onChanged: () => void
}

const inputClass =
  "w-full px-3 py-2.5 rounded-[10px] border border-[#e2e4e8] bg-[#faf9f7] focus:bg-white text-[14px] text-[#2a303c] focus:outline-none focus:border-[#1f9d55]"

const ACCENT_PRESETS = [
  "#1e69c6",
  "#eb3228",
  "#fa7d19",
  "#7c68c8",
  "#1f9d55",
  "#eec40a",
]

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

interface RoleFormState {
  id?: string
  title: string
  slug: string
  department: string
  monthly_salary: string
  summary: string
  employment_type: "Full-time" | "Part-time" | "Contract"
  shift_pattern: string
  location: string
  openings: string
  closing_date: string
  status: "Open" | "Closed"
  required_guarantors: number
  accent_color: string
  responsibilitiesText: string
  requirementsText: string
  role_questions: RoleQuestion[]
}

function emptyRoleForm(): RoleFormState {
  return {
    title: "",
    slug: "",
    department: "",
    monthly_salary: "50000",
    summary: "",
    employment_type: "Full-time",
    shift_pattern: "Shift rota · STEM Park runs 24 hours",
    location: "STEM Park, Life Camp, Abuja",
    openings: "1",
    closing_date: "31 January 2027",
    status: "Open",
    required_guarantors: 1,
    accent_color: "#1f9d55",
    responsibilitiesText: "",
    requirementsText: "At least 18 years old with valid NIN and BVN.",
    role_questions: [],
  }
}

function roleToForm(r: AdminRoleRow): RoleFormState {
  return {
    id: r.id,
    title: r.title,
    slug: r.slug,
    department: r.department,
    monthly_salary: r.monthly_salary ? String(r.monthly_salary) : "",
    summary: r.summary,
    employment_type: r.employment_type,
    shift_pattern: r.shift_pattern,
    location: r.location,
    openings: String(r.openings),
    closing_date: r.closing_date,
    status: r.status,
    required_guarantors: r.required_guarantors,
    accent_color: r.accent_color,
    responsibilitiesText: (r.responsibilities || []).join("\n"),
    requirementsText: (r.requirements || []).join("\n"),
    role_questions: Array.isArray(r.role_questions) ? r.role_questions : [],
  }
}

export function RolesManager({ roles, staff, onChanged }: Props) {
  const canEdit = staff.role === "admin" || staff.role === "hr"
  const [editingForm, setEditingForm] = useState<RoleFormState | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  const handleToggleStatus = async (role: AdminRoleRow) => {
    if (!canEdit) return
    setBusyId(role.id)
    try {
      const supabase = getSupabaseBrowserClient()
      const nextStatus = role.status === "Open" ? "Closed" : "Open"
      const { error: err } = await supabase
        .from("recruitment_roles")
        .update({ status: nextStatus, updated_at: new Date().toISOString() })
        .eq("id", role.id)
      if (err) alert(err.message)
      else onChanged()
    } finally {
      setBusyId(null)
    }
  }

  const handleDuplicate = async (role: AdminRoleRow) => {
    if (!canEdit) return
    setBusyId(role.id)
    try {
      const supabase = getSupabaseBrowserClient()
      const suffix = Math.random().toString(36).slice(2, 6)
      const { error: err } = await supabase.from("recruitment_roles").insert({
        slug: `${role.slug}-${suffix}`,
        title: `${role.title} (Copy)`,
        department: role.department,
        monthly_salary: role.monthly_salary,
        summary: role.summary,
        responsibilities: role.responsibilities,
        requirements: role.requirements,
        role_questions: role.role_questions,
        employment_type: role.employment_type,
        shift_pattern: role.shift_pattern,
        location: role.location,
        openings: role.openings,
        closing_date: role.closing_date,
        status: "Closed",
        required_guarantors: role.required_guarantors,
        accent_color: role.accent_color,
      })
      if (err) alert(err.message)
      else onChanged()
    } finally {
      setBusyId(null)
    }
  }

  const handleSaveForm = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingForm) return
    setError(null)
    if (!editingForm.title.trim() || !editingForm.department.trim()) {
      setError("Title and department are required.")
      return
    }
    const finalSlug = slugify(editingForm.slug || editingForm.title)
    if (!finalSlug) {
      setError("Valid URL slug is required.")
      return
    }

    setSaving(true)
    try {
      const supabase = getSupabaseBrowserClient()
      const payload = {
        slug: finalSlug,
        title: editingForm.title.trim(),
        department: editingForm.department.trim(),
        monthly_salary: editingForm.monthly_salary
          ? Number(editingForm.monthly_salary)
          : null,
        summary: editingForm.summary.trim(),
        employment_type: editingForm.employment_type,
        shift_pattern: editingForm.shift_pattern.trim(),
        location: editingForm.location.trim(),
        openings: Math.max(1, Number(editingForm.openings) || 1),
        closing_date: editingForm.closing_date.trim() || "Open until filled",
        status: editingForm.status,
        required_guarantors: editingForm.required_guarantors,
        accent_color: editingForm.accent_color,
        responsibilities: editingForm.responsibilitiesText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        requirements: editingForm.requirementsText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        role_questions: editingForm.role_questions.filter((q) =>
          q.label.trim()
        ),
        updated_at: new Date().toISOString(),
      }

      if (editingForm.id) {
        const { error: updErr } = await supabase
          .from("recruitment_roles")
          .update(payload)
          .eq("id", editingForm.id)
        if (updErr) {
          setError(updErr.message)
          return
        }
      } else {
        const { error: insErr } = await supabase
          .from("recruitment_roles")
          .insert(payload)
        if (insErr) {
          setError(insErr.message)
          return
        }
      }

      setEditingForm(null)
      onChanged()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading font-extrabold text-[20px] text-[#2a303c]">
            Recruitment roles
          </h2>
          <p className="text-[13.5px] text-[#636b78]">
            Roles marked <strong className="text-[#1f9d55]">Open</strong> appear
            immediately on <span className="font-mono">/careers</span>.
          </p>
        </div>
        {canEdit && !editingForm && (
          <button
            type="button"
            onClick={() => setEditingForm(emptyRoleForm())}
            className="bg-[#1f9d55] hover:bg-[#188346] text-white font-bold text-[13.5px] px-4 py-2.5 rounded-[12px] transition"
          >
            + New role
          </button>
        )}
      </div>

      {/* Create / Edit Role Editor */}
      {editingForm && canEdit && (
        <form
          onSubmit={handleSaveForm}
          className="bg-white border border-[#1f9d55]/40 rounded-[20px] p-6 space-y-5 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-heading font-extrabold text-[18px] text-[#2a303c]">
              {editingForm.id ? `Edit: ${editingForm.title}` : "Create new role"}
            </h3>
            <button
              type="button"
              onClick={() => setEditingForm(null)}
              className="text-[13px] font-semibold text-[#636b78] hover:text-[#2a303c]"
            >
              Cancel
            </button>
          </div>

          {error && (
            <div className="bg-[#fce4e4] rounded-[10px] p-3 text-[13px] font-medium text-[#dc2626]">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-[12px] font-bold text-[#636b78] uppercase mb-1">
                Role title *
              </label>
              <input
                type="text"
                required
                value={editingForm.title}
                onChange={(e) =>
                  setEditingForm((f) =>
                    f
                      ? {
                          ...f,
                          title: e.target.value,
                          slug: f.id ? f.slug : slugify(e.target.value),
                        }
                      : null
                  )
                }
                placeholder="e.g. Bartender"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-[12px] font-bold text-[#636b78] uppercase mb-1">
                URL slug *
              </label>
              <input
                type="text"
                required
                value={editingForm.slug}
                onChange={(e) =>
                  setEditingForm((f) =>
                    f ? { ...f, slug: slugify(e.target.value) } : null
                  )
                }
                placeholder="bartender"
                className={`${inputClass} font-mono`}
              />
            </div>

            <div>
              <label className="block text-[12px] font-bold text-[#636b78] uppercase mb-1">
                Department *
              </label>
              <input
                type="text"
                required
                value={editingForm.department}
                onChange={(e) =>
                  setEditingForm((f) =>
                    f ? { ...f, department: e.target.value } : null
                  )
                }
                placeholder="Kitchen / Facilities / Front desk"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-bold text-[#636b78] uppercase mb-1">
              One-line summary *
            </label>
            <input
              type="text"
              required
              value={editingForm.summary}
              onChange={(e) =>
                setEditingForm((f) =>
                  f ? { ...f, summary: e.target.value } : null
                )
              }
              placeholder="Short description shown on the public careers card"
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div>
              <label className="block text-[12px] font-bold text-[#636b78] uppercase mb-1">
                Salary (₦/mo)
              </label>
              <input
                type="number"
                value={editingForm.monthly_salary}
                onChange={(e) =>
                  setEditingForm((f) =>
                    f ? { ...f, monthly_salary: e.target.value } : null
                  )
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-[12px] font-bold text-[#636b78] uppercase mb-1">
                Openings
              </label>
              <input
                type="number"
                min={1}
                value={editingForm.openings}
                onChange={(e) =>
                  setEditingForm((f) =>
                    f ? { ...f, openings: e.target.value } : null
                  )
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-[12px] font-bold text-[#636b78] uppercase mb-1">
                Type
              </label>
              <select
                value={editingForm.employment_type}
                onChange={(e) =>
                  setEditingForm((f) =>
                    f
                      ? {
                          ...f,
                          employment_type: e.target
                            .value as RoleFormState["employment_type"],
                        }
                      : null
                  )
                }
                className={inputClass}
              >
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-bold text-[#636b78] uppercase mb-1">
                Status
              </label>
              <select
                value={editingForm.status}
                onChange={(e) =>
                  setEditingForm((f) =>
                    f
                      ? {
                          ...f,
                          status: e.target.value as "Open" | "Closed",
                        }
                      : null
                  )
                }
                className={inputClass}
              >
                <option value="Open">Open</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-bold text-[#636b78] uppercase mb-1">
                Guarantors
              </label>
              <select
                value={editingForm.required_guarantors}
                onChange={(e) =>
                  setEditingForm((f) =>
                    f
                      ? { ...f, required_guarantors: Number(e.target.value) }
                      : null
                  )
                }
                className={inputClass}
              >
                <option value={1}>1 guarantor</option>
                <option value={2}>2 guarantors</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[12px] font-bold text-[#636b78] uppercase mb-1">
                Closing date
              </label>
              <input
                type="text"
                value={editingForm.closing_date}
                onChange={(e) =>
                  setEditingForm((f) =>
                    f ? { ...f, closing_date: e.target.value } : null
                  )
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-[12px] font-bold text-[#636b78] uppercase mb-1">
                Accent colour
              </label>
              <div className="flex items-center gap-2 pt-1.5">
                {ACCENT_PRESETS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() =>
                      setEditingForm((f) =>
                        f ? { ...f, accent_color: c } : null
                      )
                    }
                    className={`w-7 h-7 rounded-full border-2 ${
                      editingForm.accent_color === c
                        ? "border-[#1e2430] scale-110"
                        : "border-transparent"
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[12px] font-bold text-[#636b78] uppercase mb-1">
                Responsibilities (one per line)
              </label>
              <textarea
                rows={4}
                value={editingForm.responsibilitiesText}
                onChange={(e) =>
                  setEditingForm((f) =>
                    f ? { ...f, responsibilitiesText: e.target.value } : null
                  )
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-[12px] font-bold text-[#636b78] uppercase mb-1">
                Requirements (one per line)
              </label>
              <textarea
                rows={4}
                value={editingForm.requirementsText}
                onChange={(e) =>
                  setEditingForm((f) =>
                    f ? { ...f, requirementsText: e.target.value } : null
                  )
                }
                className={inputClass}
              />
            </div>
          </div>

          {/* Dynamic Role-Specific Questions Builder */}
          <div className="pt-3 border-t border-[#e2e4e8]/80 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-bold text-[#2a303c]">
                Role-specific questions (shown in Step 2)
              </span>
              <button
                type="button"
                onClick={() =>
                  setEditingForm((f) =>
                    f
                      ? {
                          ...f,
                          role_questions: [
                            ...f.role_questions,
                            {
                              id: `q_${Date.now()}`,
                              label: "",
                              type: "yes_no",
                              required: true,
                            },
                          ],
                        }
                      : null
                  )
                }
                className="text-[12.5px] font-bold text-[#1f9d55] hover:underline"
              >
                + Add question
              </button>
            </div>

            {editingForm.role_questions.map((q, idx) => (
              <div
                key={q.id}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-[#faf9f7] border border-[#e2e4e8] rounded-[12px] p-3"
              >
                <input
                  type="text"
                  value={q.label}
                  placeholder="Question text"
                  onChange={(e) => {
                    const next = [...editingForm.role_questions]
                    next[idx] = { ...q, label: e.target.value }
                    setEditingForm((f) =>
                      f ? { ...f, role_questions: next } : null
                    )
                  }}
                  className={`${inputClass} sm:col-span-7`}
                />
                <select
                  value={q.type}
                  onChange={(e) => {
                    const next = [...editingForm.role_questions]
                    next[idx] = {
                      ...q,
                      type: e.target.value as RoleQuestion["type"],
                    }
                    setEditingForm((f) =>
                      f ? { ...f, role_questions: next } : null
                    )
                  }}
                  className={`${inputClass} sm:col-span-3`}
                >
                  <option value="yes_no">Yes / No</option>
                  <option value="text">Short text</option>
                  <option value="select">Dropdown</option>
                </select>
                <button
                  type="button"
                  onClick={() => {
                    const next = editingForm.role_questions.filter(
                      (_, i) => i !== idx
                    )
                    setEditingForm((f) =>
                      f ? { ...f, role_questions: next } : null
                    )
                  }}
                  className="sm:col-span-2 text-[12.5px] font-bold text-[#dc2626] hover:underline"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="bg-[#1f9d55] hover:bg-[#188346] disabled:opacity-60 text-white font-bold text-[14px] px-6 py-3 rounded-[12px] transition"
            >
              {saving ? "Saving…" : "Save role"}
            </button>
            <button
              type="button"
              onClick={() => setEditingForm(null)}
              className="px-4 py-3 rounded-[12px] border border-[#e2e4e8] text-[14px] font-semibold text-[#636b78]"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Roles Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {roles.map((r) => (
          <div
            key={r.id}
            className="bg-white border border-[#e2e4e8] rounded-[18px] p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: r.accent_color }}
                  />
                  <span className="font-mono text-[11px] font-bold text-[#636b78] uppercase">
                    {r.department}
                  </span>
                </div>
                <span
                  className={`font-mono text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full ${
                    r.status === "Open"
                      ? "bg-[#e3f4ea] text-[#1f9d55]"
                      : "bg-[#f3f4f6] text-[#6b7280]"
                  }`}
                >
                  {r.status}
                </span>
              </div>

              <h3 className="font-heading font-extrabold text-[19px] text-[#2a303c]">
                {r.title}
              </h3>
              <p className="text-[13.5px] text-[#636b78] leading-[1.45]">
                {r.summary}
              </p>

              <p className="font-mono text-[12px] text-[#2a303c] pt-1">
                {r.monthly_salary ? `${formatNairaMonthly(r.monthly_salary)}/mo` : "Salary TBD"}{" "}
                · {r.openings} openings · {r.required_guarantors} guarantor(s) ·{" "}
                {(r.role_questions || []).length} custom Qs
              </p>
            </div>

            {canEdit && (
              <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#e2e4e8]/70">
                <button
                  type="button"
                  onClick={() => setEditingForm(roleToForm(r))}
                  className="px-3 py-1.5 rounded-[9px] border border-[#e2e4e8] bg-[#faf9f7] hover:bg-white text-[12.5px] font-bold text-[#2a303c]"
                >
                  Edit
                </button>
                <button
                  type="button"
                  disabled={busyId === r.id}
                  onClick={() => handleToggleStatus(r)}
                  className="px-3 py-1.5 rounded-[9px] border border-[#e2e4e8] bg-[#faf9f7] hover:bg-white text-[12.5px] font-bold text-[#1f9d55]"
                >
                  {r.status === "Open" ? "Close role" : "Re-open role"}
                </button>
                <button
                  type="button"
                  disabled={busyId === r.id}
                  onClick={() => handleDuplicate(r)}
                  className="px-3 py-1.5 rounded-[9px] border border-[#e2e4e8] bg-[#faf9f7] hover:bg-white text-[12.5px] font-semibold text-[#636b78]"
                >
                  Duplicate
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
