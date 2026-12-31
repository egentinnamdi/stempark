export interface PreviousEmployer {
  employer: string
  position: string
}

export interface UploadedFileMeta {
  name: string
  size: number
  type: string
  storagePath?: string
  previewDataUrl?: string
}

export interface ApplicationDraft {
  roleSlug: string
  step: number // 0 = Start/Verify, 1..5 = Steps, 6 = Confirmed
  verified: boolean
  sessionToken?: string
  updatedAt: number
  expiresAt: number
  applicationNumber?: string

  // Start + Step 1 — Personal details
  phone: string
  email: string
  firstName: string
  middleName: string
  surname: string
  dateOfBirth: string
  gender: string
  altPhone: string
  residentialAddress: string
  residentialArea: string
  residentialCity: string
  residentialState: string
  stateOfOrigin: string
  lga: string
  maritalStatus: string
  highestEducation: string
  nextOfKinName: string
  nextOfKinRelationship: string
  nextOfKinPhone: string

  // Step 2 — Role questions
  yearsExperience: string
  previousEmployers: PreviousEmployer[]
  availableShifts: string[]
  earliestStartDate: string
  expectedSalary: string
  roleAnswers: Record<string, string>

  // Step 3 — Identity
  nin: string
  bvn: string
  passportPhoto?: UploadedFileMeta
  ninSlip?: UploadedFileMeta
  cvFile?: UploadedFileMeta

  // Step 4 — Guarantor
  guarantorFullName: string
  guarantorRelationship: string
  guarantorPhone: string
  guarantorEmail: string
  guarantorAddress: string
  guarantorOccupation: string
  guarantorOfficeAddress: string
  guarantorYearsKnown: string
  guarantorNin: string
  guarantorPhoto?: UploadedFileMeta
  guarantorId?: UploadedFileMeta

  // Step 5 — Declaration & consent
  declarationAgreed: boolean
  consentVerification: boolean
  guarantorConsentConfirmed: boolean
  signatureFullName: string
}

const DRAFT_TTL_MS = 14 * 24 * 60 * 60 * 1000 // 14 days
const SUBMITTED_KEY = "stempark_careers_submitted_v1"

export function createEmptyDraft(roleSlug: string): ApplicationDraft {
  const now = Date.now()
  return {
    roleSlug,
    step: 0,
    verified: false,
    updatedAt: now,
    expiresAt: now + DRAFT_TTL_MS,
    phone: "",
    email: "",
    firstName: "",
    middleName: "",
    surname: "",
    dateOfBirth: "",
    gender: "",
    altPhone: "",
    residentialAddress: "",
    residentialArea: "",
    residentialCity: "Abuja",
    residentialState: "FCT (Abuja)",
    stateOfOrigin: "",
    lga: "",
    maritalStatus: "",
    highestEducation: "",
    nextOfKinName: "",
    nextOfKinRelationship: "",
    nextOfKinPhone: "",
    yearsExperience: "",
    previousEmployers: [{ employer: "", position: "" }],
    availableShifts: [],
    earliestStartDate: "",
    expectedSalary: "",
    roleAnswers: {},
    nin: "",
    bvn: "",
    guarantorFullName: "",
    guarantorRelationship: "",
    guarantorPhone: "",
    guarantorEmail: "",
    guarantorAddress: "",
    guarantorOccupation: "",
    guarantorOfficeAddress: "",
    guarantorYearsKnown: "",
    guarantorNin: "",
    declarationAgreed: false,
    consentVerification: false,
    guarantorConsentConfirmed: false,
    signatureFullName: "",
  }
}

function draftStorageKey(roleSlug: string): string {
  return `stempark_careers_draft_${roleSlug}`
}

export function loadDraft(roleSlug: string): ApplicationDraft | null {
  if (typeof window === "undefined") return null
  try {
    const raw = window.localStorage.getItem(draftStorageKey(roleSlug))
    if (!raw) return null
    const parsed = JSON.parse(raw) as ApplicationDraft
    if (!parsed.expiresAt || Date.now() > parsed.expiresAt) {
      window.localStorage.removeItem(draftStorageKey(roleSlug))
      return null
    }
    return parsed
  } catch {
    return null
  }
}

export function saveDraft(draft: ApplicationDraft): void {
  if (typeof window === "undefined") return
  try {
    const now = Date.now()
    const payload: ApplicationDraft = {
      ...draft,
      updatedAt: now,
      expiresAt: now + DRAFT_TTL_MS,
    }
    window.localStorage.setItem(draftStorageKey(draft.roleSlug), JSON.stringify(payload))
  } catch {
    // Storage quota exceeded — omit large preview strings and retry
    try {
      const stripped: ApplicationDraft = {
        ...draft,
        passportPhoto: draft.passportPhoto
          ? { ...draft.passportPhoto, previewDataUrl: undefined }
          : undefined,
        guarantorPhoto: draft.guarantorPhoto
          ? { ...draft.guarantorPhoto, previewDataUrl: undefined }
          : undefined,
      }
      window.localStorage.setItem(draftStorageKey(draft.roleSlug), JSON.stringify(stripped))
    } catch {
      // ignore
    }
  }
}

export function clearDraft(roleSlug: string): void {
  if (typeof window === "undefined") return
  try {
    window.localStorage.removeItem(draftStorageKey(roleSlug))
  } catch {
    // ignore
  }
}

interface SubmittedRecord {
  roleSlug: string
  normalizedPhone: string
  applicationNumber: string
  submittedAt: number
}

export function findExistingSubmission(
  roleSlug: string,
  normalizedPhone: string
): SubmittedRecord | null {
  if (typeof window === "undefined") return null
  try {
    const raw = window.localStorage.getItem(SUBMITTED_KEY)
    if (!raw) return null
    const list = JSON.parse(raw) as SubmittedRecord[]
    return (
      list.find(
        (item) =>
          item.roleSlug === roleSlug && item.normalizedPhone === normalizedPhone
      ) ?? null
    )
  } catch {
    return null
  }
}

export function recordSubmission(
  roleSlug: string,
  normalizedPhone: string
): string {
  const randomSeq = String(Math.floor(1000 + Math.random() * 9000))
  const applicationNumber = `STP-REC-${randomSeq}`
  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(SUBMITTED_KEY)
      const list: SubmittedRecord[] = raw ? (JSON.parse(raw) as SubmittedRecord[]) : []
      list.push({
        roleSlug,
        normalizedPhone,
        applicationNumber,
        submittedAt: Date.now(),
      })
      window.localStorage.setItem(SUBMITTED_KEY, JSON.stringify(list))
    } catch {
      // ignore
    }
  }
  return applicationNumber
}
