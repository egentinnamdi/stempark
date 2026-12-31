import { createSupabaseServerClient } from "@/lib/supabase/server"
import { CAREER_ROLES, CareerRole, RoleQuestion } from "@/lib/careers/roles"

export interface DbRecruitmentRoleRow {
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
}

export function mapDbRoleToCareerRole(row: DbRecruitmentRoleRow): CareerRole & { id?: string } {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    department: row.department,
    monthlySalary: row.monthly_salary ?? 0,
    summary: row.summary,
    employmentType: row.employment_type || "Full-time",
    shiftPattern: row.shift_pattern || "Shift rota · STEM Park runs 24 hours",
    location: row.location || "STEM Park, Life Camp, Abuja",
    openings: row.openings ?? 1,
    closingDate: row.closing_date || "Open until filled",
    status: row.status === "Closed" ? "Closed" : "Open",
    requiredGuarantors: row.required_guarantors ?? 1,
    accentColor: row.accent_color || "#1f9d55",
    responsibilities: Array.isArray(row.responsibilities) ? row.responsibilities : [],
    requirements: Array.isArray(row.requirements) ? row.requirements : [],
    roleQuestions: Array.isArray(row.role_questions) ? row.role_questions : [],
  }
}

export async function fetchOpenRolesFromSupabase(): Promise<CareerRole[]> {
  try {
    const supabase = createSupabaseServerClient()
    const { data, error } = await supabase
      .from("recruitment_roles")
      .select("*")
      .eq("status", "Open")
      .order("created_at", { ascending: true })

    if (error || !data) {
      return CAREER_ROLES.filter((r) => r.status === "Open")
    }
    return (data as DbRecruitmentRoleRow[]).map(mapDbRoleToCareerRole)
  } catch {
    return CAREER_ROLES.filter((r) => r.status === "Open")
  }
}

export async function fetchRoleBySlugFromSupabase(
  slug: string
): Promise<CareerRole | null> {
  try {
    const supabase = createSupabaseServerClient()
    const { data, error } = await supabase
      .from("recruitment_roles")
      .select("*")
      .eq("slug", slug)
      .eq("status", "Open")
      .maybeSingle()

    if (error) {
      return CAREER_ROLES.find((r) => r.slug === slug && r.status === "Open") ?? null
    }
    if (!data) return null
    return mapDbRoleToCareerRole(data as DbRecruitmentRoleRow)
  } catch {
    return CAREER_ROLES.find((r) => r.slug === slug && r.status === "Open") ?? null
  }
}
