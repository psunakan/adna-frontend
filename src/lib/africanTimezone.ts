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

export function membershipChoiceLabel(type: string, complimentary: boolean): string {
  if (type === 'premium') {
    return complimentary ? 'Premium Membership (Free)' : 'Premium Membership ($150)'
  }
  if (type === 'diaspora') {
    return complimentary ? 'Professional Membership (Free)' : 'Diaspora Membership ($75)'
  }
  return type
}

export function membershipTypeOptions(complimentary: boolean) {
  return [
    { value: 'premium' as const, label: membershipChoiceLabel('premium', complimentary) },
    { value: 'diaspora' as const, label: membershipChoiceLabel('diaspora', complimentary) },
  ]
}
