"use client"

import React, { useEffect, useState } from "react"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import {
  APPLICATION_STATUSES,
  ApplicationDetail,
  ApplicationStatus,
  KYC_STATUSES,
  KycStatus,
  StaffProfile,
  statusBadgeStyle,
} from "@/lib/admin/types"

interface Props {
  applicationId: string
  staff: StaffProfile
  onClose: () => void
  onUpdated: () => void
  onDeleted: () => void
}

const inputClass =
  "w-full px-3 py-2.5 rounded-[10px] border border-[#e2e4e8] bg-[#faf9f7] focus:bg-white text-[14px] text-[#2a303c] focus:outline-none focus:border-[#1f9d55]"

export function ApplicationDetailDrawer({
  applicationId,
  staff,
  onClose,
  onUpdated,
  onDeleted,
}: Props) {
  const [detail, setDetail] = useState<ApplicationDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [passportUrl, setPassportUrl] = useState<string | null>(null)
  const [revealPii, setRevealPii] = useState(false)

  // Editable workflow state
  const [status, setStatus] = useState<ApplicationStatus>("New")
  const [rating, setRating] = useState<number>(0)
  const [kycStatus, setKycStatus] = useState<KycStatus>("Not checked")
  const [interviewDate, setInterviewDate] = useState("")
  const [interviewTime, setInterviewTime] = useState("")
  const [interviewLocation, setInterviewLocation] = useState(
    "STEM Park, Life Camp, Abuja"
  )
  const [interviewNotes, setInterviewNotes] = useState("")
  const [guarantorChecked, setGuarantorChecked] = useState(false)
  const [guarantorCheckNotes, setGuarantorCheckNotes] = useState("")

  const [saving, setSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState<string | null>(null)

  const [newNote, setNewNote] = useState("")
  const [addingNote, setAddingNote] = useState(false)
  const [uploadingSignedForm, setUploadingSignedForm] = useState(false)

  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const loadDetail = async () => {
    setLoading(true)
    setError(null)
    try {
      const supabase = getSupabaseBrowserClient()
      const { data, error: rpcErr } = await supabase.rpc(
        "get_recruitment_application_detail",
        { p_application_id: applicationId }
      )
      if (rpcErr || !data) {
        setError(rpcErr?.message || "Could not load application details.")
        return
      }
      const app = data as ApplicationDetail
      setDetail(app)
      setStatus(app.status)
      setRating(app.rating ?? 0)
      setKycStatus(app.kyc_status)
      setInterviewDate(app.interview_date ?? "")
      setInterviewTime(app.interview_time ?? "")
      setInterviewLocation(
        app.interview_location || "STEM Park, Life Camp, Abuja"
      )
      setInterviewNotes(app.interview_notes ?? "")
      setGuarantorChecked(app.guarantor_checked)
      setGuarantorCheckNotes(app.guarantor_check_notes ?? "")

      if (app.passport_photo_path) {
        const { data: signed } = await supabase.storage
          .from("recruitment-documents")
          .createSignedUrl(app.passport_photo_path, 120)
        if (signed?.signedUrl) setPassportUrl(signed.signedUrl)
      }
    } catch {
      setError("Failed to fetch application details.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadDetail()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [applicationId])

  const openDocument = async (
    path: string | null,
    docLabel: string,
    download = false
  ) => {
    if (!path || !detail) return
    const supabase = getSupabaseBrowserClient()
    const { data, error: signErr } = await supabase.storage
      .from("recruitment-documents")
      .createSignedUrl(path, 60, download ? { download: `${detail.application_number}-${docLabel}` } : undefined)

    if (signErr || !data?.signedUrl) {
      alert(`Could not generate signed link: ${signErr?.message || "unknown error"}`)
      return
    }

    await supabase.rpc("log_recruitment_audit", {
      p_action: download ? "DOWNLOAD_IDENTITY_DOC" : "VIEW_IDENTITY_DOC",
      p_application_id: detail.id,
      p_details: {
        application_number: detail.application_number,
        document: docLabel,
      },
    })

    window.open(data.signedUrl, "_blank", "noopener,noreferrer")
  }

  const handleSaveChanges = async () => {
    if (!detail) return
    setSaving(true)
    setSaveMessage(null)
    try {
      const supabase = getSupabaseBrowserClient()
      const { error: updErr } = await supabase.rpc(
        "update_recruitment_application",
        {
          p_application_id: detail.id,
          p_status: status,
          p_rating: rating > 0 ? rating : null,
          p_kyc_status: kycStatus,
          p_interview_date: interviewDate || null,
          p_interview_time: interviewTime || null,
          p_interview_location: interviewLocation || null,
          p_interview_notes: interviewNotes || null,
          p_guarantor_checked: guarantorChecked,
          p_guarantor_check_notes: guarantorCheckNotes || null,
        }
      )
      if (updErr) {
        setSaveMessage(`Error: ${updErr.message}`)
        return
      }
      setSaveMessage("Saved! Applicant notification queued if status changed.")
      await loadDetail()
      onUpdated()
    } finally {
      setSaving(false)
    }
  }

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!detail || !newNote.trim()) return
    setAddingNote(true)
    try {
      const supabase = getSupabaseBrowserClient()
      const { error: noteErr } = await supabase.from("recruitment_notes").insert({
        application_id: detail.id,
        author_id: staff.id,
        author_name: staff.full_name,
        note: newNote.trim(),
      })
      if (noteErr) {
        alert(noteErr.message)
        return
      }
      setNewNote("")
      await loadDetail()
    } finally {
      setAddingNote(false)
    }
  }

  const handleUploadSignedGuarantorForm = async (file: File | undefined) => {
    if (!file || !detail) return
    setUploadingSignedForm(true)
    try {
      const supabase = getSupabaseBrowserClient()
      const ext = file.name.split(".").pop()?.toLowerCase() || "pdf"
      const path = `signed-guarantor/${crypto.randomUUID()}.${ext}`
      const { error: upErr } = await supabase.storage
        .from("recruitment-documents")
        .upload(path, file, {
          contentType: file.type || "application/pdf",
          upsert: false,
        })
      if (upErr) {
        alert(`Upload failed: ${upErr.message}`)
        return
      }
      await supabase.rpc("update_recruitment_application", {
        p_application_id: detail.id,
        p_signed_guarantor_form_path: path,
      })
      await loadDetail()
      onUpdated()
    } finally {
      setUploadingSignedForm(false)
    }
  }

  const handleDeleteApplication = async () => {
    if (!detail || staff.role !== "admin") return
    setDeleting(true)
    try {
      const supabase = getSupabaseBrowserClient()
      const { data, error: delErr } = await supabase.rpc(
        "delete_recruitment_application",
        { p_application_id: detail.id }
      )
      if (delErr) {
        alert(`Delete failed: ${delErr.message}`)
        return
      }
      const res = data as { ok: boolean; storage_paths?: string[] }
      if (res?.storage_paths && res.storage_paths.length > 0) {
        await supabase.storage
          .from("recruitment-documents")
          .remove(res.storage_paths)
      }
      onDeleted()
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#1e2430]/45 backdrop-blur-[2px] flex justify-end">
      <div className="w-full max-w-[820px] bg-[#f7f6f3] h-full overflow-y-auto shadow-2xl border-l border-[#e2e4e8] flex flex-col">
        {/* Sticky Drawer Header */}
        <div className="sticky top-0 z-20 bg-white border-b border-[#e2e4e8] px-6 py-4 flex items-center justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] font-bold text-[#636b78] uppercase">
              {detail?.application_number || "Loading…"}
            </p>
            <h2 className="font-heading font-extrabold text-[20px] text-[#2a303c]">
              {detail
                ? [detail.first_name, detail.middle_name, detail.surname]
                    .filter(Boolean)
                    .join(" ")
                : "Application Detail"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 rounded-[10px] border border-[#e2e4e8] bg-white hover:bg-[#f7f6f3] text-[13.5px] font-semibold text-[#2a303c]"
          >
            Close ✕
          </button>
        </div>

        <div className="p-6 space-y-6 flex-1">
          {loading ? (
            <div className="bg-white rounded-[18px] border border-[#e2e4e8] p-12 text-center text-[#636b78]">
              Loading applicant record…
            </div>
          ) : error || !detail ? (
            <div className="bg-[#fce4e4] rounded-[16px] p-5 text-[#dc2626] font-medium">
              {error || "Application could not be loaded."}
            </div>
          ) : (
            <>
              {/* Duplicate NIN/BVN Flag Warning */}
              {detail.duplicate_flag && (
                <div className="bg-[#fef3c7] border border-[#f59e0b]/40 rounded-[16px] p-4 text-[13.5px] text-[#92400e]">
                  <strong className="block font-bold">
                    ⚠ Duplicate Identity Flag
                  </strong>
                  {detail.duplicate_notes ||
                    "This applicant's NIN or BVN matches another application on record."}
                </div>
              )}

              {/* Applicant Top Summary Card */}
              <div className="bg-white border border-[#e2e4e8] rounded-[20px] p-5 flex flex-col sm:flex-row gap-5 items-start">
                <div className="w-24 h-24 rounded-[16px] bg-[#f7f6f3] border border-[#e2e4e8] overflow-hidden flex-shrink-0 flex items-center justify-center">
                  {passportUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={passportUrl}
                      alt={detail.first_name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="font-mono text-[11px] text-[#636b78]">
                      NO PHOTO
                    </span>
                  )}
                </div>

                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2.5 py-1 rounded-full font-mono text-[11px] font-bold uppercase ${statusBadgeStyle(
                        detail.status
                      )}`}
                    >
                      {detail.status}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-[#f7f6f3] border border-[#e2e4e8] font-mono text-[11px] font-bold text-[#636b78]">
                      {detail.role_title} · {detail.department}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-[#f7f6f3] font-mono text-[11px] text-[#636b78]">
                      KYC: {detail.kyc_status}
                    </span>
                  </div>

                  <p className="text-[14px] text-[#2a303c] font-medium">
                    {detail.phone}
                    {detail.alt_phone ? ` / ${detail.alt_phone}` : ""} ·{" "}
                    {detail.email}
                  </p>
                  <p className="text-[13px] text-[#636b78]">
                    {detail.residential_address}, {detail.residential_area},{" "}
                    {detail.residential_city}, {detail.residential_state}
                  </p>
                  <p className="text-[12px] text-[#636b78]">
                    Applied {new Date(detail.created_at).toLocaleString("en-NG")}
                  </p>
                </div>
              </div>

              {/* Workflow, Interview & Guarantor Check Panel */}
              <div className="bg-white border border-[#e2e4e8] rounded-[20px] p-5 space-y-5">
                <h3 className="font-heading font-extrabold text-[17px] text-[#2a303c]">
                  Review workflow &amp; actions
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[12px] font-bold text-[#636b78] uppercase mb-1">
                      Stage / Status
                    </label>
                    <select
                      value={status}
                      onChange={(e) =>
                        setStatus(e.target.value as ApplicationStatus)
                      }
                      className={inputClass}
                    >
                      {APPLICATION_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[12px] font-bold text-[#636b78] uppercase mb-1">
                      Phase 2 KYC Status
                    </label>
                    <select
                      value={kycStatus}
                      onChange={(e) =>
                        setKycStatus(e.target.value as KycStatus)
                      }
                      className={inputClass}
                    >
                      {KYC_STATUSES.map((k) => (
                        <option key={k} value={k}>
                          {k}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[12px] font-bold text-[#636b78] uppercase mb-1">
                      Staff Rating (1–5)
                    </label>
                    <div className="flex items-center gap-1 pt-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star === rating ? 0 : star)}
                          className={`w-9 h-9 rounded-[10px] border text-[16px] font-bold transition ${
                            star <= rating
                              ? "bg-[#fef3c7] border-[#f59e0b] text-[#d97706]"
                              : "bg-[#faf9f7] border-[#e2e4e8] text-[#cbd5e1]"
                          }`}
                        >
                          ★
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Interview Scheduler */}
                <div className="pt-4 border-t border-[#e2e4e8]/80 space-y-3">
                  <h4 className="font-semibold text-[14px] text-[#2a303c]">
                    Interview schedule
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="date"
                      value={interviewDate}
                      onChange={(e) => setInterviewDate(e.target.value)}
                      className={inputClass}
                    />
                    <input
                      type="text"
                      value={interviewTime}
                      onChange={(e) => setInterviewTime(e.target.value)}
                      placeholder="e.g. 10:00 AM"
                      className={inputClass}
                    />
                    <input
                      type="text"
                      value={interviewLocation}
                      onChange={(e) => setInterviewLocation(e.target.value)}
                      placeholder="STEM Park, Life Camp, Abuja"
                      className={inputClass}
                    />
                  </div>
                  <input
                    type="text"
                    value={interviewNotes}
                    onChange={(e) => setInterviewNotes(e.target.value)}
                    placeholder="Interview instructions (e.g. bring original NIN slip and signed guarantor form)"
                    className={inputClass}
                  />
                </div>

                {/* Guarantor Verification Checklist */}
                <div className="pt-4 border-t border-[#e2e4e8]/80 space-y-3">
                  <h4 className="font-semibold text-[14px] text-[#2a303c]">
                    Guarantor check checklist
                  </h4>
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={guarantorChecked}
                      onChange={(e) => setGuarantorChecked(e.target.checked)}
                      className="mt-1 h-4 w-4 accent-[#1f9d55]"
                    />
                    <span className="text-[13.5px] text-[#2a303c]">
                      Guarantor ({detail.guarantor_full_name} ·{" "}
                      {detail.guarantor_phone}) was called and confirmed
                      relationship &amp; willingness to stand as guarantor.
                    </span>
                  </label>
                  {detail.guarantor_checked_by && (
                    <p className="text-[12px] text-[#1f9d55] font-medium">
                      ✓ Confirmed by {detail.guarantor_checked_by} on{" "}
                      {detail.guarantor_checked_at
                        ? new Date(detail.guarantor_checked_at).toLocaleString(
                            "en-NG"
                          )
                        : ""}
                    </p>
                  )}
                  <textarea
                    rows={2}
                    value={guarantorCheckNotes}
                    onChange={(e) => setGuarantorCheckNotes(e.target.value)}
                    placeholder="Call notes (who answered, verification remarks)…"
                    className={inputClass}
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2 bg-[#faf9f7] border border-[#e2e4e8] rounded-[12px] px-3.5 py-2.5">
                    <span className="text-[13px] text-[#636b78]">
                      Signed guarantor form (interview stage):{" "}
                      <strong className="text-[#2a303c]">
                        {detail.signed_guarantor_form_path
                          ? "Uploaded"
                          : "Not uploaded yet"}
                      </strong>
                    </span>
                    <div className="flex items-center gap-3">
                      {detail.signed_guarantor_form_path && (
                        <button
                          type="button"
                          onClick={() =>
                            openDocument(
                              detail.signed_guarantor_form_path,
                              "signed-guarantor-form",
                              false
                            )
                          }
                          className="text-[12.5px] font-bold text-[#1e69c6] hover:underline"
                        >
                          View form
                        </button>
                      )}
                      <label className="cursor-pointer text-[12.5px] font-bold text-[#1f9d55] hover:underline">
                        {uploadingSignedForm
                          ? "Uploading…"
                          : detail.signed_guarantor_form_path
                            ? "Replace"
                            : "Upload scan"}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,application/pdf"
                          className="hidden"
                          onChange={(e) =>
                            handleUploadSignedGuarantorForm(e.target.files?.[0])
                          }
                        />
                      </label>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleSaveChanges}
                    className="bg-[#1f9d55] hover:bg-[#188346] disabled:opacity-60 text-white font-bold text-[14px] px-6 py-3 rounded-[12px] transition"
                  >
                    {saving ? "Saving…" : "Save workflow updates"}
                  </button>
                  {saveMessage && (
                    <span className="text-[13px] font-semibold text-[#1f9d55]">
                      {saveMessage}
                    </span>
                  )}
                </div>
              </div>

              {/* Identity & Private Document Vault */}
              <div className="bg-white border border-[#e2e4e8] rounded-[20px] p-5 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="font-heading font-extrabold text-[17px] text-[#2a303c]">
                      Identity &amp; private documents
                    </h3>
                    <p className="text-[12.5px] text-[#636b78]">
                      Every document view/download generates a 60s expiring link
                      and is written to the audit log.
                    </p>
                  </div>
                  {detail.can_view_unmasked_id ? (
                    <button
                      type="button"
                      onClick={() => setRevealPii((v) => !v)}
                      className="px-3 py-1.5 rounded-[10px] border border-[#e2e4e8] bg-[#faf9f7] text-[12.5px] font-bold text-[#2a303c] hover:bg-white"
                    >
                      {revealPii ? "Hide NIN/BVN" : "Reveal NIN/BVN"}
                    </button>
                  ) : (
                    <span className="font-mono text-[11px] font-bold text-[#636b78] bg-[#f7f6f3] px-2.5 py-1 rounded-full">
                      MASKED FOR DEPT HEAD
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="bg-[#faf9f7] border border-[#e2e4e8] rounded-[12px] p-3">
                    <span className="block font-mono text-[10.5px] font-bold text-[#636b78] uppercase">
                      Applicant NIN
                    </span>
                    <span className="font-mono font-bold text-[15px] text-[#2a303c]">
                      {detail.can_view_unmasked_id && revealPii
                        ? detail.nin
                        : detail.nin_masked}
                    </span>
                  </div>
                  <div className="bg-[#faf9f7] border border-[#e2e4e8] rounded-[12px] p-3">
                    <span className="block font-mono text-[10.5px] font-bold text-[#636b78] uppercase">
                      Applicant BVN
                    </span>
                    <span className="font-mono font-bold text-[15px] text-[#2a303c]">
                      {detail.can_view_unmasked_id && revealPii
                        ? detail.bvn
                        : detail.bvn_masked}
                    </span>
                  </div>
                  <div className="bg-[#faf9f7] border border-[#e2e4e8] rounded-[12px] p-3">
                    <span className="block font-mono text-[10.5px] font-bold text-[#636b78] uppercase">
                      Guarantor NIN
                    </span>
                    <span className="font-mono font-bold text-[15px] text-[#2a303c]">
                      {detail.can_view_unmasked_id && revealPii
                        ? detail.guarantor_nin
                        : detail.guarantor_nin_masked}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[
                    { label: "Passport photo", path: detail.passport_photo_path },
                    { label: "NIN slip / ID", path: detail.nin_slip_path },
                    { label: "CV / Resume", path: detail.cv_path },
                    { label: "Guarantor photo", path: detail.guarantor_photo_path },
                    { label: "Guarantor valid ID", path: detail.guarantor_id_path },
                  ].map((doc) => (
                    <div
                      key={doc.label}
                      className="flex items-center justify-between gap-2 border border-[#e2e4e8] rounded-[12px] px-3.5 py-2.5 bg-[#faf9f7]"
                    >
                      <span className="text-[13px] font-semibold text-[#2a303c]">
                        {doc.label}
                      </span>
                      {doc.path ? (
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => openDocument(doc.path, doc.label, false)}
                            className="text-[12px] font-bold text-[#1f9d55] hover:underline"
                          >
                            Preview
                          </button>
                          <button
                            type="button"
                            onClick={() => openDocument(doc.path, doc.label, true)}
                            className="text-[12px] font-bold text-[#636b78] hover:text-[#2a303c]"
                          >
                            Download
                          </button>
                        </div>
                      ) : (
                        <span className="text-[12px] text-[#636b78]">
                          Not provided
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Complete Answers: Personal, Role & Guarantor */}
              <div className="bg-white border border-[#e2e4e8] rounded-[20px] p-5 space-y-5 text-[13.5px]">
                <h3 className="font-heading font-extrabold text-[17px] text-[#2a303c]">
                  Full application answers
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
                  <div>
                    <span className="text-[#636b78]">Date of birth: </span>
                    <strong className="text-[#2a303c]">{detail.date_of_birth}</strong>
                  </div>
                  <div>
                    <span className="text-[#636b78]">Gender: </span>
                    <strong className="text-[#2a303c]">{detail.gender}</strong>
                  </div>
                  <div>
                    <span className="text-[#636b78]">State of origin &amp; LGA: </span>
                    <strong className="text-[#2a303c]">
                      {detail.state_of_origin} ({detail.lga})
                    </strong>
                  </div>
                  <div>
                    <span className="text-[#636b78]">Education: </span>
                    <strong className="text-[#2a303c]">{detail.highest_education}</strong>
                  </div>
                  <div>
                    <span className="text-[#636b78]">Marital status: </span>
                    <strong className="text-[#2a303c]">
                      {detail.marital_status || "—"}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[#636b78]">Next of kin: </span>
                    <strong className="text-[#2a303c]">
                      {detail.next_of_kin_name} ({detail.next_of_kin_relationship}) ·{" "}
                      {detail.next_of_kin_phone}
                    </strong>
                  </div>
                </div>

                <hr className="border-[#e2e4e8]/80" />

                <div className="space-y-2.5">
                  <h4 className="font-bold text-[#2a303c]">
                    Experience &amp; shifts
                  </h4>
                  <p>
                    <span className="text-[#636b78]">Years experience: </span>
                    <strong>{detail.years_experience}</strong> ·{" "}
                    <span className="text-[#636b78]">Earliest start: </span>
                    <strong>{detail.earliest_start_date}</strong>
                    {detail.expected_salary ? (
                      <>
                        {" · "}
                        <span className="text-[#636b78]">Expected salary: </span>
                        <strong>
                          ₦{detail.expected_salary.toLocaleString("en-NG")}
                        </strong>
                      </>
                    ) : null}
                  </p>
                  <p>
                    <span className="text-[#636b78]">Shifts: </span>
                    <strong>{(detail.available_shifts || []).join(", ")}</strong>
                  </p>
                  {Array.isArray(detail.previous_employers) &&
                    detail.previous_employers.length > 0 && (
                      <div>
                        <span className="text-[#636b78] block mb-1">
                          Previous employers:
                        </span>
                        <ul className="list-disc pl-5 space-y-0.5 text-[#2a303c]">
                          {detail.previous_employers.map((emp, idx) => (
                            <li key={idx}>
                              {emp.employer} — {emp.position}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  {detail.role_answers &&
                    Object.keys(detail.role_answers).length > 0 && (
                      <div className="space-y-1 pt-1">
                        <span className="text-[#636b78] block">
                          Role-specific answers:
                        </span>
                        {Object.entries(detail.role_answers).map(([k, v]) => (
                          <div
                            key={k}
                            className="bg-[#faf9f7] rounded-[10px] px-3 py-2"
                          >
                            <span className="font-mono text-[11px] text-[#636b78] block">
                              {k}
                            </span>
                            <span className="font-medium text-[#2a303c]">{v}</span>
                          </div>
                        ))}
                      </div>
                    )}
                </div>

                <hr className="border-[#e2e4e8]/80" />

                <div className="space-y-1.5">
                  <h4 className="font-bold text-[#2a303c]">Guarantor</h4>
                  <p>
                    <strong>{detail.guarantor_full_name}</strong> (
                    {detail.guarantor_relationship}, known{" "}
                    {detail.guarantor_years_known} yrs)
                  </p>
                  <p className="text-[#636b78]">
                    {detail.guarantor_phone}
                    {detail.guarantor_email ? ` · ${detail.guarantor_email}` : ""}
                  </p>
                  <p className="text-[#636b78]">
                    Occupation: {detail.guarantor_occupation}
                    {detail.guarantor_office_address
                      ? ` (${detail.guarantor_office_address})`
                      : ""}
                  </p>
                  <p className="text-[#636b78]">
                    Home address: {detail.guarantor_address}
                  </p>
                  <p className="text-[12px] text-[#636b78] pt-1">
                    Signed digitally by:{" "}
                    <strong className="text-[#2a303c]">
                      {detail.signature_full_name}
                    </strong>
                  </p>
                </div>
              </div>

              {/* Private Staff Notes */}
              <div className="bg-white border border-[#e2e4e8] rounded-[20px] p-5 space-y-4">
                <h3 className="font-heading font-extrabold text-[17px] text-[#2a303c]">
                  Private staff notes
                </h3>
                <form onSubmit={handleAddNote} className="flex gap-2">
                  <input
                    type="text"
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder="Add a private note visible only to recruitment staff…"
                    className={inputClass}
                  />
                  <button
                    type="submit"
                    disabled={addingNote || !newNote.trim()}
                    className="px-4 py-2.5 rounded-[10px] bg-[#1e2430] hover:bg-[#2a303c] disabled:opacity-50 text-white font-bold text-[13.5px] whitespace-nowrap"
                  >
                    {addingNote ? "Adding…" : "Add note"}
                  </button>
                </form>

                {detail.notes && detail.notes.length > 0 ? (
                  <div className="space-y-2.5">
                    {detail.notes.map((n) => (
                      <div
                        key={n.id}
                        className="bg-[#faf9f7] border border-[#e2e4e8] rounded-[12px] px-3.5 py-2.5 text-[13.5px]"
                      >
                        <p className="text-[#2a303c]">{n.note}</p>
                        <p className="text-[11.5px] text-[#636b78] mt-1">
                          {n.author_name} ·{" "}
                          {new Date(n.created_at).toLocaleString("en-NG")}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[13px] text-[#636b78]">No staff notes yet.</p>
                )}
              </div>

              {/* Notification History */}
              <div className="bg-white border border-[#e2e4e8] rounded-[20px] p-5 space-y-3">
                <h3 className="font-heading font-extrabold text-[17px] text-[#2a303c]">
                  Applicant notifications
                </h3>
                {detail.notifications && detail.notifications.length > 0 ? (
                  <div className="space-y-2.5">
                    {detail.notifications.map((nt) => (
                      <div
                        key={nt.id}
                        className="bg-[#faf9f7] border border-[#e2e4e8] rounded-[12px] p-3 text-[13px] space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-[#2a303c]">
                            {nt.event}
                          </span>
                          <span className="font-mono text-[10.5px] px-2 py-0.5 rounded-full bg-[#e3f4ea] text-[#1f9d55] font-bold">
                            {nt.status}
                          </span>
                        </div>
                        <p className="font-medium text-[#2a303c]">{nt.subject}</p>
                        <p className="text-[#636b78] leading-[1.45]">{nt.body}</p>
                        <p className="text-[11px] text-[#636b78]">
                          {new Date(nt.created_at).toLocaleString("en-NG")}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[13px] text-[#636b78]">
                    No notifications queued yet.
                  </p>
                )}
              </div>

              {/* Admin-only 1-Click Delete (NDPA Data Erasure) */}
              {staff.role === "admin" && (
                <div className="bg-white border border-[#fecaca] rounded-[20px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h4 className="font-bold text-[14.5px] text-[#dc2626]">
                      NDPA data erasure — Delete application &amp; all files
                    </h4>
                    <p className="text-[12.5px] text-[#636b78]">
                      Permanently deletes this application, encrypted NIN/BVN,
                      and all private Storage documents. Logged in audit trail.
                    </p>
                  </div>
                  {!confirmDelete ? (
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(true)}
                      className="px-4 py-2.5 rounded-[12px] border border-[#dc2626] text-[#dc2626] hover:bg-[#fee2e2] font-bold text-[13px] whitespace-nowrap"
                    >
                      Delete application
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={deleting}
                        onClick={handleDeleteApplication}
                        className="px-4 py-2.5 rounded-[12px] bg-[#dc2626] hover:bg-[#b91c1c] text-white font-bold text-[13px] whitespace-nowrap"
                      >
                        {deleting ? "Deleting…" : "Confirm permanent delete"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(false)}
                        className="px-3 py-2.5 rounded-[12px] border border-[#e2e4e8] text-[13px] font-semibold text-[#636b78]"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
