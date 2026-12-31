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
  findExistingSubmission,
  loadDraft,
  recordSubmission,
  saveDraft,
} from "@/lib/careers/draft-storage"
import {
  cropAndCompressPassport,
  normalizeNigerianPhone,
  validateAdultDob,
  validateElevenDigits,
  validateEmail,
  validateFileUpload,
  validateNigerianPhone,
} from "@/lib/careers/validation"

interface ApplicationWizardProps {
  role: CareerRole
}

const STEP_LABELS = [
  "Start",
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

const inputClass =
  "w-full px-3.5 py-3 rounded-[12px] border border-[#e2e4e8] bg-white text-[15px] text-[#2a303c] placeholder:text-[#636b78]/70 focus:outline-none focus:border-[#1f9d55] focus:ring-2 focus:ring-[#1f9d55]/15 transition"

const labelClass = "block font-body font-bold text-[13px] text-[#2a303c] mb-1.5"
const errClass = "mt-1 text-[12.5px] font-medium text-[#dc2626]"

export function ApplicationWizard({ role }: ApplicationWizardProps) {
  const [draft, setDraft] = useState<ApplicationDraft>(() =>
    createEmptyDraft(role.slug)
  )
  const [restoredFromDraft, setRestoredFromDraft] = useState(false)
  const [codeSent, setCodeSent] = useState(false)
  const [otpInput, setOtpInput] = useState("")
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [uploadingField, setUploadingField] = useState<string | null>(null)
  const [duplicateAppNo, setDuplicateAppNo] = useState<string | null>(null)

  // Hydrate saved draft on mount
  useEffect(() => {
    const existing = loadDraft(role.slug)
    if (existing && existing.step < 6) {
      setDraft(existing)
      if (existing.step > 0 || existing.phone || existing.firstName) {
        setRestoredFromDraft(true)
      }
    }
  }, [role.slug])

  // Auto-save draft whenever draft changes (until confirmed)
  useEffect(() => {
    if (draft.step < 6 && (draft.phone || draft.email || draft.firstName || draft.step > 0)) {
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

  // --- Step 0: Start & OTP verification ---
  const handleSendCode = () => {
    const nextErrors: Record<string, string> = {}
    const phoneErr = validateNigerianPhone(draft.phone)
    const emailErr = validateEmail(draft.email, true)
    if (phoneErr) nextErrors.phone = phoneErr
    if (emailErr) nextErrors.email = emailErr

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    const existingSub = findExistingSubmission(
      role.slug,
      normalizeNigerianPhone(draft.phone)
    )
    if (existingSub) {
      setDuplicateAppNo(existingSub.applicationNumber)
      return
    }
    setDuplicateAppNo(null)
    setErrors({})
    setCodeSent(true)
  }

  const handleVerifyCode = () => {
    const cleaned = otpInput.replace(/\D/g, "")
    if (cleaned.length !== 6) {
      setErrors({ otp: "Enter the 6-digit verification code sent to your phone or email." })
      return
    }
    setErrors({})
    setDraft((prev) => ({ ...prev, verified: true, step: 1 }))
    scrollTop()
  }

  // --- Step 1 validation ---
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
    if (!draft.lga) e.lga = "Local government area (LGA) is required."
    if (!draft.highestEducation)
      e.highestEducation = "Select your highest education level."
    if (!draft.nextOfKinName.trim())
      e.nextOfKinName = "Next of kin full name is required."
    if (!draft.nextOfKinRelationship.trim())
      e.nextOfKinRelationship = "Relationship to next of kin is required."
    const nokPhoneErr = validateNigerianPhone(draft.nextOfKinPhone)
    if (nokPhoneErr) e.nextOfKinPhone = nokPhoneErr

    setErrors(e)
    return Object.keys(e).length === 0
  }

  // --- Step 2 validation ---
  const validateStep2 = (): boolean => {
    const e: Record<string, string> = {}
    if (draft.yearsExperience === "" || Number(draft.yearsExperience) < 0) {
      e.yearsExperience = "Enter your years of experience (enter 0 if none)."
    }
    if (draft.availableShifts.length === 0) {
      e.availableShifts = "Select at least one shift you can work."
    }
    if (!draft.earliestStartDate) {
      e.earliestStartDate = "Select your earliest available start date."
    }
    for (const q of role.roleQuestions) {
      if (q.required && !(draft.roleAnswers[q.id] || "").trim()) {
        e[`rq_${q.id}`] = "Please answer this question."
      }
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  // --- Step 3 validation ---
  const validateStep3 = (): boolean => {
    const e: Record<string, string> = {}
    const ninErr = validateElevenDigits(draft.nin, "NIN")
    const bvnErr = validateElevenDigits(draft.bvn, "BVN")
    if (ninErr) e.nin = ninErr
    if (bvnErr) e.bvn = bvnErr
    if (!ninErr && !bvnErr && draft.nin.trim() === draft.bvn.trim()) {
      e.bvn = "NIN and BVN cannot be the same 11-digit number."
    }
    if (!draft.passportPhoto) {
      e.passportPhoto = "Upload or capture a clear passport photograph."
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  // --- Step 4 validation ---
  const validateStep4 = (): boolean => {
    const e: Record<string, string> = {}
    if (!draft.guarantorFullName.trim())
      e.guarantorFullName = "Guarantor full name is required."
    if (!draft.guarantorRelationship)
      e.guarantorRelationship = "Select how your guarantor knows you."
    const gPhoneErr = validateNigerianPhone(draft.guarantorPhone)
    if (gPhoneErr) {
      e.guarantorPhone = gPhoneErr
    } else if (
      normalizeNigerianPhone(draft.guarantorPhone) ===
      normalizeNigerianPhone(draft.phone)
    ) {
      e.guarantorPhone = "Guarantor phone number must be different from yours."
    }
    const gEmailErr = validateEmail(draft.guarantorEmail, false)
    if (gEmailErr) e.guarantorEmail = gEmailErr
    if (!draft.guarantorAddress.trim())
      e.guarantorAddress = "Guarantor residential address is required."
    if (!draft.guarantorOccupation.trim())
      e.guarantorOccupation = "Occupation, employer or business name is required."
    if (
      draft.guarantorYearsKnown === "" ||
      Number(draft.guarantorYearsKnown) <= 0
    ) {
      e.guarantorYearsKnown = "Enter how many years your guarantor has known you."
    }
    const gNinErr = validateElevenDigits(draft.guarantorNin, "Guarantor NIN")
    if (gNinErr) {
      e.guarantorNin = gNinErr
    } else if (draft.guarantorNin.trim() === draft.nin.trim()) {
      e.guarantorNin = "Guarantor NIN must differ from the applicant's NIN."
    }
    if (!draft.guarantorPhoto) {
      e.guarantorPhoto = "Upload your guarantor's passport photograph."
    }
    if (!draft.guarantorId) {
      e.guarantorId = "Upload your guarantor's valid ID (NIN slip, licence, voter's card or passport)."
    }

    setErrors(e)
    return Object.keys(e).length === 0
  }

  // --- Step 5 validation & submit ---
  const handleFinalSubmit = () => {
    const e: Record<string, string> = {}
    if (!draft.declarationAgreed) {
      e.declarationAgreed = "You must confirm that all information is true."
    }
    if (!draft.consentVerification) {
      e.consentVerification =
        "Consent is required so STEM Park can verify your details for recruitment."
    }
    if (!draft.guarantorConsentConfirmed) {
      e.guarantorConsentConfirmed =
        "Please confirm your guarantor agreed to share their details."
    }
    if (draft.signatureFullName.trim().length < 3) {
      e.signatureFullName = "Type your full name as your signature."
    }
    if (Object.keys(e).length > 0) {
      setErrors(e)
      return
    }

    const appNumber = recordSubmission(
      role.slug,
      normalizeNigerianPhone(draft.phone)
    )
    clearDraft(role.slug)
    setErrors({})
    setDraft((prev) => ({
      ...prev,
      step: 6,
      applicationNumber: appNumber,
    }))
    scrollTop()
  }

  const handleNext = () => {
    let ok = true
    if (draft.step === 1) ok = validateStep1()
    if (draft.step === 2) ok = validateStep2()
    if (draft.step === 3) ok = validateStep3()
    if (draft.step === 4) ok = validateStep4()
    if (!ok) {
      scrollTop()
      return
    }
    setDraft((prev) => ({ ...prev, step: prev.step + 1 }))
    scrollTop()
  }

  const handleBack = () => {
    setErrors({})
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
    try {
      let meta: UploadedFileMeta = {
        name: file.name,
        size: file.size,
        type: file.type,
      }
      if (kind === "passport") {
        const previewDataUrl = await cropAndCompressPassport(file)
        meta = {
          name: "passport-600x600.jpg",
          size: Math.round((previewDataUrl.length * 3) / 4),
          type: "image/jpeg",
          previewDataUrl,
        }
      }
      updateField(targetKey, meta)
    } catch {
      setErrors((prev) => ({
        ...prev,
        [targetKey]: "Could not process this file. Try a different JPG or PNG.",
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
      <div className="bg-white border border-[#e2e4e8] rounded-[28px] p-6 sm:p-10 space-y-6">
        <div className="w-16 h-16 rounded-full bg-[#e3f4ea] text-[#1f9d55] flex items-center justify-center text-3xl font-bold">
          ✓
        </div>

        <div className="space-y-2">
          <span className="font-mono font-bold text-[12px] tracking-[0.52px] text-[#1f9d55] uppercase">
            APPLICATION SUBMITTED
          </span>
          <h1 className="font-heading font-extrabold text-[30px] sm:text-[40px] leading-tight text-[#2a303c]">
            We&apos;ve received your application, {draft.firstName}.
          </h1>
          <p className="font-body text-[15px] sm:text-[16px] text-[#636b78] leading-[1.55]">
            Your application for <strong>{role.title}</strong> ({role.department}) has
            been saved. Keep your application number below for all enquiries.
          </p>
        </div>

        {/* Application Number Card */}
        <div className="bg-[#1e2430] text-white rounded-[20px] p-6 space-y-3">
          <div className="font-mono text-[11px] text-[#a3abb8] uppercase tracking-[0.6px]">
            APPLICATION NUMBER
          </div>
          <div className="font-mono font-bold text-[30px] sm:text-[36px] tracking-[1px] text-white">
            {draft.applicationNumber}
          </div>
          <div className="text-[13.5px] text-[#a3abb8]">
            Confirmation sent to {draft.phone} &amp; {draft.email}
          </div>
        </div>

        {/* What happens next */}
        <div className="bg-[#f7f6f3] rounded-[20px] p-6 space-y-3">
          <h2 className="font-heading font-extrabold text-[20px] text-[#2a303c]">
            What happens next
          </h2>
          <ol className="space-y-2.5 text-[14.5px] text-[#636b78] list-decimal pl-5 leading-[1.5]">
            <li>
              <strong>Review &amp; Shortlisting:</strong> Our HR team reviews your
              details and experience. You&apos;ll hear from us by SMS/WhatsApp and email.
            </li>
            <li>
              <strong>Interview invitation:</strong> Shortlisted candidates receive a
              date, time and instructions on what to bring (your original NIN slip and
              STEM Park&apos;s signed guarantor form).
            </li>
            <li>
              <strong>Guarantor &amp; identity check:</strong> We contact your guarantor
              and verify identity details before making a final offer.
            </li>
          </ol>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Link
            href="/careers"
            className="flex-1 bg-[#1f9d55] hover:bg-[#188346] text-white font-bold text-[15px] py-3.5 px-6 rounded-[14px] text-center transition"
          >
            View other open roles
          </Link>
          <Link
            href="/"
            className="bg-white hover:bg-[#f7f6f3] border border-[#e2e4e8] text-[#2a303c] font-bold text-[15px] py-3.5 px-6 rounded-[14px] text-center transition"
          >
            Back to STEM PARK
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Role Header Strip */}
      <div className="bg-[#1e2430] text-white rounded-[22px] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="font-mono font-bold text-[11px] tracking-[0.52px] text-[#4cc384] uppercase">
            APPLYING FOR · {role.department}
          </span>
          <h1 className="font-heading font-extrabold text-[24px] sm:text-[30px] leading-tight mt-0.5">
            {role.title}
          </h1>
          <p className="text-[13.5px] text-[#a3abb8] mt-1">
            {formatNairaMonthly(role.monthlySalary)} / month · {role.location}
          </p>
        </div>
        <div className="text-[12.5px] font-mono text-[#e9ecf2] bg-[#262e3b] px-3.5 py-2 rounded-[12px] w-fit">
          Step {draft.step} of 5 · {STEP_LABELS[draft.step]}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="w-full h-2 bg-[#e2e4e8] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#1f9d55] rounded-full transition-all duration-300"
            style={{ width: `${Math.max(8, progressPct)}%` }}
          />
        </div>
        <div className="grid grid-cols-6 gap-1 text-center">
          {STEP_LABELS.map((lbl, idx) => (
            <span
              key={lbl}
              className={`font-mono text-[10.5px] sm:text-[11px] font-bold truncate ${
                idx <= draft.step ? "text-[#1f9d55]" : "text-[#636b78]/60"
              }`}
            >
              {lbl}
            </span>
          ))}
        </div>
      </div>

      {/* Restored Draft Notice */}
      {restoredFromDraft && (
        <div className="bg-[#e3f4ea] border border-[#1f9d55]/30 rounded-[16px] px-4 py-3 flex items-center justify-between gap-3 text-[13.5px] text-[#2a303c]">
          <span>
            <strong className="text-[#1f9d55]">Saved draft loaded.</strong> Your
            progress is saved automatically for 14 days.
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
            className="text-[12.5px] font-bold text-[#636b78] hover:text-[#dc2626] whitespace-nowrap underline"
          >
            Start fresh
          </button>
        </div>
      )}

      {/* Main Step Card */}
      <div className="bg-white border border-[#e2e4e8] rounded-[24px] p-5 sm:p-8 space-y-6">
        {/* ================= STEP 0: START & VERIFY ================= */}
        {draft.step === 0 && (
          <div className="space-y-5">
            <div className="space-y-1.5">
              <h2 className="font-heading font-extrabold text-[24px] sm:text-[28px] text-[#2a303c]">
                Start your application
              </h2>
              <p className="font-body text-[14.5px] text-[#636b78] leading-[1.5]">
                Enter your WhatsApp phone number and email. We send a one-time 6-digit
                code to confirm them and let you resume later if you stop halfway.
              </p>
            </div>

            <div className="bg-[#fdf0dc] rounded-[14px] p-4 text-[13.5px] text-[#2a303c]">
              <strong className="text-[#9a5504]">Shifts:</strong> {SHIFTS_NOTICE}
            </div>

            {duplicateAppNo && (
              <div className="bg-[#fce4e4] border border-[#dc2626]/30 rounded-[14px] p-4 text-[14px] text-[#2a303c] space-y-1">
                <p className="font-bold text-[#dc2626]">
                  Active application already found ({duplicateAppNo})
                </p>
                <p className="text-[13.5px]">
                  Only one active application per role is allowed per phone number. You
                  can still apply for other open roles at STEM Park.
                </p>
              </div>
            )}

            <div>
              <label className={labelClass}>Phone number (WhatsApp) *</label>
              <input
                type="tel"
                value={draft.phone}
                onChange={(e) => updateField("phone", e.target.value)}
                placeholder="e.g. 0803 123 4567 or +2348031234567"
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

            {!codeSent ? (
              <button
                type="button"
                onClick={handleSendCode}
                className="w-full bg-[#1f9d55] hover:bg-[#188346] active:scale-[0.99] text-white font-bold text-[16px] py-4 rounded-[14px] transition shadow-sm"
              >
                Send verification code
              </button>
            ) : (
              <div className="space-y-4 pt-2 border-t border-[#e2e4e8]">
                <div className="bg-[#e3f4ea] rounded-[14px] p-4 text-[13.5px] text-[#2a303c]">
                  <strong className="text-[#1f9d55]">Code sent!</strong> Enter the
                  6-digit code sent to <strong>{draft.phone}</strong> /{" "}
                  <strong>{draft.email}</strong>.
                  <span className="block text-[12px] text-[#636b78] mt-1">
                    Preview mode: enter any 6 digits (e.g.{" "}
                    <span className="font-mono font-bold text-[#2a303c]">482190</span>)
                    to verify and continue.
                  </span>
                </div>

                <div>
                  <label className={labelClass}>6-digit verification code *</label>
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
                    placeholder="482190"
                    className={`${inputClass} font-mono tracking-[0.35em] text-center text-[20px] font-bold`}
                  />
                  {errors.otp && <p className={errClass}>{errors.otp}</p>}
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={handleVerifyCode}
                    className="flex-1 bg-[#1f9d55] hover:bg-[#188346] text-white font-bold text-[16px] py-4 rounded-[14px] transition shadow-sm"
                  >
                    Verify &amp; continue to Step 1
                  </button>
                  <button
                    type="button"
                    onClick={() => setCodeSent(false)}
                    className="bg-white border border-[#e2e4e8] text-[#636b78] font-bold text-[14px] py-3.5 px-5 rounded-[14px]"
                  >
                    Change contact
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= STEP 1: PERSONAL DETAILS ================= */}
        {draft.step === 1 && (
          <div className="space-y-5">
            <div>
              <span className="font-mono font-bold text-[11px] text-[#1f9d55] uppercase">
                STEP 1 OF 5
              </span>
              <h2 className="font-heading font-extrabold text-[24px] sm:text-[28px] text-[#2a303c]">
                Personal details
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className={labelClass}>First name *</label>
                <input
                  type="text"
                  value={draft.firstName}
                  onChange={(e) => updateField("firstName", e.target.value)}
                  placeholder="First name"
                  className={inputClass}
                />
                {errors.firstName && <p className={errClass}>{errors.firstName}</p>}
              </div>
              <div>
                <label className={labelClass}>Middle name (optional)</label>
                <input
                  type="text"
                  value={draft.middleName}
                  onChange={(e) => updateField("middleName", e.target.value)}
                  placeholder="Middle name"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Surname *</label>
                <input
                  type="text"
                  value={draft.surname}
                  onChange={(e) => updateField("surname", e.target.value)}
                  placeholder="Surname"
                  className={inputClass}
                />
                {errors.surname && <p className={errClass}>{errors.surname}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
                  <option value="">Select gender</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
                {errors.gender && <p className={errClass}>{errors.gender}</p>}
              </div>
              <div>
                <label className={labelClass}>Marital status (optional)</label>
                <select
                  value={draft.maritalStatus}
                  onChange={(e) => updateField("maritalStatus", e.target.value)}
                  className={inputClass}
                >
                  <option value="">Select status</option>
                  <option value="Single">Single</option>
                  <option value="Married">Married</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className={labelClass}>Phone (WhatsApp) · Verified</label>
                <input
                  type="tel"
                  value={draft.phone}
                  onChange={(e) => updateField("phone", e.target.value)}
                  className={`${inputClass} bg-[#f7f6f3]`}
                />
                {errors.phone && <p className={errClass}>{errors.phone}</p>}
              </div>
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
                <label className={labelClass}>Email · Verified</label>
                <input
                  type="email"
                  value={draft.email}
                  onChange={(e) => updateField("email", e.target.value)}
                  className={`${inputClass} bg-[#f7f6f3]`}
                />
                {errors.email && <p className={errClass}>{errors.email}</p>}
              </div>
            </div>

            {/* Residential Address */}
            <div className="pt-2 border-t border-[#e2e4e8]/70 space-y-4">
              <h3 className="font-heading font-bold text-[17px] text-[#2a303c]">
                Residential address
              </h3>
              <div>
                <label className={labelClass}>House number &amp; street *</label>
                <input
                  type="text"
                  value={draft.residentialAddress}
                  onChange={(e) => updateField("residentialAddress", e.target.value)}
                  placeholder="e.g. Plot 14, Crescent Road"
                  className={inputClass}
                />
                {errors.residentialAddress && (
                  <p className={errClass}>{errors.residentialAddress}</p>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className={labelClass}>Area / District *</label>
                  <input
                    type="text"
                    value={draft.residentialArea}
                    onChange={(e) => updateField("residentialArea", e.target.value)}
                    placeholder="e.g. Life Camp, Gwarinpa"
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
                    placeholder="Abuja"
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
                    <option value="">Select state</option>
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

            {/* Origin & Education */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#e2e4e8]/70">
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
                  <option value="">Select state of origin</option>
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
                <label className={labelClass}>LGA *</label>
                <select
                  value={draft.lga}
                  disabled={!draft.stateOfOrigin}
                  onChange={(e) => updateField("lga", e.target.value)}
                  className={`${inputClass} disabled:bg-[#f7f6f3] disabled:text-[#636b78]`}
                >
                  <option value="">
                    {draft.stateOfOrigin ? "Select LGA" : "Choose state first"}
                  </option>
                  {lgasForState.map((lga) => (
                    <option key={lga} value={lga}>
                      {lga}
                    </option>
                  ))}
                </select>
                {errors.lga && <p className={errClass}>{errors.lga}</p>}
              </div>
              <div>
                <label className={labelClass}>Highest education *</label>
                <select
                  value={draft.highestEducation}
                  onChange={(e) => updateField("highestEducation", e.target.value)}
                  className={inputClass}
                >
                  <option value="">Select education</option>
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

            {/* Next of Kin */}
            <div className="pt-2 border-t border-[#e2e4e8]/70 space-y-4">
              <h3 className="font-heading font-bold text-[17px] text-[#2a303c]">
                Next of kin
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className={labelClass}>Full name *</label>
                  <input
                    type="text"
                    value={draft.nextOfKinName}
                    onChange={(e) => updateField("nextOfKinName", e.target.value)}
                    placeholder="Next of kin name"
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
                    placeholder="e.g. Sister, Mother, Spouse"
                    className={inputClass}
                  />
                  {errors.nextOfKinRelationship && (
                    <p className={errClass}>{errors.nextOfKinRelationship}</p>
                  )}
                </div>
                <div>
                  <label className={labelClass}>Phone number *</label>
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
            <div>
              <span className="font-mono font-bold text-[11px] text-[#1f9d55] uppercase">
                STEP 2 OF 5
              </span>
              <h2 className="font-heading font-extrabold text-[24px] sm:text-[28px] text-[#2a303c]">
                Experience &amp; shifts
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className={labelClass}>Role applying for</label>
                <input
                  type="text"
                  readOnly
                  value={role.title}
                  className={`${inputClass} bg-[#f7f6f3] font-bold`}
                />
              </div>
              <div>
                <label className={labelClass}>Years of experience in this role *</label>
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
            </div>

            {/* Available shifts multi-select */}
            <div>
              <label className={labelClass}>
                Available shifts * (STEM Park runs 24 hours — select all you can work)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {SHIFT_OPTIONS.map((shift) => {
                  const selected = draft.availableShifts.includes(shift)
                  return (
                    <button
                      key={shift}
                      type="button"
                      onClick={() => toggleShift(shift)}
                      className={`py-3 px-4 rounded-[12px] font-bold text-[14px] border transition text-center ${
                        selected
                          ? "bg-[#1f9d55] border-[#1f9d55] text-white"
                          : "bg-white border-[#e2e4e8] text-[#2a303c] hover:bg-[#f7f6f3]"
                      }`}
                    >
                      {selected ? `✓ ${shift}` : shift}
                    </button>
                  )
                })}
              </div>
              {errors.availableShifts && (
                <p className={errClass}>{errors.availableShifts}</p>
              )}
            </div>

            {/* Expected salary (optional) */}
            <div className="max-w-sm">
              <label className={labelClass}>
                Expected monthly salary (₦) (optional)
              </label>
              <input
                type="number"
                min={0}
                value={draft.expectedSalary}
                onChange={(e) => updateField("expectedSalary", e.target.value)}
                placeholder={`Role pays ${formatNairaMonthly(role.monthlySalary)}`}
                className={inputClass}
              />
            </div>

            {/* Previous employers (up to 3) */}
            <div className="pt-2 border-t border-[#e2e4e8]/70 space-y-3">
              <div className="flex items-center justify-between">
                <label className="font-heading font-bold text-[16px] text-[#2a303c]">
                  Previous employers &amp; positions (optional, up to 3)
                </label>
                {draft.previousEmployers.length < 3 && (
                  <button
                    type="button"
                    onClick={() =>
                      updateField("previousEmployers", [
                        ...draft.previousEmployers,
                        { employer: "", position: "" },
                      ])
                    }
                    className="text-[13px] font-bold text-[#1f9d55] hover:underline"
                  >
                    + Add another
                  </button>
                )}
              </div>

              {draft.previousEmployers.map((item, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#f7f6f3] p-3.5 rounded-[14px]"
                >
                  <input
                    type="text"
                    value={item.employer}
                    onChange={(e) => {
                      const next = [...draft.previousEmployers]
                      next[idx] = { ...next[idx], employer: e.target.value }
                      updateField("previousEmployers", next)
                    }}
                    placeholder={`Employer ${idx + 1} name`}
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
                        className="px-3 rounded-[12px] border border-[#e2e4e8] bg-white text-[#636b78] hover:text-[#dc2626]"
                        aria-label="Remove employer"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Role-specific questions */}
            {role.roleQuestions.length > 0 && (
              <div className="pt-2 border-t border-[#e2e4e8]/70 space-y-4">
                <h3 className="font-heading font-bold text-[17px] text-[#2a303c]">
                  Questions for {role.title}
                </h3>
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
                        {q.label} {q.required ? "*" : "(optional)"}
                      </label>
                      {q.type === "yes_no" ? (
                        <div className="flex gap-3">
                          {["Yes", "No"].map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setAns(opt)}
                              className={`flex-1 sm:flex-none sm:w-28 py-2.5 rounded-[12px] font-bold text-[14px] border transition ${
                                val === opt
                                  ? "bg-[#1f9d55] border-[#1f9d55] text-white"
                                  : "bg-white border-[#e2e4e8] text-[#2a303c]"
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
                          <option value="">Select an option</option>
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
            <div>
              <span className="font-mono font-bold text-[11px] text-[#1f9d55] uppercase">
                STEP 3 OF 5
              </span>
              <h2 className="font-heading font-extrabold text-[24px] sm:text-[28px] text-[#2a303c]">
                Identity &amp; documents
              </h2>
              <p className="font-body text-[14px] text-[#636b78] mt-1">
                Your BVN is collected as an 11-digit number only (no BVN document needed).
                All sensitive files are stored privately under NDPA 2023.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                  placeholder="11-digit National Identification Number"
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
                  placeholder="11-digit Bank Verification Number"
                  className={`${inputClass} font-mono tracking-wider`}
                />
                {errors.bvn && <p className={errClass}>{errors.bvn}</p>}
              </div>
            </div>

            {/* Passport Photo with 600x600 square crop & camera support */}
            <div className="bg-[#f7f6f3] border border-[#e2e4e8] rounded-[18px] p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <label className="font-body font-bold text-[14px] text-[#2a303c]">
                    Passport photograph *
                  </label>
                  <p className="text-[12.5px] text-[#636b78]">
                    Clear face on a plain background · JPG or PNG, max 5 MB · Auto-cropped
                    to 600 × 600 px
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                {draft.passportPhoto?.previewDataUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={draft.passportPhoto.previewDataUrl}
                    alt="Applicant passport preview"
                    className="w-24 h-24 rounded-[14px] object-cover border border-[#e2e4e8]"
                  />
                )}
                <div className="flex flex-wrap gap-2.5">
                  <label className="cursor-pointer bg-[#1e2430] hover:bg-[#2c3545] text-white font-bold text-[13.5px] px-4 py-2.5 rounded-[12px] transition">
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
                  <label className="cursor-pointer bg-white hover:bg-[#f3f4f6] border border-[#e2e4e8] text-[#2a303c] font-bold text-[13.5px] px-4 py-2.5 rounded-[12px] transition">
                    Take with camera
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
                </div>
              </div>
              {draft.passportPhoto && (
                <p className="text-[12.5px] text-[#1f9d55] font-medium">
                  ✓ Ready ({Math.max(1, Math.round(draft.passportPhoto.size / 1024))} KB,
                  600×600 px)
                </p>
              )}
              {errors.passportPhoto && (
                <p className={errClass}>{errors.passportPhoto}</p>
              )}
            </div>

            {/* Optional NIN Slip & CV */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-[#f7f6f3] border border-[#e2e4e8] rounded-[16px] p-4 space-y-2.5">
                <label className="block font-bold text-[13.5px] text-[#2a303c]">
                  NIN slip or ID card (optional)
                </label>
                <p className="text-[12px] text-[#636b78]">JPG, PNG or PDF · max 5 MB</p>
                <label className="inline-block cursor-pointer bg-white border border-[#e2e4e8] hover:border-[#1f9d55] text-[#2a303c] font-bold text-[13px] px-3.5 py-2 rounded-[10px]">
                  {draft.ninSlip ? "Change file" : "Choose file"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,application/pdf"
                    className="hidden"
                    onChange={(e) =>
                      handleFileChange(e.target.files?.[0], "document", "ninSlip")
                    }
                  />
                </label>
                {draft.ninSlip && (
                  <p className="text-[12.5px] text-[#1f9d55] font-medium truncate">
                    ✓ {draft.ninSlip.name}
                  </p>
                )}
                {errors.ninSlip && <p className={errClass}>{errors.ninSlip}</p>}
              </div>

              <div className="bg-[#f7f6f3] border border-[#e2e4e8] rounded-[16px] p-4 space-y-2.5">
                <label className="block font-bold text-[13.5px] text-[#2a303c]">
                  CV / Résumé (optional)
                </label>
                <p className="text-[12px] text-[#636b78]">PDF, DOC or DOCX · max 5 MB</p>
                <label className="inline-block cursor-pointer bg-white border border-[#e2e4e8] hover:border-[#1f9d55] text-[#2a303c] font-bold text-[13px] px-3.5 py-2 rounded-[10px]">
                  {draft.cvFile ? "Change CV" : "Choose CV"}
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    className="hidden"
                    onChange={(e) =>
                      handleFileChange(e.target.files?.[0], "cv", "cvFile")
                    }
                  />
                </label>
                {draft.cvFile && (
                  <p className="text-[12.5px] text-[#1f9d55] font-medium truncate">
                    ✓ {draft.cvFile.name}
                  </p>
                )}
                {errors.cvFile && <p className={errClass}>{errors.cvFile}</p>}
              </div>
            </div>
          </div>
        )}

        {/* ================= STEP 4: GUARANTOR ================= */}
        {draft.step === 4 && (
          <div className="space-y-5">
            <div>
              <span className="font-mono font-bold text-[11px] text-[#1f9d55] uppercase">
                STEP 4 OF 5
              </span>
              <h2 className="font-heading font-extrabold text-[24px] sm:text-[28px] text-[#2a303c]">
                Guarantor details
              </h2>
              <p className="font-body text-[14px] text-[#636b78] mt-1">
                One guarantor is required. Please ensure your guarantor has agreed to
                share their details with STEM Park.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Guarantor full name *</label>
                <input
                  type="text"
                  value={draft.guarantorFullName}
                  onChange={(e) => updateField("guarantorFullName", e.target.value)}
                  placeholder="Guarantor's full name"
                  className={inputClass}
                />
                {errors.guarantorFullName && (
                  <p className={errClass}>{errors.guarantorFullName}</p>
                )}
              </div>
              <div>
                <label className={labelClass}>Relationship to applicant *</label>
                <select
                  value={draft.guarantorRelationship}
                  onChange={(e) =>
                    updateField("guarantorRelationship", e.target.value)
                  }
                  className={inputClass}
                >
                  <option value="">Select relationship</option>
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Guarantor phone number *</label>
                <input
                  type="tel"
                  value={draft.guarantorPhone}
                  onChange={(e) => updateField("guarantorPhone", e.target.value)}
                  placeholder="Must differ from your phone"
                  className={inputClass}
                />
                {errors.guarantorPhone && (
                  <p className={errClass}>{errors.guarantorPhone}</p>
                )}
              </div>
              <div>
                <label className={labelClass}>Guarantor email (optional)</label>
                <input
                  type="email"
                  value={draft.guarantorEmail}
                  onChange={(e) => updateField("guarantorEmail", e.target.value)}
                  placeholder="guarantor@example.com"
                  className={inputClass}
                />
                {errors.guarantorEmail && (
                  <p className={errClass}>{errors.guarantorEmail}</p>
                )}
              </div>
            </div>

            <div>
              <label className={labelClass}>Guarantor residential address *</label>
              <input
                type="text"
                value={draft.guarantorAddress}
                onChange={(e) => updateField("guarantorAddress", e.target.value)}
                placeholder="Street, area, city"
                className={inputClass}
              />
              {errors.guarantorAddress && (
                <p className={errClass}>{errors.guarantorAddress}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>
                  Occupation, employer or business name *
                </label>
                <input
                  type="text"
                  value={draft.guarantorOccupation}
                  onChange={(e) => updateField("guarantorOccupation", e.target.value)}
                  placeholder="e.g. Civil Servant, FCDA"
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
                  placeholder="Workplace address"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Years known applicant *</label>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={draft.guarantorYearsKnown}
                  onChange={(e) => updateField("guarantorYearsKnown", e.target.value)}
                  placeholder="e.g. 5"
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
                  placeholder="11-digit NIN"
                  className={`${inputClass} font-mono tracking-wider`}
                />
                {errors.guarantorNin && (
                  <p className={errClass}>{errors.guarantorNin}</p>
                )}
              </div>
            </div>

            {/* Guarantor Photo & ID uploads */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-[#f7f6f3] border border-[#e2e4e8] rounded-[16px] p-4 space-y-3">
                <label className="block font-bold text-[13.5px] text-[#2a303c]">
                  Guarantor passport photograph *
                </label>
                <p className="text-[12px] text-[#636b78]">JPG or PNG · max 5 MB</p>
                {draft.guarantorPhoto?.previewDataUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={draft.guarantorPhoto.previewDataUrl}
                    alt="Guarantor passport preview"
                    className="w-16 h-16 rounded-[10px] object-cover border border-[#e2e4e8]"
                  />
                )}
                <label className="inline-block cursor-pointer bg-white border border-[#e2e4e8] hover:border-[#1f9d55] text-[#2a303c] font-bold text-[13px] px-3.5 py-2 rounded-[10px]">
                  {uploadingField === "guarantorPhoto"
                    ? "Compressing…"
                    : draft.guarantorPhoto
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
                        "guarantorPhoto"
                      )
                    }
                  />
                </label>
                {draft.guarantorPhoto && (
                  <p className="text-[12px] text-[#1f9d55] font-medium">✓ Photo ready</p>
                )}
                {errors.guarantorPhoto && (
                  <p className={errClass}>{errors.guarantorPhoto}</p>
                )}
              </div>

              <div className="bg-[#f7f6f3] border border-[#e2e4e8] rounded-[16px] p-4 space-y-3">
                <label className="block font-bold text-[13.5px] text-[#2a303c]">
                  Guarantor ID *
                </label>
                <p className="text-[12px] text-[#636b78]">
                  NIN slip, driver&apos;s licence, voter&apos;s card or passport · JPG,
                  PNG or PDF (max 5 MB)
                </p>
                <label className="inline-block cursor-pointer bg-white border border-[#e2e4e8] hover:border-[#1f9d55] text-[#2a303c] font-bold text-[13px] px-3.5 py-2 rounded-[10px]">
                  {draft.guarantorId ? "Replace ID" : "Upload ID"}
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
                {draft.guarantorId && (
                  <p className="text-[12px] text-[#1f9d55] font-medium truncate">
                    ✓ {draft.guarantorId.name}
                  </p>
                )}
                {errors.guarantorId && (
                  <p className={errClass}>{errors.guarantorId}</p>
                )}
              </div>
            </div>

            <div className="bg-[#e3ecfd] rounded-[14px] p-4 text-[13.5px] text-[#2a303c]">
              <strong className="text-[#1e69c6]">Signed guarantor form:</strong> Required
              at interview stage. If shortlisted, STEM Park will provide our guarantor
              form for your guarantor to sign.
            </div>
          </div>
        )}

        {/* ================= STEP 5: REVIEW & CONSENT ================= */}
        {draft.step === 5 && (
          <div className="space-y-6">
            <div>
              <span className="font-mono font-bold text-[11px] text-[#1f9d55] uppercase">
                STEP 5 OF 5
              </span>
              <h2 className="font-heading font-extrabold text-[24px] sm:text-[28px] text-[#2a303c]">
                Review &amp; submit
              </h2>
              <p className="font-body text-[14px] text-[#636b78] mt-1">
                Check your details below, tick the declaration and consent boxes, and type
                your full name to submit.
              </p>
            </div>

            {/* Summary Sections */}
            <div className="space-y-3">
              <div className="bg-[#f7f6f3] rounded-[16px] p-4 space-y-1.5 text-[14px]">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-[11px] text-[#636b78] uppercase">
                    PERSONAL DETAILS
                  </span>
                  <button
                    type="button"
                    onClick={() => updateField("step", 1)}
                    className="text-[12.5px] font-bold text-[#1f9d55] hover:underline"
                  >
                    Edit
                  </button>
                </div>
                <p className="font-bold text-[#2a303c]">
                  {[draft.firstName, draft.middleName, draft.surname]
                    .filter(Boolean)
                    .join(" ")}
                </p>
                <p className="text-[#636b78]">
                  {draft.phone} · {draft.email}
                </p>
                <p className="text-[#636b78]">
                  {draft.residentialAddress}, {draft.residentialArea},{" "}
                  {draft.residentialCity}, {draft.residentialState}
                </p>
                <p className="text-[#636b78]">
                  Origin: {draft.stateOfOrigin} ({draft.lga}) · Education:{" "}
                  {draft.highestEducation}
                </p>
              </div>

              <div className="bg-[#f7f6f3] rounded-[16px] p-4 space-y-1.5 text-[14px]">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-[11px] text-[#636b78] uppercase">
                    ROLE &amp; AVAILABILITY
                  </span>
                  <button
                    type="button"
                    onClick={() => updateField("step", 2)}
                    className="text-[12.5px] font-bold text-[#1f9d55] hover:underline"
                  >
                    Edit
                  </button>
                </div>
                <p className="font-bold text-[#2a303c]">
                  {role.title} · {draft.yearsExperience} yr(s) experience
                </p>
                <p className="text-[#636b78]">
                  Shifts: {draft.availableShifts.join(", ")} · Start:{" "}
                  {draft.earliestStartDate}
                </p>
              </div>

              <div className="bg-[#f7f6f3] rounded-[16px] p-4 space-y-1.5 text-[14px]">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-[11px] text-[#636b78] uppercase">
                    IDENTITY &amp; GUARANTOR
                  </span>
                  <button
                    type="button"
                    onClick={() => updateField("step", 3)}
                    className="text-[12.5px] font-bold text-[#1f9d55] hover:underline"
                  >
                    Edit
                  </button>
                </div>
                <p className="text-[#636b78] font-mono text-[13px]">
                  NIN: {draft.nin.slice(0, 2)}*******{draft.nin.slice(-2)} · BVN:{" "}
                  {draft.bvn.slice(0, 2)}*******{draft.bvn.slice(-2)}
                </p>
                <p className="text-[#636b78]">
                  Passport photo: {draft.passportPhoto ? "Uploaded ✓" : "Missing"} ·
                  Guarantor: <strong>{draft.guarantorFullName}</strong> (
                  {draft.guarantorRelationship}, {draft.guarantorPhone})
                </p>
              </div>
            </div>

            {/* Consent Checkboxes */}
            <div className="space-y-3.5 pt-2 border-t border-[#e2e4e8]">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.declarationAgreed}
                  onChange={(e) => updateField("declarationAgreed", e.target.checked)}
                  className="mt-1 h-4 w-4 accent-[#1f9d55] rounded"
                />
                <span className="text-[14px] text-[#2a303c] leading-[1.45]">
                  I declare that all information provided in this application is true and
                  complete. I understand false information may disqualify my application.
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
                  className="mt-1 h-4 w-4 accent-[#1f9d55] rounded"
                />
                <span className="text-[14px] text-[#2a303c] leading-[1.45]">
                  I consent to STEM Park verifying my NIN, BVN and guarantor details and
                  storing them securely for recruitment under the{" "}
                  <Link
                    href="/careers/privacy"
                    target="_blank"
                    className="text-[#1f9d55] font-bold underline"
                  >
                    Recruitment Privacy Notice
                  </Link>{" "}
                  (Nigeria Data Protection Act 2023).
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
                  className="mt-1 h-4 w-4 accent-[#1f9d55] rounded"
                />
                <span className="text-[14px] text-[#2a303c] leading-[1.45]">
                  I confirm that my guarantor has agreed to share their personal details,
                  photo and ID with STEM Park for verification.
                </span>
              </label>
              {errors.guarantorConsentConfirmed && (
                <p className={errClass}>{errors.guarantorConsentConfirmed}</p>
              )}
            </div>

            {/* Typed Signature */}
            <div>
              <label className={labelClass}>
                Type your full name as signature *
              </label>
              <input
                type="text"
                value={draft.signatureFullName}
                onChange={(e) => updateField("signatureFullName", e.target.value)}
                placeholder={[draft.firstName, draft.surname].filter(Boolean).join(" ") || "Your full name"}
                className={inputClass}
              />
              {errors.signatureFullName && (
                <p className={errClass}>{errors.signatureFullName}</p>
              )}
            </div>
          </div>
        )}

        {/* Navigation Footer Buttons (Steps 1–5) */}
        {draft.step >= 1 && draft.step <= 5 && (
          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 border-t border-[#e2e4e8]">
            <button
              type="button"
              onClick={handleBack}
              className="bg-white hover:bg-[#f7f6f3] border border-[#e2e4e8] text-[#2a303c] font-bold text-[15px] px-6 py-3.5 rounded-[14px] transition"
            >
              ← Previous step
            </button>

            {draft.step < 5 ? (
              <button
                type="button"
                onClick={handleNext}
                className="bg-[#1f9d55] hover:bg-[#188346] active:scale-[0.99] text-white font-bold text-[15px] px-8 py-3.5 rounded-[14px] transition shadow-sm"
              >
                Save &amp; continue →
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinalSubmit}
                className="bg-[#1f9d55] hover:bg-[#188346] active:scale-[0.99] text-white font-bold text-[16px] px-8 py-4 rounded-[14px] transition shadow-sm"
              >
                Submit application
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
