const STORAGE_KEY = 'adna_complimentary_membership'

export type ComplimentaryRegistration = {
  firstName: string
  membershipLabel: string
  email: string
}

export function saveComplimentaryRegistration(data: ComplimentaryRegistration) {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export function readComplimentaryRegistration(): ComplimentaryRegistration | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as ComplimentaryRegistration
    if (!parsed?.email || !parsed.membershipLabel) return null
    return parsed
  } catch {
    return null
  }
}

export function clearComplimentaryRegistration() {
  sessionStorage.removeItem(STORAGE_KEY)
}
