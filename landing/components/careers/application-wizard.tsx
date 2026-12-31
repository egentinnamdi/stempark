"use client"

import React, { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import {
  CareerRole,
  SHIFTS_NOTICE,
  formatNairaMonthly,
} from "@/lib/careers/roles"
import { LGAS_BY_STATE, NIGERIAN_STATES } from "@/lib/careers/nigeria-data"
import {
  ApplicationDraft,
  UploadedFileMeta,
  clearDraft,
  createEmptyDraft,
  loadDraft,
  saveDraft,
} from "@/lib/careers/draft-storage"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import {
  cropAndCompressPassport,
  normalizeNigerianPhone,
  validateAdultDob,
  validateElevenDigits,
  validateEmail,
  validateFileUpload,
  validateNigerianPhone,
} from "@/lib/careers/validation"

function dataUrlToBlob(dataUrl: string): Blob {
  const [meta, base64] = dataUrl.split(",")
  const mimeMatch = meta.match(/data:(.*?);base64/)
  const mime = mimeMatch ? mimeMatch[1] : "image/jpeg"
  const binary = atob(base64)
  const arr = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    arr[i] = binary.charCodeAt(i)
  }
  return new Blob([arr], { type: mime })
}

function makeRandomStoragePath(ext: string): string {
  const cleanExt = ext.replace(/[^a-z0-9]/gi, "").toLowerCase() || "bin"
  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`
  return `incoming/${id}.${cleanExt}`
}

interface ApplicationWizardProps {
  role: CareerRole
}

const STEP_LABELS = [
  "Verify",
  "Personal",
  "Role",
  "Identity",
  "Guarantor",
  "Review",
]

const SHIFT_OPTIONS = ["Morning", "Afternoon", "Night", "Weekends"]

const EDUCATION_OPTIONS = [
  "Primary",
  "SSCE",
  "OND/NCE",
  "HND/BSc",
  "Other",
]

const GUARANTOR_RELATIONSHIPS = [
  "Parent / Guardian",
  "Relative",
  "Former / Current Employer",
  "Community / Religious Leader",
  "Colleague / Mentor",
  "Family Friend",
]

const STRAND_COLORS = [
  "#eb3228",
  "#31a63a",
  "#fa7d19",
  "#1e69c6",
  "#7c68c8",
  "#eec40a",
]

const inputClass =
  "w-full px-3.5 py-3 rounded-[12px] border border-[#e2e4e8] bg-[#faf9f7] focus:bg-white text-[15px] text-[#2a303c] placeholder:text-[#636b78]/65 focus:outline-none focus:border-[#1f9d55] focus:ring-2 focus:ring-[#1f9d55]/12 transition"

const labelClass = "block font-body font-semibold text-[13px] text-[#2a303c] mb-1.5"
const errClass = "mt-1 text-[12px] font-medium text-[#dc2626]"

export function ApplicationWizard({ role }: ApplicationWizardProps) {
  const [draft, setDraft] = useState<ApplicationDraft>(() =>
    createEmptyDraft(role.slug)
  )
  const [restoredFromDraft, setRestoredFromDraft] = useState(false)
  const [codeSent, setCodeSent] = useState(false)
  const [serverOtpCode, setServerOtpCode] = useState<string | null>(null)
  const [otpInput, setOtpInput] = useState("")
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [uploadingField, setUploadingField] = useState<string | null>(null)
  const [duplicateAppNo, setDuplicateAppNo] = useState<string | null>(null)
  const [busyAction, setBusyAction] = useState<
    "otp" | "verify" | "save" | "submit" | null
  >(null)
  const [submitError, setSubmitError] = useState<string | null>(null)

  useEffect(() => {
    const existing = loadDraft(role.slug)
    if (existing && existing.step < 6) {
      // If a restored local draft has no server sessionToken, keep answers but verify phone first
      const needsReverify = existing.step > 0 && !existing.sessionToken
      setDraft(needsReverify ? { ...existing, step: 0, verified: false } : existing)
      if (existing.step > 0 || existing.phone || existing.firstName) {
        setRestoredFromDraft(true)
      }
    }
  }, [role.slug])

  useEffect(() => {
    if (
      draft.step < 6 &&
      (draft.phone || draft.email || draft.firstName || draft.step > 0)
    ) {
      saveDraft(draft)
    }
  }, [draft])

  const lgasForState = useMemo(() => {
    return draft.stateOfOrigin ? LGAS_BY_STATE[draft.stateOfOrigin] ?? [] : []
  }, [draft.stateOfOrigin])

  const updateField = <K extends keyof ApplicationDraft>(
    key: K,
    value: ApplicationDraft[K]
  ) => {
    setDraft((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => {
      if (!prev[String(key)]) return prev
      const next = { ...prev }
      delete next[String(key)]
      return next
    })
  }

  const scrollTop = () => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" })
    }
  }

  const handleSendCode = async () => {
    const nextErrors: Record<string, string> = {}
    const phoneErr = validateNigerianPhone(draft.phone)
    const emailErr = validateEmail(draft.email, true)
    if (phoneErr) nextErrors.phone = phoneErr
    if (emailErr) nextErrors.email = emailErr

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setBusyAction("otp")
    setSubmitError(null)
    setDuplicateAppNo(null)
    setErrors({})

    try {
      const supabase = getSupabaseBrowserClient()
      const { data, error } = await supabase.rpc("request_recruitment_otp", {
        p_role_slug: role.slug,
        p_phone: draft.phone.trim(),
        p_email: draft.email.trim(),
      })

      if (error) {
        setSubmitError(error.message || "Could not send verification code. Please try again.")
        return
      }

      const res = data as {
        ok: boolean
        duplicate?: boolean
        application_number?: string
        verification_code?: string
        error?: string
      }

      if (!res?.ok) {
        if (res?.duplicate && res.application_number) {
          setDuplicateAppNo(res.application_number)
          return
        }
        setSubmitError(res?.error || "Could not send verification code.")
        return
      }

      setServerOtpCode(res.verification_code ?? null)
      setCodeSent(true)
    } catch {
      setSubmitError("Network error while sending code. Check your internet and try again.")
    } finally {
      setBusyAction(null)
    }
  }

  const handleVerifyCode = async () => {
    const cleaned = otpInput.replace(/\D/g, "")
    if (cleaned.length !== 6) {
      setErrors({
        otp: "Enter the 6-digit verification code sent to your phone or email.",
      })
      return
    }

    setBusyAction("verify")
    setErrors({})
    setSubmitError(null)

    try {
      const supabase = getSupabaseBrowserClient()
      const { data, error } = await supabase.rpc("verify_recruitment_otp", {
        p_role_slug: role.slug,
        p_phone: draft.phone.trim(),
        p_code: cleaned,
      })

      if (error) {
        setErrors({ otp: error.message || "Verification failed. Please try again." })
        return
      }

      const res = data as {
        ok: boolean
        session_token?: string
        draft?: { step: number; payload: Partial<ApplicationDraft> } | null
        error?: string
      }

      if (!res?.ok || !res.session_token) {
        setErrors({ otp: res?.error || "Invalid or expired verification code." })
        return
      }

      const serverDraftPayload = res.draft?.payload
      const resumeStep =
        res.draft && res.draft.step >= 1 && res.draft.step <= 5
          ? res.draft.step
          : 1

      if (serverDraftPayload) {
        setRestoredFromDraft(true)
      }

      setDraft((prev) => ({
        ...prev,
        ...(serverDraftPayload ?? {}),
        roleSlug: role.slug,
        phone: prev.phone,
        email: prev.email,
        verified: true,
        sessionToken: res.session_token,
        step: resumeStep,
      }))
      scrollTop()
    } catch {
      setErrors({ otp: "Network error while verifying code. Please try again." })
    } finally {
      setBusyAction(null)
    }
  }

  const validateStep1 = (): boolean => {
    const e: Record<string, string> = {}
    if (!draft.firstName.trim()) e.firstName = "First name is required."
    if (!draft.surname.trim()) e.surname = "Surname is required."
    const dobErr = validateAdultDob(draft.dateOfBirth)
    if (dobErr) e.dateOfBirth = dobErr
    if (!draft.gender) e.gender = "Select your gender."
    const phoneErr = validateNigerianPhone(draft.phone)
    if (phoneErr) e.phone = phoneErr
    if (draft.altPhone.trim()) {
      const altErr = validateNigerianPhone(draft.altPhone)
      if (altErr) e.altPhone = altErr
    }
    const emailErr = validateEmail(draft.email, true)
    if (emailErr) e.email = emailErr
    if (!draft.residentialAddress.trim())
      e.residentialAddress = "Street address is required."
    if (!draft.residentialArea.trim())
      e.residentialArea = "Area / district is required."
    if (!draft.residentialCity.trim()) e.residentialCity = "City is required."
    if (!draft.residentialState) e.residentialState = "State is required."
    if (!draft.stateOfOrigin) e.stateOfOrigin = "State of origin is required."
    if (!draft.lga) e.lga = "LGA is required."
    if (!draft.highestEducation)
      e.highestEducation = "Select your highest education level."
    if (!draft.nextOfKinName.trim())
      e.nextOfKinName = "Next of kin name is required."
    if (!draft.nextOfKinRelationship.trim())
      e.nextOfKinRelationship = "Relationship is required."
    const nokPhoneErr = validateNigerianPhone(draft.nextOfKinPhone)
    if (nokPhoneErr) e.nextOfKinPhone = nokPhoneErr

    setErrors(e)
    return Object.keys(e).length === 0
  }

  const validateStep2 = (): boolean => {
    const e: Record<string, string> = {}
    if (draft.yearsExperience === "" || Number(draft.yearsExperience) < 0) {
      e.yearsExperience = "Enter your years of experience (0 if none)."
    }
    if (draft.availableShifts.length === 0) {
      e.availableShifts = "Select at least one shift."
    }
    if (!draft.earliestStartDate) {
      e.earliestStartDate = "Select your earliest start date."
    }
    for (const q of role.roleQuestions) {
      if (q.required && !(draft.roleAnswers[q.id] || "").trim()) {
        e[`rq_${q.id}`] = "Please answer this question."
      }
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const validateStep3 = (): boolean => {
    const e: Record<string, string> = {}
    const ninErr = validateElevenDigits(draft.nin, "NIN")
    const bvnErr = validateElevenDigits(draft.bvn, "BVN")
    if (ninErr) e.nin = ninErr
    if (bvnErr) e.bvn = bvnErr
    if (!ninErr && !bvnErr && draft.nin.trim() === draft.bvn.trim()) {
      e.bvn = "NIN and BVN cannot be the same 11-digit number."
    }
    if (!draft.passportPhoto || !draft.passportPhoto.storagePath) {
      e.passportPhoto = "Upload or capture a clear passport photograph."
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const validateStep4 = (): boolean => {
    const e: Record<string, string> = {}
    if (!draft.guarantorFullName.trim())
      e.guarantorFullName = "Guarantor full name is required."
    if (!draft.guarantorRelationship)
      e.guarantorRelationship = "Select relationship."
    const gPhoneErr = validateNigerianPhone(draft.guarantorPhone)
    if (gPhoneErr) {
      e.guarantorPhone = gPhoneErr
    } else if (
      normalizeNigerianPhone(draft.guarantorPhone) ===
      normalizeNigerianPhone(draft.phone)
    ) {
      e.guarantorPhone = "Guarantor phone must differ from yours."
    }
    const gEmailErr = validateEmail(draft.guarantorEmail, false)
    if (gEmailErr) e.guarantorEmail = gEmailErr
    if (!draft.guarantorAddress.trim())
      e.guarantorAddress = "Residential address is required."
    if (!draft.guarantorOccupation.trim())
      e.guarantorOccupation = "Occupation or employer is required."
    if (
      draft.guarantorYearsKnown === "" ||
      Number(draft.guarantorYearsKnown) <= 0
    ) {
      e.guarantorYearsKnown = "Enter years known."
    }
    const gNinErr = validateElevenDigits(draft.guarantorNin, "Guarantor NIN")
    if (gNinErr) {
      e.guarantorNin = gNinErr
    } else if (draft.guarantorNin.trim() === draft.nin.trim()) {
      e.guarantorNin = "Guarantor NIN must differ from yours."
    }
    if (!draft.guarantorPhoto || !draft.guarantorPhoto.storagePath) {
      e.guarantorPhoto = "Upload guarantor's passport photo."
    }
    if (!draft.guarantorId || !draft.guarantorId.storagePath) {
      e.guarantorId = "Upload guarantor's valid ID."
    }

    setErrors(e)
    return Object.keys(e).length === 0
  }

  const syncServerDraft = async (nextDraft: ApplicationDraft, nextStep: number) => {
    if (!nextDraft.sessionToken) return
    try {
      const supabase = getSupabaseBrowserClient()
      const cleanPayload = {
        ...nextDraft,
        nin: "",
        bvn: "",
        guarantorNin: "",
        passportPhoto: nextDraft.passportPhoto
          ? { ...nextDraft.passportPhoto, previewDataUrl: undefined }
          : undefined,
        guarantorPhoto: nextDraft.guarantorPhoto
          ? { ...nextDraft.guarantorPhoto, previewDataUrl: undefined }
          : undefined,
      }
      await supabase.rpc("save_recruitment_draft", {
        p_session_token: nextDraft.sessionToken,
        p_step: nextStep,
        p_payload: cleanPayload,
      })
    } catch {
      // Non-fatal: localStorage backup already saved
    }
  }

  const handleFinalSubmit = async () => {
    const e: Record<string, string> = {}
    if (!draft.declarationAgreed) {
      e.declarationAgreed = "Confirm that all information is true."
    }
    if (!draft.consentVerification) {
      e.consentVerification =
        "Consent is required to verify your details for recruitment."
    }
    if (!draft.guarantorConsentConfirmed) {
      e.guarantorConsentConfirmed =
        "Confirm your guarantor agreed to share their details."
    }
    if (draft.signatureFullName.trim().length < 3) {
      e.signatureFullName = "Type your full name as your signature."
    }
    if (Object.keys(e).length > 0) {
      setErrors(e)
      return
    }

    if (!draft.sessionToken) {
      setSubmitError("Your verification session expired. Please verify your phone again.")
      setDraft((prev) => ({ ...prev, step: 0, verified: false }))
      return
    }

    if (
      !draft.passportPhoto?.storagePath ||
      !draft.guarantorPhoto?.storagePath ||
      !draft.guarantorId?.storagePath
    ) {
      setSubmitError(
        "One or more required identity/guarantor files need to be re-uploaded before submitting."
      )
      return
    }

    setBusyAction("submit")
    setSubmitError(null)
    setErrors({})

    try {
      const supabase = getSupabaseBrowserClient()
      const cleanedEmployers = draft.previousEmployers.filter(
        (emp) => emp.employer.trim() || emp.position.trim()
      )

      const { data, error } = await supabase.rpc("submit_recruitment_application", {
        p_session_token: draft.sessionToken,
        p_payload: {
          firstName: draft.firstName.trim(),
          middleName: draft.middleName.trim(),
          surname: draft.surname.trim(),
          dateOfBirth: draft.dateOfBirth,
          gender: draft.gender,
          phone: draft.phone.trim(),
          altPhone: draft.altPhone.trim(),
          email: draft.email.trim(),
          residentialAddress: draft.residentialAddress.trim(),
          residentialArea: draft.residentialArea.trim(),
          residentialCity: draft.residentialCity.trim(),
          residentialState: draft.residentialState,
          stateOfOrigin: draft.stateOfOrigin,
          lga: draft.lga,
          maritalStatus: draft.maritalStatus,
          highestEducation: draft.highestEducation,
          nextOfKinName: draft.nextOfKinName.trim(),
          nextOfKinRelationship: draft.nextOfKinRelationship.trim(),
          nextOfKinPhone: draft.nextOfKinPhone.trim(),
          yearsExperience: draft.yearsExperience,
          previousEmployers: cleanedEmployers,
          availableShifts: draft.availableShifts,
          earliestStartDate: draft.earliestStartDate,
          expectedSalary: draft.expectedSalary,
          roleAnswers: draft.roleAnswers,
          nin: draft.nin.trim(),
          bvn: draft.bvn.trim(),
          passportPhotoPath: draft.passportPhoto.storagePath,
          ninSlipPath: draft.ninSlip?.storagePath ?? null,
          cvPath: draft.cvFile?.storagePath ?? null,
          guarantorFullName: draft.guarantorFullName.trim(),
          guarantorRelationship: draft.guarantorRelationship,
          guarantorPhone: draft.guarantorPhone.trim(),
          guarantorEmail: draft.guarantorEmail.trim(),
          guarantorAddress: draft.guarantorAddress.trim(),
          guarantorOccupation: draft.guarantorOccupation.trim(),
          guarantorOfficeAddress: draft.guarantorOfficeAddress.trim(),
          guarantorYearsKnown: draft.guarantorYearsKnown,
          guarantorNin: draft.guarantorNin.trim(),
          guarantorPhotoPath: draft.guarantorPhoto.storagePath,
          guarantorIdPath: draft.guarantorId.storagePath,
          declarationAgreed: draft.declarationAgreed,
          consentVerification: draft.consentVerification,
          guarantorConsentConfirmed: draft.guarantorConsentConfirmed,
          signatureFullName: draft.signatureFullName.trim(),
        },
      })

      if (error) {
        setSubmitError(error.message || "Submission failed. Please try again.")
        return
      }

      const res = data as {
        ok: boolean
        application_number?: string
        duplicate?: boolean
        error?: string
      }

      if (!res?.ok || !res.application_number) {
        setSubmitError(res?.error || "Could not submit your application. Check your entries and try again.")
        return
      }

      clearDraft(role.slug)
      setDraft((prev) => ({
        ...prev,
        step: 6,
        applicationNumber: res.application_number,
      }))
      scrollTop()
    } catch {
      setSubmitError("Network error while submitting. Your progress is safe — please try again.")
    } finally {
      setBusyAction(null)
    }
  }

  const handleNext = async () => {
    let ok = true
    if (draft.step === 1) ok = validateStep1()
    if (draft.step === 2) ok = validateStep2()
    if (draft.step === 3) ok = validateStep3()
    if (draft.step === 4) ok = validateStep4()
    if (!ok) {
      scrollTop()
      return
    }
    const nextStep = draft.step + 1
    const nextDraft = { ...draft, step: nextStep }
    setDraft(nextDraft)
    scrollTop()
    void syncServerDraft(nextDraft, nextStep)
  }

  const handleBack = () => {
    setErrors({})
    setSubmitError(null)
    setDraft((prev) => ({ ...prev, step: Math.max(0, prev.step - 1) }))
    scrollTop()
  }

  const handleFileChange = async (
    file: File | undefined,
    kind: "passport" | "document" | "cv",
    targetKey: "passportPhoto" | "ninSlip" | "cvFile" | "guarantorPhoto" | "guarantorId"
  ) => {
    if (!file) return
    const err = validateFileUpload(file, kind)
    if (err) {
      setErrors((prev) => ({ ...prev, [targetKey]: err }))
      return
    }
    setUploadingField(targetKey)
    setErrors((prev) => {
      const next = { ...prev }
      delete next[targetKey]
      return next
    })

    try {
      const supabase = getSupabaseBrowserClient()
      let uploadBlob: Blob = file
      let contentType = file.type || "application/octet-stream"
      let ext = file.name.split(".").pop() || "bin"
      let previewDataUrl: string | undefined
      let displayName = file.name
      let finalSize = file.size

      if (kind === "passport") {
        previewDataUrl = await cropAndCompressPassport(file)
        uploadBlob = dataUrlToBlob(previewDataUrl)
        contentType = "image/jpeg"
        ext = "jpg"
        displayName = "passport-600x600.jpg"
        finalSize = uploadBlob.size
      }

      const storagePath = makeRandomStoragePath(ext)
      const { error: uploadErr } = await supabase.storage
        .from("recruitment-documents")
        .upload(storagePath, uploadBlob, {
          contentType,
          cacheControl: "3600",
          upsert: false,
        })

      if (uploadErr) {
        setErrors((prev) => ({
          ...prev,
          [targetKey]: `Upload failed: ${uploadErr.message}`,
        }))
        return
      }

      const meta: UploadedFileMeta = {
        name: displayName,
        size: finalSize,
        type: contentType,
        storagePath,
        previewDataUrl,
      }
      updateField(targetKey, meta)
    } catch {
      setErrors((prev) => ({
        ...prev,
        [targetKey]: "Could not upload this file. Check your connection and try again.",
      }))
    } finally {
      setUploadingField(null)
    }
  }

  const toggleShift = (shift: string) => {
    const exists = draft.availableShifts.includes(shift)
    const next = exists
      ? draft.availableShifts.filter((s) => s !== shift)
      : [...draft.availableShifts, shift]
    updateField("availableShifts", next)
  }

  const progressPct = draft.step >= 6 ? 100 : Math.round((draft.step / 5) * 100)

  // --- Confirmation Screen ---
  if (draft.step === 6 && draft.applicationNumber) {
    return (
      <div className="space-y-6">
        <div className="bg-white border border-[#e2e4e8] rounded-[24px] p-6 sm:p-9 space-y-6">
          <div className="w-12 h-12 rounded-full bg-[#e3f4ea] text-[#1f9d55] flex items-center justify-center text-xl font-bold">
            ✓
          </div>

          <div className="space-y-1.5">
            <h1 className="font-heading font-extrabold text-[28px] sm:text-[34px] leading-tight text-[#2a303c]">
              Application received, {draft.firstName}.
            </h1>
            <p className="font-body text-[15px] text-[#636b78] leading-[1.55]">
              You&apos;ve applied for <strong className="text-[#2a303c]">{role.title}</strong>{" "}
              ({role.department}). Keep your application number for updates.
            </p>
          </div>

          {/* Crisp Navy Application Card */}
          <div className="bg-[#1e2430] text-white rounded-[20px] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] text-[#a3abb8] uppercase tracking-[0.6px]">
                APPLICATION NUMBER
              </span>
              <span className="bg-[#2f3847] text-[#4cc384] font-mono font-bold text-[10px] px-2.5 py-1 rounded-full uppercase">
                RECEIVED
              </span>
            </div>
            <div className="font-mono font-bold text-[28px] sm:text-[34px] tracking-[1px]">
              {draft.applicationNumber}
            </div>
            <div className="flex items-center gap-1.5">
              {STRAND_COLORS.map((color) => (
                <span
                  key={color}
                  className="h-1 flex-1 rounded-full"
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
            <p className="text-[13px] text-[#a3abb8]">
              Confirmation sent to {draft.phone} &amp; {draft.email}
            </p>
          </div>

          <div className="space-y-2.5 pt-1">
            <h2 className="font-heading font-bold text-[17px] text-[#2a303c]">
              What happens next
            </h2>
            <ol className="space-y-2 text-[14px] text-[#636b78] list-decimal pl-5 leading-[1.55]">
              <li>HR reviews your application and contacts shortlisted candidates via SMS/WhatsApp and email.</li>
              <li>Shortlisted applicants receive interview details plus instructions to bring their original NIN slip and signed guarantor form.</li>
              <li>We confirm your guarantor and identity before issuing an offer.</li>
            </ol>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              href="/careers"
              className="flex-1 bg-[#1f9d55] hover:bg-[#188346] text-white font-bold text-[15px] py-3.5 px-5 rounded-[14px] text-center transition"
            >
              View other roles
            </Link>
            <Link
              href="/"
              className="bg-white hover:bg-[#f7f6f3] border border-[#e2e4e8] text-[#2a303c] font-bold text-[15px] py-3.5 px-5 rounded-[14px] text-center transition"
            >
              Home
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Clean Light Header */}
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: role.accentColor }}
              />
              <span className="font-mono font-bold text-[11px] tracking-[0.5px] text-[#636b78] uppercase">
                {role.department} · {formatNairaMonthly(role.monthlySalary)}/mo
              </span>
            </div>
            <h1 className="font-heading font-extrabold text-[26px] sm:text-[32px] leading-tight text-[#2a303c]">
              {role.title}
            </h1>
          </div>
          <span className="font-mono font-bold text-[12px] text-[#636b78] bg-white border border-[#e2e4e8] px-3 py-1.5 rounded-full whitespace-nowrap mt-1">
            {draft.step === 0 ? "Start" : `Step ${draft.step} / 5`}
          </span>
        </div>

        {/* Minimal Progress Bar */}
        <div className="space-y-2">
          <div className="w-full h-1.5 bg-[#e2e4e8] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#1f9d55] rounded-full transition-all duration-300"
              style={{ width: `${Math.max(10, progressPct)}%` }}
            />
          </div>
          <div className="grid grid-cols-6 gap-1 text-center">
            {STEP_LABELS.map((lbl, idx) => (
              <span
                key={lbl}
                className={`font-body text-[11px] font-semibold truncate ${
                  idx === draft.step
                    ? "text-[#1f9d55]"
                    : idx < draft.step
                      ? "text-[#2a303c]"
                      : "text-[#636b78]/50"
                }`}
              >
                {lbl}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Restored Draft Pill */}
      {restoredFromDraft && (
        <div className="bg-white border border-[#1f9d55]/30 rounded-[14px] px-4 py-3 flex items-center justify-between gap-3 text-[13px] text-[#636b78]">
          <span>
            <strong className="text-[#1f9d55]">Draft restored.</strong> Saved
            automatically on this device for 14 days.
          </span>
          <button
            type="button"
            onClick={() => {
              clearDraft(role.slug)
              setDraft(createEmptyDraft(role.slug))
              setRestoredFromDraft(false)
              setCodeSent(false)
              setOtpInput("")
              setErrors({})
            }}
            className="font-semibold text-[#636b78] hover:text-[#dc2626] whitespace-nowrap"
          >
            Reset
          </button>
        </div>
      )}

      {/* Calm Single White Form Card */}
      <div className="bg-white border border-[#e2e4e8] rounded-[22px] p-5 sm:p-8 space-y-6 shadow-[0_4px_24px_rgb(30,36,48,0.03)]">
        {/* ================= STEP 0: START & VERIFY ================= */}
        {draft.step === 0 && (
          <div className="space-y-5">
            <div className="space-y-1">
              <h2 className="font-heading font-extrabold text-[22px] sm:text-[24px] text-[#2a303c]">
                Verify your contact details
              </h2>
              <p className="font-body text-[14px] text-[#636b78] leading-[1.55]">
                Enter your WhatsApp phone and email. A one-time code confirms them and
                lets you pick up where you left off.
              </p>
            </div>

            <p className="text-[13.5px] text-[#636b78] bg-[#f7f6f3] rounded-[12px] px-4 py-3">
              <strong className="text-[#2a303c]">Shifts:</strong> {SHIFTS_NOTICE}
            </p>

            {duplicateAppNo && (
              <div className="bg-[#fce4e4] rounded-[12px] p-4 text-[13.5px] text-[#2a303c] space-y-1">
                <p className="font-bold text-[#dc2626]">
                  You already have an active application ({duplicateAppNo})
                </p>
                <p>
                  Only one active application per role is allowed per phone number.
                </p>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className={labelClass}>Phone number (WhatsApp) *</label>
                <input
                  type="tel"
                  value={draft.phone}
                  onChange={(e) => updateField("phone", e.target.value)}
                  placeholder="0803 123 4567"
                  className={inputClass}
                />
                {errors.phone && <p className={errClass}>{errors.phone}</p>}
              </div>

              <div>
                <label className={labelClass}>Email address *</label>
                <input
                  type="email"
                  value={draft.email}
                  onChange={(e) => updateField("email", e.target.value)}
                  placeholder="you@example.com"
                  className={inputClass}
                />
                {errors.email && <p className={errClass}>{errors.email}</p>}
              </div>
            </div>

            {submitError && (
              <div className="bg-[#fce4e4] rounded-[12px] p-3.5 text-[13.5px] font-medium text-[#dc2626]">
                {submitError}
              </div>
            )}

            {!codeSent ? (
              <button
                type="button"
                disabled={busyAction === "otp"}
                onClick={handleSendCode}
                className="w-full bg-[#1f9d55] hover:bg-[#188346] disabled:opacity-60 active:scale-[0.99] text-white font-bold text-[15.5px] py-3.5 rounded-[14px] transition"
              >
                {busyAction === "otp" ? "Sending code…" : "Send verification code"}
              </button>
            ) : (
              <div className="space-y-4 pt-4 border-t border-[#e2e4e8]/80">
                <div className="bg-[#e3f4ea]/70 rounded-[12px] px-4 py-3 text-[13.5px] text-[#2a303c]">
                  <strong className="text-[#1f9d55]">Verification code ready</strong> for{" "}
                  {draft.phone} &amp; {draft.email}.
                  {serverOtpCode && (
                    <span className="block text-[12.5px] text-[#636b78] mt-1">
                      Enter your one-time code:{" "}
                      <span className="font-mono font-bold text-[#2a303c] bg-white px-2 py-0.5 rounded border border-[#e2e4e8]">
                        {serverOtpCode}
                      </span>
                    </span>
                  )}
                </div>

                <div>
                  <label className={labelClass}>6-digit code *</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otpInput}
                    onChange={(e) => {
                      setOtpInput(e.target.value.replace(/\D/g, ""))
                      setErrors((prev) => {
                        const next = { ...prev }
                        delete next.otp
                        return next
                      })
                    }}
                    placeholder="6 digits"
                    className={`${inputClass} font-mono tracking-[0.35em] text-center text-[20px] font-bold`}
                  />
                  {errors.otp && <p className={errClass}>{errors.otp}</p>}
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={busyAction === "verify"}
                    onClick={handleVerifyCode}
                    className="flex-1 bg-[#1f9d55] hover:bg-[#188346] disabled:opacity-60 text-white font-bold text-[15.5px] py-3.5 rounded-[14px] transition"
                  >
                    {busyAction === "verify" ? "Verifying…" : "Verify & continue"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCodeSent(false)
                      setServerOtpCode(null)
                      setOtpInput("")
                    }}
                    className="px-4 py-3.5 rounded-[14px] border border-[#e2e4e8] text-[14px] font-semibold text-[#636b78] hover:text-[#2a303c]"
                  >
                    Edit
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= STEP 1: PERSONAL DETAILS ================= */}
        {draft.step === 1 && (
          <div className="space-y-5">
            <h2 className="font-heading font-extrabold text-[22px] sm:text-[24px] text-[#2a303c]">
              Personal details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className={labelClass}>First name *</label>
                <input
                  type="text"
                  value={draft.firstName}
                  onChange={(e) => updateField("firstName", e.target.value)}
                  className={inputClass}
                />
                {errors.firstName && <p className={errClass}>{errors.firstName}</p>}
              </div>
              <div>
                <label className={labelClass}>Middle name</label>
                <input
                  type="text"
                  value={draft.middleName}
                  onChange={(e) => updateField("middleName", e.target.value)}
                  placeholder="Optional"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Surname *</label>
                <input
                  type="text"
                  value={draft.surname}
                  onChange={(e) => updateField("surname", e.target.value)}
                  className={inputClass}
                />
                {errors.surname && <p className={errClass}>{errors.surname}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className={labelClass}>Date of birth (18+) *</label>
                <input
                  type="date"
                  value={draft.dateOfBirth}
                  onChange={(e) => updateField("dateOfBirth", e.target.value)}
                  className={inputClass}
                />
                {errors.dateOfBirth && <p className={errClass}>{errors.dateOfBirth}</p>}
              </div>
              <div>
                <label className={labelClass}>Gender *</label>
                <select
                  value={draft.gender}
                  onChange={(e) => updateField("gender", e.target.value)}
                  className={inputClass}
                >
                  <option value="">Select</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
                {errors.gender && <p className={errClass}>{errors.gender}</p>}
              </div>
              <div>
                <label className={labelClass}>Marital status</label>
                <select
                  value={draft.maritalStatus}
                  onChange={(e) => updateField("maritalStatus", e.target.value)}
                  className={inputClass}
                >
                  <option value="">Optional</option>
                  <option value="Single">Single</option>
                  <option value="Married">Married</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className={labelClass}>Alternative phone (optional)</label>
                <input
                  type="tel"
                  value={draft.altPhone}
                  onChange={(e) => updateField("altPhone", e.target.value)}
                  placeholder="080..."
                  className={inputClass}
                />
                {errors.altPhone && <p className={errClass}>{errors.altPhone}</p>}
              </div>
              <div>
                <label className={labelClass}>Highest education *</label>
                <select
                  value={draft.highestEducation}
                  onChange={(e) => updateField("highestEducation", e.target.value)}
                  className={inputClass}
                >
                  <option value="">Select level</option>
                  {EDUCATION_OPTIONS.map((ed) => (
                    <option key={ed} value={ed}>
                      {ed}
                    </option>
                  ))}
                </select>
                {errors.highestEducation && (
                  <p className={errClass}>{errors.highestEducation}</p>
                )}
              </div>
            </div>

            {/* Residential address */}
            <div className="pt-4 border-t border-[#e2e4e8]/70 space-y-3.5">
              <p className="font-mono font-bold text-[11px] tracking-[0.5px] text-[#636b78] uppercase">
                RESIDENTIAL ADDRESS
              </p>
              <div>
                <label className={labelClass}>Street address *</label>
                <input
                  type="text"
                  value={draft.residentialAddress}
                  onChange={(e) => updateField("residentialAddress", e.target.value)}
                  placeholder="House number & street"
                  className={inputClass}
                />
                {errors.residentialAddress && (
                  <p className={errClass}>{errors.residentialAddress}</p>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className={labelClass}>Area *</label>
                  <input
                    type="text"
                    value={draft.residentialArea}
                    onChange={(e) => updateField("residentialArea", e.target.value)}
                    placeholder="e.g. Life Camp"
                    className={inputClass}
                  />
                  {errors.residentialArea && (
                    <p className={errClass}>{errors.residentialArea}</p>
                  )}
                </div>
                <div>
                  <label className={labelClass}>City *</label>
                  <input
                    type="text"
                    value={draft.residentialCity}
                    onChange={(e) => updateField("residentialCity", e.target.value)}
                    className={inputClass}
                  />
                  {errors.residentialCity && (
                    <p className={errClass}>{errors.residentialCity}</p>
                  )}
                </div>
                <div>
                  <label className={labelClass}>State *</label>
                  <select
                    value={draft.residentialState}
                    onChange={(e) => updateField("residentialState", e.target.value)}
                    className={inputClass}
                  >
                    <option value="">Select</option>
                    {NIGERIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  {errors.residentialState && (
                    <p className={errClass}>{errors.residentialState}</p>
                  )}
                </div>
              </div>
            </div>

            {/* State of origin */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-4 border-t border-[#e2e4e8]/70">
              <div>
                <label className={labelClass}>State of origin *</label>
                <select
                  value={draft.stateOfOrigin}
                  onChange={(e) => {
                    updateField("stateOfOrigin", e.target.value)
                    updateField("lga", "")
                  }}
                  className={inputClass}
                >
                  <option value="">Select state</option>
                  {NIGERIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                {errors.stateOfOrigin && (
                  <p className={errClass}>{errors.stateOfOrigin}</p>
                )}
              </div>
              <div>
                <label className={labelClass}>Local Government Area (LGA) *</label>
                <select
                  value={draft.lga}
                  disabled={!draft.stateOfOrigin}
                  onChange={(e) => updateField("lga", e.target.value)}
                  className={`${inputClass} disabled:opacity-60`}
                >
                  <option value="">
                    {draft.stateOfOrigin ? "Select LGA" : "Select state first"}
                  </option>
                  {lgasForState.map((lga) => (
                    <option key={lga} value={lga}>
                      {lga}
                    </option>
                  ))}
                </select>
                {errors.lga && <p className={errClass}>{errors.lga}</p>}
              </div>
            </div>

            {/* Next of kin */}
            <div className="pt-4 border-t border-[#e2e4e8]/70 space-y-3.5">
              <p className="font-mono font-bold text-[11px] tracking-[0.5px] text-[#636b78] uppercase">
                NEXT OF KIN
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className={labelClass}>Full name *</label>
                  <input
                    type="text"
                    value={draft.nextOfKinName}
                    onChange={(e) => updateField("nextOfKinName", e.target.value)}
                    className={inputClass}
                  />
                  {errors.nextOfKinName && (
                    <p className={errClass}>{errors.nextOfKinName}</p>
                  )}
                </div>
                <div>
                  <label className={labelClass}>Relationship *</label>
                  <input
                    type="text"
                    value={draft.nextOfKinRelationship}
                    onChange={(e) =>
                      updateField("nextOfKinRelationship", e.target.value)
                    }
                    placeholder="e.g. Sister"
                    className={inputClass}
                  />
                  {errors.nextOfKinRelationship && (
                    <p className={errClass}>{errors.nextOfKinRelationship}</p>
                  )}
                </div>
                <div>
                  <label className={labelClass}>Phone *</label>
                  <input
                    type="tel"
                    value={draft.nextOfKinPhone}
                    onChange={(e) => updateField("nextOfKinPhone", e.target.value)}
                    placeholder="080..."
                    className={inputClass}
                  />
                  {errors.nextOfKinPhone && (
                    <p className={errClass}>{errors.nextOfKinPhone}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= STEP 2: ROLE QUESTIONS ================= */}
        {draft.step === 2 && (
          <div className="space-y-5">
            <h2 className="font-heading font-extrabold text-[22px] sm:text-[24px] text-[#2a303c]">
              Experience &amp; shifts
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className={labelClass}>Years of experience *</label>
                <input
                  type="number"
                  min={0}
                  max={50}
                  value={draft.yearsExperience}
                  onChange={(e) => updateField("yearsExperience", e.target.value)}
                  placeholder="e.g. 2"
                  className={inputClass}
                />
                {errors.yearsExperience && (
                  <p className={errClass}>{errors.yearsExperience}</p>
                )}
              </div>
              <div>
                <label className={labelClass}>Earliest start date *</label>
                <input
                  type="date"
                  value={draft.earliestStartDate}
                  onChange={(e) => updateField("earliestStartDate", e.target.value)}
                  className={inputClass}
                />
                {errors.earliestStartDate && (
                  <p className={errClass}>{errors.earliestStartDate}</p>
                )}
              </div>
              <div>
                <label className={labelClass}>Expected salary (₦)</label>
                <input
                  type="number"
                  min={0}
                  value={draft.expectedSalary}
                  onChange={(e) => updateField("expectedSalary", e.target.value)}
                  placeholder="Optional"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>
                Available shifts * (select all you can work)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {SHIFT_OPTIONS.map((shift) => {
                  const selected = draft.availableShifts.includes(shift)
                  return (
                    <button
                      key={shift}
                      type="button"
                      onClick={() => toggleShift(shift)}
                      className={`py-2.5 px-3 rounded-[11px] font-semibold text-[14px] border transition ${
                        selected
                          ? "bg-[#1f9d55] border-[#1f9d55] text-white"
                          : "bg-[#faf9f7] border-[#e2e4e8] text-[#2a303c] hover:bg-white"
                      }`}
                    >
                      {shift}
                    </button>
                  )
                })}
              </div>
              {errors.availableShifts && (
                <p className={errClass}>{errors.availableShifts}</p>
              )}
            </div>

            {/* Previous employers */}
            <div className="pt-4 border-t border-[#e2e4e8]/70 space-y-3">
              <div className="flex items-center justify-between">
                <p className="font-mono font-bold text-[11px] tracking-[0.5px] text-[#636b78] uppercase">
                  PREVIOUS EMPLOYERS (OPTIONAL, UP TO 3)
                </p>
                {draft.previousEmployers.length < 3 && (
                  <button
                    type="button"
                    onClick={() =>
                      updateField("previousEmployers", [
                        ...draft.previousEmployers,
                        { employer: "", position: "" },
                      ])
                    }
                    className="text-[13px] font-bold text-[#1f9d55]"
                  >
                    + Add
                  </button>
                )}
              </div>

              {draft.previousEmployers.map((item, idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={item.employer}
                    onChange={(e) => {
                      const next = [...draft.previousEmployers]
                      next[idx] = { ...next[idx], employer: e.target.value }
                      updateField("previousEmployers", next)
                    }}
                    placeholder={`Employer ${idx + 1}`}
                    className={inputClass}
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={item.position}
                      onChange={(e) => {
                        const next = [...draft.previousEmployers]
                        next[idx] = { ...next[idx], position: e.target.value }
                        updateField("previousEmployers", next)
                      }}
                      placeholder="Position held"
                      className={inputClass}
                    />
                    {draft.previousEmployers.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          updateField(
                            "previousEmployers",
                            draft.previousEmployers.filter((_, i) => i !== idx)
                          )
                        }
                        className="px-3 rounded-[12px] border border-[#e2e4e8] text-[#636b78] hover:text-[#dc2626]"
                        aria-label="Remove"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {role.roleQuestions.length > 0 && (
              <div className="pt-4 border-t border-[#e2e4e8]/70 space-y-4">
                <p className="font-mono font-bold text-[11px] tracking-[0.5px] text-[#636b78] uppercase">
                  ROLE QUESTIONS · {role.title}
                </p>
                {role.roleQuestions.map((q) => {
                  const val = draft.roleAnswers[q.id] || ""
                  const setAns = (answer: string) => {
                    updateField("roleAnswers", { ...draft.roleAnswers, [q.id]: answer })
                    setErrors((prev) => {
                      const next = { ...prev }
                      delete next[`rq_${q.id}`]
                      return next
                    })
                  }
                  return (
                    <div key={q.id}>
                      <label className={labelClass}>
                        {q.label} {q.required ? "*" : ""}
                      </label>
                      {q.type === "yes_no" ? (
                        <div className="flex gap-2.5">
                          {["Yes", "No"].map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setAns(opt)}
                              className={`w-24 py-2.5 rounded-[11px] font-semibold text-[14px] border transition ${
                                val === opt
                                  ? "bg-[#1f9d55] border-[#1f9d55] text-white"
                                  : "bg-[#faf9f7] border-[#e2e4e8] text-[#2a303c]"
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      ) : q.type === "select" ? (
                        <select
                          value={val}
                          onChange={(e) => setAns(e.target.value)}
                          className={inputClass}
                        >
                          <option value="">Select</option>
                          {(q.options ?? []).map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <textarea
                          rows={2}
                          value={val}
                          onChange={(e) => setAns(e.target.value)}
                          placeholder={q.placeholder}
                          className={`${inputClass} resize-none`}
                        />
                      )}
                      {errors[`rq_${q.id}`] && (
                        <p className={errClass}>{errors[`rq_${q.id}`]}</p>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {/* ================= STEP 3: IDENTITY ================= */}
        {draft.step === 3 && (
          <div className="space-y-5">
            <div className="space-y-1">
              <h2 className="font-heading font-extrabold text-[22px] sm:text-[24px] text-[#2a303c]">
                Identity &amp; documents
              </h2>
              <p className="text-[14px] text-[#636b78]">
                BVN is collected as an 11-digit number only. All uploads are stored
                privately under NDPA 2023.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className={labelClass}>NIN (11 digits) *</label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={11}
                  value={draft.nin}
                  onChange={(e) =>
                    updateField("nin", e.target.value.replace(/\D/g, ""))
                  }
                  placeholder="11 digits"
                  className={`${inputClass} font-mono tracking-wider`}
                />
                {errors.nin && <p className={errClass}>{errors.nin}</p>}
              </div>
              <div>
                <label className={labelClass}>BVN (11 digits) *</label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={11}
                  value={draft.bvn}
                  onChange={(e) =>
                    updateField("bvn", e.target.value.replace(/\D/g, ""))
                  }
                  placeholder="11 digits"
                  className={`${inputClass} font-mono tracking-wider`}
                />
                {errors.bvn && <p className={errClass}>{errors.bvn}</p>}
              </div>
            </div>

            {/* Clean Passport Upload Row */}
            <div className="pt-4 border-t border-[#e2e4e8]/70 space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <label className={labelClass}>Passport photograph *</label>
                  <p className="text-[12.5px] text-[#636b78]">
                    Clear face on plain background · JPG/PNG, max 5 MB · auto-cropped to
                    600×600 px
                  </p>
                </div>
                {draft.passportPhoto?.previewDataUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={draft.passportPhoto.previewDataUrl}
                    alt="Passport preview"
                    className="w-16 h-16 rounded-[12px] object-cover border border-[#e2e4e8] flex-shrink-0"
                  />
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <label className="cursor-pointer bg-[#1e2430] hover:bg-[#2c3545] text-white font-semibold text-[13.5px] px-4 py-2.5 rounded-[11px] transition">
                  {uploadingField === "passportPhoto"
                    ? "Compressing…"
                    : draft.passportPhoto
                      ? "Replace photo"
                      : "Upload photo"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png"
                    className="hidden"
                    onChange={(e) =>
                      handleFileChange(
                        e.target.files?.[0],
                        "passport",
                        "passportPhoto"
                      )
                    }
                  />
                </label>
                <label className="cursor-pointer bg-[#faf9f7] hover:bg-white border border-[#e2e4e8] text-[#2a303c] font-semibold text-[13.5px] px-4 py-2.5 rounded-[11px] transition">
                  Use camera
                  <input
                    type="file"
                    accept="image/jpeg,image/png"
                    capture="user"
                    className="hidden"
                    onChange={(e) =>
                      handleFileChange(
                        e.target.files?.[0],
                        "passport",
                        "passportPhoto"
                      )
                    }
                  />
                </label>
                {draft.passportPhoto && (
                  <span className="text-[12.5px] font-medium text-[#1f9d55]">
                    ✓ Ready ({Math.max(1, Math.round(draft.passportPhoto.size / 1024))}{" "}
                    KB)
                  </span>
                )}
              </div>
              {errors.passportPhoto && (
                <p className={errClass}>{errors.passportPhoto}</p>
              )}
            </div>

            {/* Optional Files */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-4 border-t border-[#e2e4e8]/70">
              <div className="rounded-[14px] border border-[#e2e4e8] bg-[#faf9f7] p-4 space-y-2">
                <span className="block font-semibold text-[13.5px] text-[#2a303c]">
                  NIN slip or ID card{" "}
                  <span className="font-normal text-[#636b78]">(optional)</span>
                </span>
                <label className="inline-block cursor-pointer text-[13px] font-bold text-[#1f9d55] hover:underline">
                  {draft.ninSlip ? `✓ ${draft.ninSlip.name}` : "Upload JPG, PNG or PDF"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,application/pdf"
                    className="hidden"
                    onChange={(e) =>
                      handleFileChange(e.target.files?.[0], "document", "ninSlip")
                    }
                  />
                </label>
                {errors.ninSlip && <p className={errClass}>{errors.ninSlip}</p>}
              </div>

              <div className="rounded-[14px] border border-[#e2e4e8] bg-[#faf9f7] p-4 space-y-2">
                <span className="block font-semibold text-[13.5px] text-[#2a303c]">
                  CV / Résumé{" "}
                  <span className="font-normal text-[#636b78]">(optional)</span>
                </span>
                <label className="inline-block cursor-pointer text-[13px] font-bold text-[#1f9d55] hover:underline">
                  {draft.cvFile ? `✓ ${draft.cvFile.name}` : "Upload PDF, DOC or DOCX"}
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    className="hidden"
                    onChange={(e) =>
                      handleFileChange(e.target.files?.[0], "cv", "cvFile")
                    }
                  />
                </label>
                {errors.cvFile && <p className={errClass}>{errors.cvFile}</p>}
              </div>
            </div>
          </div>
        )}

        {/* ================= STEP 4: GUARANTOR ================= */}
        {draft.step === 4 && (
          <div className="space-y-5">
            <div className="space-y-1">
              <h2 className="font-heading font-extrabold text-[22px] sm:text-[24px] text-[#2a303c]">
                Guarantor details
              </h2>
              <p className="text-[14px] text-[#636b78]">
                One guarantor is required. Make sure they agreed to share their details.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className={labelClass}>Full name *</label>
                <input
                  type="text"
                  value={draft.guarantorFullName}
                  onChange={(e) => updateField("guarantorFullName", e.target.value)}
                  className={inputClass}
                />
                {errors.guarantorFullName && (
                  <p className={errClass}>{errors.guarantorFullName}</p>
                )}
              </div>
              <div>
                <label className={labelClass}>Relationship *</label>
                <select
                  value={draft.guarantorRelationship}
                  onChange={(e) =>
                    updateField("guarantorRelationship", e.target.value)
                  }
                  className={inputClass}
                >
                  <option value="">Select</option>
                  {GUARANTOR_RELATIONSHIPS.map((rel) => (
                    <option key={rel} value={rel}>
                      {rel}
                    </option>
                  ))}
                </select>
                {errors.guarantorRelationship && (
                  <p className={errClass}>{errors.guarantorRelationship}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className={labelClass}>Phone number *</label>
                <input
                  type="tel"
                  value={draft.guarantorPhone}
                  onChange={(e) => updateField("guarantorPhone", e.target.value)}
                  placeholder="Different from yours"
                  className={inputClass}
                />
                {errors.guarantorPhone && (
                  <p className={errClass}>{errors.guarantorPhone}</p>
                )}
              </div>
              <div>
                <label className={labelClass}>Email (optional)</label>
                <input
                  type="email"
                  value={draft.guarantorEmail}
                  onChange={(e) => updateField("guarantorEmail", e.target.value)}
                  className={inputClass}
                />
                {errors.guarantorEmail && (
                  <p className={errClass}>{errors.guarantorEmail}</p>
                )}
              </div>
            </div>

            <div>
              <label className={labelClass}>Residential address *</label>
              <input
                type="text"
                value={draft.guarantorAddress}
                onChange={(e) => updateField("guarantorAddress", e.target.value)}
                className={inputClass}
              />
              {errors.guarantorAddress && (
                <p className={errClass}>{errors.guarantorAddress}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className={labelClass}>Occupation / employer *</label>
                <input
                  type="text"
                  value={draft.guarantorOccupation}
                  onChange={(e) => updateField("guarantorOccupation", e.target.value)}
                  className={inputClass}
                />
                {errors.guarantorOccupation && (
                  <p className={errClass}>{errors.guarantorOccupation}</p>
                )}
              </div>
              <div>
                <label className={labelClass}>Office address (optional)</label>
                <input
                  type="text"
                  value={draft.guarantorOfficeAddress}
                  onChange={(e) =>
                    updateField("guarantorOfficeAddress", e.target.value)
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className={labelClass}>Years known applicant *</label>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={draft.guarantorYearsKnown}
                  onChange={(e) => updateField("guarantorYearsKnown", e.target.value)}
                  className={inputClass}
                />
                {errors.guarantorYearsKnown && (
                  <p className={errClass}>{errors.guarantorYearsKnown}</p>
                )}
              </div>
              <div>
                <label className={labelClass}>Guarantor NIN (11 digits) *</label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={11}
                  value={draft.guarantorNin}
                  onChange={(e) =>
                    updateField("guarantorNin", e.target.value.replace(/\D/g, ""))
                  }
                  placeholder="11 digits"
                  className={`${inputClass} font-mono tracking-wider`}
                />
                {errors.guarantorNin && (
                  <p className={errClass}>{errors.guarantorNin}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-4 border-t border-[#e2e4e8]/70">
              <div className="rounded-[14px] border border-[#e2e4e8] bg-[#faf9f7] p-4 space-y-2.5">
                <span className="block font-semibold text-[13.5px] text-[#2a303c]">
                  Guarantor photo *
                </span>
                {draft.guarantorPhoto?.previewDataUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={draft.guarantorPhoto.previewDataUrl}
                    alt="Guarantor preview"
                    className="w-14 h-14 rounded-[10px] object-cover border border-[#e2e4e8]"
                  />
                )}
                <label className="inline-block cursor-pointer text-[13px] font-bold text-[#1f9d55] hover:underline">
                  {uploadingField === "guarantorPhoto"
                    ? "Compressing…"
                    : draft.guarantorPhoto
                      ? "✓ Photo uploaded (replace)"
                      : "Upload JPG or PNG"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png"
                    className="hidden"
                    onChange={(e) =>
                      handleFileChange(
                        e.target.files?.[0],
                        "passport",
                        "guarantorPhoto"
                      )
                    }
                  />
                </label>
                {errors.guarantorPhoto && (
                  <p className={errClass}>{errors.guarantorPhoto}</p>
                )}
              </div>

              <div className="rounded-[14px] border border-[#e2e4e8] bg-[#faf9f7] p-4 space-y-2.5">
                <span className="block font-semibold text-[13.5px] text-[#2a303c]">
                  Guarantor valid ID *
                </span>
                <p className="text-[12px] text-[#636b78]">
                  NIN slip, licence, voter&apos;s card or passport
                </p>
                <label className="inline-block cursor-pointer text-[13px] font-bold text-[#1f9d55] hover:underline">
                  {draft.guarantorId
                    ? `✓ ${draft.guarantorId.name}`
                    : "Upload JPG, PNG or PDF"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,application/pdf"
                    className="hidden"
                    onChange={(e) =>
                      handleFileChange(
                        e.target.files?.[0],
                        "document",
                        "guarantorId"
                      )
                    }
                  />
                </label>
                {errors.guarantorId && (
                  <p className={errClass}>{errors.guarantorId}</p>
                )}
              </div>
            </div>

            <p className="text-[13px] text-[#636b78]">
              <strong className="text-[#2a303c]">Signed guarantor form:</strong> Required
              at interview stage once shortlisted.
            </p>
          </div>
        )}

        {/* ================= STEP 5: REVIEW & CONSENT ================= */}
        {draft.step === 5 && (
          <div className="space-y-6">
            <h2 className="font-heading font-extrabold text-[22px] sm:text-[24px] text-[#2a303c]">
              Review &amp; submit
            </h2>

            <div className="divide-y divide-[#e2e4e8]/80 border border-[#e2e4e8] rounded-[16px] bg-[#faf9f7] px-4 sm:px-5">
              <div className="py-3.5 space-y-1 text-[14px]">
                <div className="flex justify-between">
                  <span className="font-mono text-[11px] font-bold text-[#636b78] uppercase">
                    PERSONAL
                  </span>
                  <button
                    type="button"
                    onClick={() => updateField("step", 1)}
                    className="text-[12.5px] font-bold text-[#1f9d55]"
                  >
                    Edit
                  </button>
                </div>
                <p className="font-semibold text-[#2a303c]">
                  {[draft.firstName, draft.middleName, draft.surname]
                    .filter(Boolean)
                    .join(" ")}
                </p>
                <p className="text-[#636b78]">
                  {draft.phone} · {draft.email}
                </p>
                <p className="text-[#636b78]">
                  {draft.residentialArea}, {draft.residentialCity} ·{" "}
                  {draft.stateOfOrigin} ({draft.lga})
                </p>
              </div>

              <div className="py-3.5 space-y-1 text-[14px]">
                <div className="flex justify-between">
                  <span className="font-mono text-[11px] font-bold text-[#636b78] uppercase">
                    ROLE &amp; SHIFTS
                  </span>
                  <button
                    type="button"
                    onClick={() => updateField("step", 2)}
                    className="text-[12.5px] font-bold text-[#1f9d55]"
                  >
                    Edit
                  </button>
                </div>
                <p className="font-semibold text-[#2a303c]">
                  {role.title} · {draft.yearsExperience} yr(s) experience
                </p>
                <p className="text-[#636b78]">
                  {draft.availableShifts.join(", ")} · Starts {draft.earliestStartDate}
                </p>
              </div>

              <div className="py-3.5 space-y-1 text-[14px]">
                <div className="flex justify-between">
                  <span className="font-mono text-[11px] font-bold text-[#636b78] uppercase">
                    IDENTITY &amp; GUARANTOR
                  </span>
                  <button
                    type="button"
                    onClick={() => updateField("step", 3)}
                    className="text-[12.5px] font-bold text-[#1f9d55]"
                  >
                    Edit
                  </button>
                </div>
                <p className="font-mono text-[13px] text-[#636b78]">
                  NIN {draft.nin.slice(0, 2)}*******{draft.nin.slice(-2)} · BVN{" "}
                  {draft.bvn.slice(0, 2)}*******{draft.bvn.slice(-2)}
                </p>
                <p className="text-[#636b78]">
                  Guarantor: {draft.guarantorFullName} ({draft.guarantorPhone})
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.declarationAgreed}
                  onChange={(e) => updateField("declarationAgreed", e.target.checked)}
                  className="mt-1 h-4 w-4 accent-[#1f9d55]"
                />
                <span className="text-[13.5px] text-[#2a303c] leading-[1.45]">
                  I declare that all information provided is true and accurate.
                </span>
              </label>
              {errors.declarationAgreed && (
                <p className={errClass}>{errors.declarationAgreed}</p>
              )}

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.consentVerification}
                  onChange={(e) =>
                    updateField("consentVerification", e.target.checked)
                  }
                  className="mt-1 h-4 w-4 accent-[#1f9d55]"
                />
                <span className="text-[13.5px] text-[#2a303c] leading-[1.45]">
                  I consent to STEM Park verifying my NIN, BVN and guarantor details
                  under the{" "}
                  <Link
                    href="/careers/privacy"
                    target="_blank"
                    className="text-[#1f9d55] font-semibold underline"
                  >
                    Privacy Notice
                  </Link>
                  .
                </span>
              </label>
              {errors.consentVerification && (
                <p className={errClass}>{errors.consentVerification}</p>
              )}

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.guarantorConsentConfirmed}
                  onChange={(e) =>
                    updateField("guarantorConsentConfirmed", e.target.checked)
                  }
                  className="mt-1 h-4 w-4 accent-[#1f9d55]"
                />
                <span className="text-[13.5px] text-[#2a303c] leading-[1.45]">
                  My guarantor agreed to share their details, photo and ID with STEM
                  Park.
                </span>
              </label>
              {errors.guarantorConsentConfirmed && (
                <p className={errClass}>{errors.guarantorConsentConfirmed}</p>
              )}
            </div>

            <div>
              <label className={labelClass}>Type your full name as signature *</label>
              <input
                type="text"
                value={draft.signatureFullName}
                onChange={(e) => updateField("signatureFullName", e.target.value)}
                placeholder={
                  [draft.firstName, draft.surname].filter(Boolean).join(" ") ||
                  "Full name"
                }
                className={inputClass}
              />
              {errors.signatureFullName && (
                <p className={errClass}>{errors.signatureFullName}</p>
              )}
            </div>
            {submitError && (
              <div className="bg-[#fce4e4] rounded-[12px] p-3.5 text-[13.5px] font-medium text-[#dc2626]">
                {submitError}
              </div>
            )}
          </div>
        )}

        {/* Navigation Row */}
        {draft.step >= 1 && draft.step <= 5 && (
          <div className="flex items-center justify-between gap-3 pt-4 border-t border-[#e2e4e8]/80">
            <button
              type="button"
              onClick={handleBack}
              disabled={busyAction !== null}
              className="px-4 py-3 rounded-[12px] text-[14.5px] font-semibold text-[#636b78] hover:text-[#2a303c] hover:bg-[#f7f6f3] transition disabled:opacity-50"
            >
              ← Back
            </button>

            {draft.step < 5 ? (
              <button
                type="button"
                onClick={handleNext}
                disabled={uploadingField !== null}
                className="bg-[#1f9d55] hover:bg-[#188346] disabled:opacity-60 active:scale-[0.99] text-white font-bold text-[15px] px-7 py-3.5 rounded-[14px] transition"
              >
                {uploadingField ? "Uploading…" : "Continue →"}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinalSubmit}
                disabled={busyAction === "submit"}
                className="bg-[#1f9d55] hover:bg-[#188346] disabled:opacity-60 active:scale-[0.99] text-white font-bold text-[15px] px-7 py-3.5 rounded-[14px] transition"
              >
                {busyAction === "submit" ? "Submitting…" : "Submit application"}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
