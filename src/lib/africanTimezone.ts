/** African IANA timezones, including island states that are not under Africa/. */

const AFRICAN_ISLAND_TIMEZONES = new Set([
  'Atlantic/Cape_Verde',
  'Atlantic/St_Helena',
  'Indian/Antananarivo',
  'Indian/Comoro',
  'Indian/Mahe',
  'Indian/Mauritius',
  'Indian/Mayotte',
  'Indian/Reunion',
])

const AFRICA_ZONE = /^Africa\/[A-Za-z0-9_+-]+$/

/** Complimentary Premium for African timezones. Professional stays free either way. */
export const AFRICA_PREMIUM_COMPLIMENTARY_ENABLED = false

export function currentTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone?.trim() ?? ''
  } catch {
    return ''
  }
}

export function isAfricanTimezone(timeZone: string | null | undefined): boolean {
  const zone = timeZone?.trim() ?? ''
  if (!zone) return false
  return AFRICA_ZONE.test(zone) || AFRICAN_ISLAND_TIMEZONES.has(zone)
}

export function isComplimentaryAfricanMembership(
  timeZone: string | null | undefined,
  membershipType: string,
): boolean {
  if (!isAfricanTimezone(timeZone)) return false
  if (membershipType === 'diaspora') return true
  return membershipType === 'premium' && AFRICA_PREMIUM_COMPLIMENTARY_ENABLED
}

export function membershipChoiceLabel(type: string, complimentary: boolean): string {
  if (type === 'premium') {
    return complimentary ? 'Premium Membership (Free)' : 'Premium Membership ($150)'
  }
  if (type === 'diaspora') {
    return complimentary ? 'Professional Membership (Free)' : 'Diaspora Membership ($75)'
  }
  return type
}

export function membershipTimezoneNote(
  timeZone: string | null | undefined,
  membershipType: string,
): string {
  if (!isAfricanTimezone(timeZone)) {
    return 'Membership outside African timezones is paid in US dollars at checkout.'
  }
  if (isComplimentaryAfricanMembership(timeZone, membershipType)) {
    return 'No payment is required. Your membership is activated when you submit.'
  }
  if (membershipType === 'premium') return 'Premium membership is $150/year.'
  return 'Free for African members only.'
}

export function membershipTypeOptions(timeZone: string | null | undefined) {
  return [
    {
      value: 'premium' as const,
      label: membershipChoiceLabel(
        'premium',
        isComplimentaryAfricanMembership(timeZone, 'premium'),
      ),
    },
    {
      value: 'diaspora' as const,
      label: membershipChoiceLabel(
        'diaspora',
        isComplimentaryAfricanMembership(timeZone, 'diaspora'),
      ),
    },
  ]
}
