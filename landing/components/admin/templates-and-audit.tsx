"use client"

import React, { useState } from "react"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import {
  AuditLogRow,
  NotificationTemplate,
  RecruitmentNotification,
  StaffProfile,
  StaffRole,
} from "@/lib/admin/types"

const inputClass =
  "w-full px-3 py-2.5 rounded-[10px] border border-[#e2e4e8] bg-[#faf9f7] focus:bg-white text-[13.5px] text-[#2a303c] focus:outline-none focus:border-[#1f9d55]"

export function TemplatesManager({
  templates,
  notifications,
  staff,
  onSaved,
}: {
  templates: NotificationTemplate[]
  notifications: RecruitmentNotification[]
  staff: StaffProfile
  onSaved: () => void
}) {
  const canEdit = staff.role === "admin" || staff.role === "hr"
  const [drafts, setDrafts] = useState<Record<string, { subject: string; body: string }>>(
    () =>
      Object.fromEntries(
        templates.map((t) => [t.event, { subject: t.subject, body: t.body }])
      )
  )
  const [savingEvent, setSavingEvent] = useState<string | null>(null)
  const [savedEvent, setSavedEvent] = useState<string | null>(null)

  const handleSave = async (event: string) => {
    if (!canEdit) return
    const current = drafts[event]
    if (!current) return
    setSavingEvent(event)
    setSavedEvent(null)
    try {
      const supabase = getSupabaseBrowserClient()
      const { error } = await supabase
        .from("recruitment_notification_templates")
        .update({
          subject: current.subject,
          body: current.body,
          updated_at: new Date().toISOString(),
        })
        .eq("event", event)
      if (error) alert(error.message)
      else {
        setSavedEvent(event)
        onSaved()
      }
    } finally {
      setSavingEvent(null)
    }
  }

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <div>
          <h2 className="font-heading font-extrabold text-[20px] text-[#2a303c]">
            Notification message templates
          </h2>
          <p className="text-[13.5px] text-[#636b78]">
            Triggered automatically when applicants submit or change stage. Placeholders:{" "}
            <span className="font-mono text-[12px] text-[#2a303c]">
              {"{{first_name}} {{role_title}} {{application_number}} {{interview_date}} {{interview_time}} {{interview_location}}"}
            </span>
          </p>
        </div>

        <div className="space-y-4">
          {templates.map((t) => {
            const val = drafts[t.event] ?? { subject: t.subject, body: t.body }
            return (
              <div
                key={t.event}
                className="bg-white border border-[#e2e4e8] rounded-[18px] p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-heading font-extrabold text-[16px] text-[#2a303c]">
                    {t.event}
                  </span>
                  {savedEvent === t.event && (
                    <span className="text-[12.5px] font-bold text-[#1f9d55]">
                      ✓ Saved
                    </span>
                  )}
                </div>

                <div>
                  <label className="block text-[11.5px] font-bold text-[#636b78] uppercase mb-1">
                    Subject
                  </label>
                  <input
                    type="text"
                    disabled={!canEdit}
                    value={val.subject}
                    onChange={(e) =>
                      setDrafts((prev) => ({
                        ...prev,
                        [t.event]: { ...val, subject: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-[11.5px] font-bold text-[#636b78] uppercase mb-1">
                    Message body (never include NIN or BVN)
                  </label>
                  <textarea
                    rows={3}
                    disabled={!canEdit}
                    value={val.body}
                    onChange={(e) =>
                      setDrafts((prev) => ({
                        ...prev,
                        [t.event]: { ...val, body: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>

                {canEdit && (
                  <button
                    type="button"
                    disabled={savingEvent === t.event}
                    onClick={() => handleSave(t.event)}
                    className="bg-[#1e2430] hover:bg-[#2a303c] disabled:opacity-50 text-white font-bold text-[13px] px-4 py-2 rounded-[10px]"
                  >
                    {savingEvent === t.event ? "Saving…" : "Save template"}
                  </button>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Recent Notifications Log */}
      <div className="space-y-3">
        <h3 className="font-heading font-extrabold text-[18px] text-[#2a303c]">
          Recent queued notifications ({notifications.length})
        </h3>
        <div className="bg-white border border-[#e2e4e8] rounded-[18px] overflow-hidden">
          {notifications.length === 0 ? (
            <div className="p-8 text-center text-[14px] text-[#636b78]">
              No notifications queued yet.
            </div>
          ) : (
            <div className="divide-y divide-[#e2e4e8]">
              {notifications.slice(0, 30).map((nt) => (
                <div key={nt.id} className="p-4 text-[13px] space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-[#2a303c]">
                      {nt.event} → {nt.recipient_email || nt.recipient_phone}
                    </span>
                    <span className="font-mono text-[11px] text-[#636b78]">
                      {new Date(nt.created_at).toLocaleString("en-NG")}
                    </span>
                  </div>
                  <p className="text-[#636b78]">{nt.body}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export function AuditLogViewer({ logs }: { logs: AuditLogRow[] }) {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-heading font-extrabold text-[20px] text-[#2a303c]">
          Security &amp; document audit log
        </h2>
        <p className="text-[13.5px] text-[#636b78]">
          Records every application view, identity document preview/download,
          status update, CSV export, and deletion (NDPA 2023 accountability).
        </p>
      </div>

      <div className="bg-white border border-[#e2e4e8] rounded-[18px] overflow-x-auto">
        {logs.length === 0 ? (
          <div className="p-10 text-center text-[14px] text-[#636b78]">
            No audit events recorded yet.
          </div>
        ) : (
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="border-b border-[#e2e4e8] bg-[#faf9f7] font-mono text-[11px] text-[#636b78] uppercase">
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Staff member</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2e4e8]/70">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-[#faf9f7]/60">
                  <td className="py-3 px-4 whitespace-nowrap font-mono text-[12px] text-[#636b78]">
                    {new Date(log.created_at).toLocaleString("en-NG")}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className="font-semibold text-[#2a303c]">
                      {log.actor_email}
                    </span>{" "}
                    <span className="font-mono text-[10.5px] uppercase text-[#636b78] bg-[#f7f6f3] px-1.5 py-0.5 rounded">
                      {log.actor_role}
                    </span>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap font-mono font-bold text-[12px] text-[#1e2430]">
                    {log.action}
                  </td>
                  <td className="py-3 px-4 text-[#636b78] font-mono text-[11.5px] max-w-md truncate">
                    {JSON.stringify(log.details)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

export function StaffAccessManager({
  staffList,
  currentStaff,
  onChanged,
}: {
  staffList: StaffProfile[]
  currentStaff: StaffProfile
  onChanged: () => void
}) {
  const [busyId, setBusyId] = useState<string | null>(null)

  const updateStaff = async (
    id: string,
    patch: Partial<Pick<StaffProfile, "role" | "department" | "is_active">>
  ) => {
    setBusyId(id)
    try {
      const supabase = getSupabaseBrowserClient()
      const { error } = await supabase
        .from("staff_profiles")
        .update({ ...patch, updated_at: new Date().toISOString() })
        .eq("id", id)
      if (error) alert(error.message)
      else onChanged()
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-heading font-extrabold text-[20px] text-[#2a303c]">
          Staff access levels
        </h2>
        <p className="text-[13.5px] text-[#636b78]">
          <strong>Admin</strong>: full access + erasure · <strong>HR</strong>:
          all roles &amp; unmasked IDs · <strong>Department Head</strong>: own
          department only with NIN/BVN strictly masked.
        </p>
      </div>

      <div className="bg-white border border-[#e2e4e8] rounded-[18px] overflow-x-auto">
        <table className="w-full text-left border-collapse text-[13.5px]">
          <thead>
            <tr className="border-b border-[#e2e4e8] bg-[#faf9f7] font-mono text-[11px] text-[#636b78] uppercase">
              <th className="py-3 px-4">Staff</th>
              <th className="py-3 px-4">Role</th>
              <th className="py-3 px-4">Department scope</th>
              <th className="py-3 px-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e2e4e8]/70">
            {staffList.map((s) => (
              <tr key={s.id}>
                <td className="py-3.5 px-4">
                  <div className="font-bold text-[#2a303c]">{s.full_name}</div>
                  <div className="text-[12px] text-[#636b78]">{s.email}</div>
                </td>
                <td className="py-3.5 px-4">
                  <select
                    disabled={busyId === s.id || s.id === currentStaff.id}
                    value={s.role}
                    onChange={(e) =>
                      updateStaff(s.id, { role: e.target.value as StaffRole })
                    }
                    className="px-2.5 py-1.5 rounded-[8px] border border-[#e2e4e8] bg-[#faf9f7] text-[13px]"
                  >
                    <option value="admin">Admin</option>
                    <option value="hr">HR</option>
                    <option value="department_head">Department Head</option>
                  </select>
                </td>
                <td className="py-3.5 px-4">
                  <input
                    type="text"
                    disabled={busyId === s.id || s.role !== "department_head"}
                    defaultValue={s.department || ""}
                    placeholder={
                      s.role === "department_head"
                        ? "e.g. Kitchen"
                        : "All departments"
                    }
                    onBlur={(e) => {
                      if (
                        s.role === "department_head" &&
                        e.target.value !== (s.department || "")
                      ) {
                        void updateStaff(s.id, {
                          department: e.target.value.trim() || null,
                        })
                      }
                    }}
                    className="px-2.5 py-1.5 rounded-[8px] border border-[#e2e4e8] bg-[#faf9f7] text-[13px] w-44"
                  />
                </td>
                <td className="py-3.5 px-4">
                  <button
                    type="button"
                    disabled={busyId === s.id || s.id === currentStaff.id}
                    onClick={() =>
                      updateStaff(s.id, { is_active: !s.is_active })
                    }
                    className={`px-3 py-1 rounded-full font-mono text-[11px] font-bold uppercase ${
                      s.is_active
                        ? "bg-[#e3f4ea] text-[#1f9d55]"
                        : "bg-[#fee2e2] text-[#dc2626]"
                    }`}
                  >
                    {s.is_active ? "Active" : "Disabled"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
