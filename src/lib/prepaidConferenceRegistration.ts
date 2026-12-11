import { supabase } from './supabase'

export type PrepaidConferenceInvite = {
  email: string
  firstName: string
  lastName: string
  amount: number
  currency: string
  registrationType: string
  conferenceTitle: string
  completed: boolean
}

export type PrepaidRegistrationInput = {
  token: string
  firstName: string
  middleInitial: string
  lastName: string
  phone: string
  professionalRole: string
  highestDegree: string
  institution: string
  department: string
  isStudent: boolean
  country: string
  stateRegion: string
  city: string
  dietaryRequirements: string
  accessibilityNeeds: string
  additionalNotes: string
}

const REGISTRATION_LABELS: Record<string, string> = {
  diaspora_nurses_allied_health: 'Diaspora nurses, midwives and allied health',
  diaspora_student: 'Diaspora student',
  low_moderate_income_physician: 'Low- and middle-income country physician',
  african_nurses_midwives: 'Nurses and midwives in Africa',
  african_students: 'Students in Africa',
  african_physicians_allied: 'Physicians and allied health in Africa',
  reception: 'Reception',
  reception_dinner: 'Reception dinner',
}

type InvitePayload = {
  success?: boolean
  error?: string
  email?: string
  first_name?: string | null
  last_name?: string | null
  amount?: number | string
  currency?: string
  registration_type?: string
  conference_title?: string
  completed?: boolean
}

function asInvite(payload: InvitePayload): PrepaidConferenceInvite {
  return {
    email: payload.email ?? '',
    firstName: payload.first_name ?? '',
    lastName: payload.last_name ?? '',
    amount: Number(payload.amount ?? 0),
    currency: payload.currency ?? 'USD',
    registrationType: payload.registration_type ?? '',
    conferenceTitle: payload.conference_title ?? 'A-DNA conference',
    completed: Boolean(payload.completed),
  }
}

export function registrationTypeLabel(type: string): string {
  return REGISTRATION_LABELS[type] ?? type
}

export function formatPrepaidAmount(amount: number, currency: string): string {
  const code = currency.toUpperCase() === 'USD' ? 'USD' : currency.toUpperCase()
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: code }).format(amount)
  } catch {
    return `${amount} ${code}`
  }
}

export async function loadPrepaidConferenceInvite(
  token: string,
): Promise<{ invite: PrepaidConferenceInvite } | { error: string }> {
  const { data, error } = await supabase.rpc('get_prepaid_conference_invite', {
    p_token: token,
  })
  if (error) return { error: error.message }
  const payload = data as InvitePayload | null
  if (!payload?.success) {
    return { error: payload?.error ?? 'This registration link is not valid.' }
  }
  return { invite: asInvite(payload) }
}

export async function completePrepaidConferenceRegistration(
  input: PrepaidRegistrationInput,
): Promise<{ ok: true } | { error: string }> {
  const { data, error } = await supabase.rpc('complete_prepaid_conference_registration', {
    p_token: input.token,
    p_first_name: input.firstName,
    p_middle_initial: input.middleInitial,
    p_last_name: input.lastName,
    p_phone: input.phone,
    p_professional_role: input.professionalRole,
    p_highest_degree: input.highestDegree,
    p_institution: input.institution,
    p_department: input.department,
    p_is_student: input.isStudent,
    p_country: input.country,
    p_state_region: input.stateRegion,
    p_city: input.city,
    p_dietary_requirements: input.dietaryRequirements,
    p_accessibility_needs: input.accessibilityNeeds,
    p_additional_notes: input.additionalNotes,
  })
  if (error) return { error: error.message }
  const payload = data as { success?: boolean; error?: string } | null
  if (!payload?.success) {
    return { error: payload?.error ?? 'We could not save this registration.' }
  }
  return { ok: true }
}
