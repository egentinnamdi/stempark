/**
 * Validation utilities matching the STEM Park recruitment developer brief:
 * - NIN & BVN: exactly 11 digits; NIN and BVN must not be the same number
 * - Nigerian phone numbers: 080, 081, 070, 090, 091 or +234; guarantor phone != applicant phone
 * - Age: applicant must be 18 or older on the day of application
 * - Files: max 5 MB; passport photo JPG/PNG (cropped/compressed to 600x600 px);
 *          documents JPG/PNG/PDF; CV PDF/DOC/DOCX
 */

export const MAX_FILE_BYTES = 5 * 1024 * 1024 // 5 MB

export function normalizeNigerianPhone(raw: string): string {
  const cleaned = raw.replace(/[\s\-()]/g, "")
  if (cleaned.startsWith("+234")) {
    return "0" + cleaned.slice(4)
  }
  if (cleaned.startsWith("234") && cleaned.length === 13) {
    return "0" + cleaned.slice(3)
  }
  return cleaned
}

export function validateNigerianPhone(raw: string): string | null {
  const trimmed = raw.trim()
  if (!trimmed) return "Phone number is required."
  const cleaned = trimmed.replace(/[\s\-()]/g, "")
  const validLocal = /^(080|081|070|090|091)\d{8}$/.test(cleaned)
  const validIntl = /^\+234(80|81|70|90|91)\d{8}$/.test(cleaned)
  if (!validLocal && !validIntl) {
    return "Enter a valid Nigerian number starting with 080, 081, 070, 090, 091 or +234."
  }
  return null
}

export function validateEmail(raw: string, required = true): string | null {
  const trimmed = raw.trim()
  if (!trimmed) return required ? "Email address is required." : null
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return "Enter a valid email address."
  }
  return null
}

export function validateElevenDigits(raw: string, label: string): string | null {
  const digits = raw.replace(/\s+/g, "")
  if (!digits) return `${label} is required.`
  if (!/^\d{11}$/.test(digits)) {
    return `${label} must be exactly 11 digits.`
  }
  return null
}

export function validateAdultDob(dobIso: string): string | null {
  if (!dobIso) return "Date of birth is required."
  const dob = new Date(dobIso)
  if (Number.isNaN(dob.getTime())) return "Enter a valid date of birth."
  const today = new Date()
  let age = today.getFullYear() - dob.getFullYear()
  const monthDiff = today.getMonth() - dob.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--
  }
  if (age < 18) {
    return "You must be at least 18 years old on the day of application."
  }
  if (age > 90) {
    return "Please check your date of birth."
  }
  return null
}

export function validateFileUpload(
  file: File,
  kind: "passport" | "document" | "cv"
): string | null {
  if (file.size > MAX_FILE_BYTES) {
    return "File is larger than 5 MB. Please choose a smaller file."
  }
  const name = file.name.toLowerCase()
  if (kind === "passport") {
    const ok =
      file.type === "image/jpeg" ||
      file.type === "image/png" ||
      name.endsWith(".jpg") ||
      name.endsWith(".jpeg") ||
      name.endsWith(".png")
    if (!ok) return "Passport photo must be a JPG or PNG image."
  } else if (kind === "document") {
    const ok =
      file.type === "image/jpeg" ||
      file.type === "image/png" ||
      file.type === "application/pdf" ||
      name.endsWith(".jpg") ||
      name.endsWith(".jpeg") ||
      name.endsWith(".png") ||
      name.endsWith(".pdf")
    if (!ok) return "Document must be JPG, PNG or PDF."
  } else if (kind === "cv") {
    const ok =
      file.type === "application/pdf" ||
      file.type === "application/msword" ||
      file.type ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      name.endsWith(".pdf") ||
      name.endsWith(".doc") ||
      name.endsWith(".docx")
    if (!ok) return "CV must be a PDF, DOC or DOCX file."
  }
  return null
}

/**
 * Center-crops an image to a square 600x600 JPEG data URL to keep uploads fast on low-end Android phones.
 */
export async function cropAndCompressPassport(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error("Could not read image file."))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error("Could not decode image file."))
      img.onload = () => {
        const size = 600
        const canvas = document.createElement("canvas")
        canvas.width = size
        canvas.height = size
        const ctx = canvas.getContext("2d")
        if (!ctx) {
          reject(new Error("Canvas not supported."))
          return
        }
        const side = Math.min(img.width, img.height)
        const sx = Math.floor((img.width - side) / 2)
        const sy = Math.floor((img.height - side) / 2)
        ctx.fillStyle = "#ffffff"
        ctx.fillRect(0, 0, size, size)
        ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size)
        resolve(canvas.toDataURL("image/jpeg", 0.82))
      }
      img.src = String(reader.result)
    }
    reader.readAsDataURL(file)
  })
}
