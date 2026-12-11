type PhoneInput = string | null | undefined

/**
 * Formats a phone number to the standard display format (+55 (11) 98214-5920).
 * @param phone Raw phone string (e.g. '+5511982145920', '5511982145920', '11982145920').
 * @returns Formatted phone string, the original trimmed value if unrecognized, or '-' if empty.
 */
export function formatPhone(phone: PhoneInput): string {
  if (!phone || !phone.trim()) return '-'

  try {
    const digits = phone.replace(/\D/g, '')

    // Mobile with country code: +55 (11) 98214-5920
    if (digits.length === 13) {
      const countryCode = digits.slice(0, 2)
      const areaCode = digits.slice(2, 4)
      const prefix = digits.slice(4, 9)
      const lineNumber = digits.slice(9)

      return `+${countryCode} (${areaCode}) ${prefix}-${lineNumber}`
    }

    // Landline with country code: +55 (11) 4521-5920
    if (digits.length === 12) {
      const countryCode = digits.slice(0, 2)
      const areaCode = digits.slice(2, 4)
      const prefix = digits.slice(4, 8)
      const lineNumber = digits.slice(8)

      return `+${countryCode} (${areaCode}) ${prefix}-${lineNumber}`
    }

    // Mobile without country code: (11) 98214-5920
    if (digits.length === 11) {
      const areaCode = digits.slice(0, 2)
      const prefix = digits.slice(2, 7)
      const lineNumber = digits.slice(7)

      return `(${areaCode}) ${prefix}-${lineNumber}`
    }

    // Landline without country code: (11) 4521-5920
    if (digits.length === 10) {
      const areaCode = digits.slice(0, 2)
      const prefix = digits.slice(2, 6)
      const lineNumber = digits.slice(6)

      return `(${areaCode}) ${prefix}-${lineNumber}`
    }

    return phone.trim()
  } catch (error) {
    console.error('Error formatting phone:', error)
    return phone.trim() || '-'
  }
}
