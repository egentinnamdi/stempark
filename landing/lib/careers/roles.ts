export interface RoleQuestion {
  id: string
  label: string
  type: "yes_no" | "text" | "select"
  required: boolean
  options?: string[]
  placeholder?: string
}

export interface CareerRole {
  slug: string
  title: string
  department: string
  monthlySalary: number
  summary: string
  employmentType: "Full-time" | "Part-time" | "Contract"
  shiftPattern: string
  location: string
  openings: number
  closingDate: string
  status: "Open" | "Closed"
  requiredGuarantors: number
  accentColor: string
  responsibilities: string[]
  requirements: string[]
  roleQuestions: RoleQuestion[]
}

export const SHIFTS_NOTICE =
  "STEM Park is open 24 hours, so every role works on a shift rota with scheduled off days each week."

export const CAREER_ROLES: CareerRole[] = [
  {
    slug: "cleaner",
    title: "Cleaner",
    department: "Facilities",
    monthlySalary: 50000,
    summary:
      "Keeps the park, lobby, restaurant, restrooms and STEM Crib clean and presentable",
    employmentType: "Full-time",
    shiftPattern: "Shift rota · STEM Park runs 24 hours",
    location: "STEM Park, Life Camp, Abuja",
    openings: 4,
    closingDate: "31 January 2027",
    status: "Open",
    requiredGuarantors: 1,
    accentColor: "#1e69c6",
    responsibilities: [
      "Clean and sanitise the outdoor restaurant, lobby, restrooms, walkways and STEM Crib workspace throughout each shift.",
      "Clear tables promptly and ensure waste bins are emptied and lined cleanly.",
      "Restock restroom and handwashing supplies and report any broken fittings or maintenance issues immediately.",
      "Follow STEM Park hygiene and food-safety standards across all guest-facing areas.",
    ],
    requirements: [
      "At least 18 years old with valid NIN and BVN.",
      "Neat appearance, strong attention to detail, and pride in keeping spaces spotless.",
      "Comfortable working on a rotating 24-hour shift schedule with scheduled weekly off days.",
      "Prior cleaning or hospitality housekeeping experience is an advantage.",
    ],
    roleQuestions: [
      {
        id: "cleaner_hospitality_exp",
        label: "Have you worked as a cleaner in a hotel, restaurant, office or event venue before?",
        type: "yes_no",
        required: true,
      },
      {
        id: "cleaner_night_shift",
        label: "Are you comfortable working rotating shifts including night shifts?",
        type: "yes_no",
        required: true,
      },
    ],
  },
  {
    slug: "cook",
    title: "Cook",
    department: "Kitchen",
    monthlySalary: 70000,
    summary: "Prepares meals to STEM Park standards in the outdoor restaurant kitchen",
    employmentType: "Full-time",
    shiftPattern: "Shift rota · STEM Park runs 24 hours",
    location: "STEM Park, Life Camp, Abuja",
    openings: 3,
    closingDate: "31 January 2027",
    status: "Open",
    requiredGuarantors: 1,
    accentColor: "#eb3228",
    responsibilities: [
      "Prepare grills, party jollof, Nigerian soups, small chops and daily specials to consistent STEM Park recipes and portion standards.",
      "Manage live kitchen tickets accurately and get paid orders out quickly without compromising quality.",
      "Maintain strict food hygiene, clean prep stations, and safe ingredient storage.",
      "Track kitchen stock during shifts and alert the supervisor before key ingredients run low.",
    ],
    requirements: [
      "At least 18 years old with valid NIN and BVN.",
      "Proven hands-on cooking experience in Nigerian dishes, grills, or fast-paced restaurant kitchens.",
      "Able to stay calm and fast during busy evenings, weekends and match nights.",
      "Strong personal hygiene and commitment to kitchen safety.",
    ],
    roleQuestions: [
      {
        id: "cook_food_handler_cert",
        label: "Do you currently hold a valid Food Handler Certificate?",
        type: "yes_no",
        required: true,
      },
      {
        id: "cook_specialties",
        label: "Which kitchen stations are you strongest at?",
        type: "select",
        required: true,
        options: [
          "Nigerian mains (jollof, soups, swallows)",
          "Grills, suya & barbecue",
          "Small chops & fast snacks",
          "All-round kitchen cook",
        ],
      },
    ],
  },
  {
    slug: "waiter",
    title: "Waiter",
    department: "Restaurant and lounge",
    monthlySalary: 50000,
    summary:
      "Serves guests, takes orders on the STEM Park ordering app and handles payments",
    employmentType: "Full-time",
    shiftPattern: "Shift rota · STEM Park runs 24 hours",
    location: "STEM Park, Life Camp, Abuja",
    openings: 5,
    closingDate: "31 January 2027",
    status: "Open",
    requiredGuarantors: 1,
    accentColor: "#fa7d19",
    responsibilities: [
      "Welcome guests at tables, guide them on scanning table QR codes, and assist guests who prefer ordering through the STEM Park staff app.",
      "Deliver paid orders from the kitchen and bar to the right table promptly and accurately.",
      "Support cashless digital payments (card, bank transfer and USSD via Paystack) and confirm delivery with guests.",
      "Keep assigned table zones tidy, courteous and attentive throughout the shift.",
    ],
    requirements: [
      "At least 18 years old with valid NIN and BVN.",
      "Friendly, articulate communication and genuine hospitality attitude.",
      "Comfortable using a smartphone app to track orders and confirm deliveries.",
      "Trustworthy and comfortable working in a strictly cashless, transparent environment.",
    ],
    roleQuestions: [
      {
        id: "waiter_smartphone",
        label: "Are you comfortable using smartphone ordering apps and POS/transfer checks?",
        type: "yes_no",
        required: true,
      },
      {
        id: "waiter_prior_service",
        label: "Briefly describe your experience serving guests in a restaurant or lounge",
        type: "text",
        required: false,
        placeholder: "e.g. 2 years serving tables at an outdoor lounge in Wuse",
      },
    ],
  },
  {
    slug: "customer-relationship-manager",
    title: "Customer Relationship Manager (CRM)",
    department: "Front desk and guest services",
    monthlySalary: 50000,
    summary:
      "Welcomes guests in the lobby, handles enquiries and complaints, and builds repeat business",
    employmentType: "Full-time",
    shiftPattern: "Shift rota · STEM Park runs 24 hours",
    location: "STEM Park, Life Camp, Abuja",
    openings: 2,
    closingDate: "31 January 2027",
    status: "Open",
    requiredGuarantors: 1,
    accentColor: "#7c68c8",
    responsibilities: [
      "Greet every guest warmly at the front desk and lobby, introduce STEM Park's worlds, and direct visitors smoothly.",
      "Handle walk-in, phone and WhatsApp enquiries for the restaurant, football pitch, events and site visits.",
      "Resolve guest complaints calmly and swiftly, logging feedback for management follow-up.",
      "Maintain guest records, follow up with regular visitors and corporate groups, and help drive repeat visits.",
    ],
    requirements: [
      "At least 18 years old with valid NIN and BVN.",
      "Excellent spoken and written English; polished, warm and professional presence.",
      "Minimum OND/NCE, HND or BSc preferred, or strong proven front-desk/customer service track record.",
      "Proficient with smartphones, WhatsApp Business and basic web dashboards.",
    ],
    roleQuestions: [
      {
        id: "crm_tools",
        label: "Have you managed customer enquiries on WhatsApp, phone, or a CRM/front desk before?",
        type: "yes_no",
        required: true,
      },
      {
        id: "crm_complaint_example",
        label: "How would you handle an upset guest whose order took longer than expected?",
        type: "text",
        required: true,
        placeholder: "Share in 1–2 short sentences",
      },
    ],
  },
]

export function getRoleBySlug(slug: string): CareerRole | undefined {
  return CAREER_ROLES.find((r) => r.slug === slug)
}

export function formatNairaMonthly(amount: number): string {
  return `₦${amount.toLocaleString("en-NG")}`
}
