import { RoleQuestion } from "@/lib/careers/roles"

export type StaffRole = "admin" | "hr" | "department_head"

export interface StaffProfile {
  id: string
  email: string
  full_name: string
  role: StaffRole
  department: string | null
  is_active: boolean
  created_at?: string
}

export const APPLICATION_STATUSES = [
  "New",
  "Under review",
  "Shortlisted",
  "Interview scheduled",
  "Guarantor checked",
  "Hired",
  "Rejected",
  "Withdrawn",
] as const

export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number]

export const KYC_STATUSES = [
  "Not checked",
  "Matched",
  "Partial match",
  "Not matched",
] as const

export type KycStatus = (typeof KYC_STATUSES)[number]

export interface ApplicationListRow {
  id: string
  application_number: string
  role_slug: string
  role_title: string
  department: string
  status: ApplicationStatus
  rating: number | null
  duplicate_flag: boolean
  duplicate_notes: string | null
  first_name: string
  middle_name: string | null
  surname: string
  phone: string
  email: string
  residential_area: string
  residential_city: string
  residential_state: string
  years_experience: number
  passport_photo_path: string
  kyc_status: KycStatus
  guarantor_checked: boolean
  interview_date: string | null
  created_at: string
}

export interface RecruitmentNote {
  id: string
  application_id: string
  author_id: string | null
  author_name: string
  note: string
  created_at: string
}

export interface RecruitmentNotification {
  id: string
  application_id: string | null
  event: string
  recipient_email: string | null
  recipient_phone: string | null
  channel: string
  subject: string
  body: string
  status: string
  created_at: string
}

export interface ApplicationDetail extends ApplicationListRow {
  date_of_birth: string
  gender: string
  alt_phone: string | null
  residential_address: string
  state_of_origin: string
  lga: string
  marital_status: string | null
  highest_education: string
  next_of_kin_name: string
  next_of_kin_relationship: string
  next_of_kin_phone: string
  previous_employers: Array<{ employer: string; position: string }>
  available_shifts: string[]
  earliest_start_date: string
  expected_salary: number | null
  role_answers: Record<string, string>
  nin: string
  bvn: string
  nin_masked: string
  bvn_masked: string
  nin_slip_path: string | null
  cv_path: string | null
  guarantor_full_name: string
  guarantor_relationship: string
  guarantor_phone: string
  guarantor_email: string | null
  guarantor_address: string
  guarantor_occupation: string
  guarantor_office_address: string | null
  guarantor_years_known: number
  guarantor_nin: string
  guarantor_nin_masked: string
  guarantor_photo_path: string
  guarantor_id_path: string
  signed_guarantor_form_path: string | null
  guarantor_checked_by: string | null
  guarantor_checked_at: string | null
  guarantor_check_notes: string | null
  interview_time: string | null
  interview_location: string | null
  interview_notes: string | null
  signature_full_name: string
  can_view_unmasked_id: boolean
  notes: RecruitmentNote[]
  notifications: RecruitmentNotification[]
}

export interface AdminRoleRow {
  id: string
  slug: string
  title: string
  department: string
  monthly_salary: number | null
  summary: string
  responsibilities: string[]
  requirements: string[]
  role_questions: RoleQuestion[]
  employment_type: "Full-time" | "Part-time" | "Contract"
  shift_pattern: string
  location: string
  openings: number
  closing_date: string
  status: "Open" | "Closed"
  required_guarantors: number
  accent_color: string
  created_at?: string
}

export interface NotificationTemplate {
  event: string
  subject: string
  body: string
  updated_at?: string
}

export interface AuditLogRow {
  id: string
  actor_id: string | null
  actor_email: string
  actor_role: string
  action: string
  application_id: string | null
  details: Record<string, unknown>
  created_at: string
}

export function statusBadgeStyle(status: string): string {
  switch (status) {
    case "New":
      return "bg-[#e8f0fe] text-[#1e69c6]"
    case "Under review":
      return "bg-[#f3f4f6] text-[#4b5563]"
    case "Shortlisted":
      return "bg-[#fef3c7] text-[#b45309]"
    case "Interview scheduled":
      return "bg-[#ede9fe] text-[#6d28d9]"
    case "Guarantor checked":
      return "bg-[#dcfce7] text-[#15803d]"
    case "Hired":
      return "bg-[#1f9d55] text-white"
    case "Rejected":
      return "bg-[#fee2e2] text-[#dc2626]"
    case "Withdrawn":
      return "bg-[#f3f4f6] text-[#6b7280]"
    default:
      return "bg-[#f3f4f6] text-[#374151]"
  }
}

/**
 * Builds a CSV export strictly EXCLUDING NIN, BVN, and guarantor NIN per NDPA 2023 & developer brief.
 */
export function buildSafeApplicationsCsv(rows: ApplicationListRow[]): string {
  const headers = [
    "Application Number",
    "Full Name",
    "Role",
    "Department",
    "Status",
    "Rating",
    "Phone",
    "Email",
    "Area",
    "City",
    "State",
    "Years Experience",
    "Guarantor Checked",
    "KYC Status",
    "Interview Date",
    "Duplicate Flag",
    "Submitted At",
  ]

  const escapeCell = (val: unknown): string => {
    const str = String(val ?? "")
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`
    }
    return str
  }

  const lines = [headers.map(escapeCell).join(",")]
  for (const r of rows) {
    const fullName = [r.first_name, r.middle_name, r.surname]
      .filter(Boolean)
      .join(" ")
    lines.push(
      [
        r.application_number,
        fullName,
        r.role_title,
        r.department,
        r.status,
        r.rating ?? "",
        r.phone,
        r.email,
        r.residential_area,
        r.residential_city,
        r.residential_state,
        r.years_experience,
        r.guarantor_checked ? "Yes" : "No",
        r.kyc_status,
        r.interview_date ?? "",
        r.duplicate_flag ? "Flagged" : "No",
        new Date(r.created_at).toISOString(),
      ]
        .map(escapeCell)
        .join(",")
    )
  }
  return lines.join("\r\n")
}
