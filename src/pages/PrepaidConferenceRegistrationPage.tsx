import { useEffect, useState, type FormEvent } from 'react'
import { useParams } from '@tanstack/react-router'
import { COUNTRIES } from '../data/countries'
import {
  completePrepaidConferenceRegistration,
  formatPrepaidAmount,
  loadPrepaidConferenceInvite,
  registrationTypeLabel,
  type PrepaidConferenceInvite,
} from '../lib/prepaidConferenceRegistration'

type FormState = {
  firstName: string
  middleInitial: string
  lastName: string
  phone: string
  professionalRole: string
  professionalRoleOther: string
  highestDegree: string
  institution: string
  department: string
  isStudent: boolean
  country: string
  stateRegion: string
  city: string
  dietaryRequirements: string
  dietaryOther: string
  accessibilityNeeds: string
  accessibilityOther: string
  additionalNotes: string
}

const PROFESSIONAL_ROLES = [
  ['registered_nurse', 'Registered Nurse (RN)'],
  ['nurse_practitioner', 'Nurse Practitioner (NP)'],
  ['certified_nurse_midwife', 'Certified Nurse-Midwife'],
  ['physician', 'Physician (MD/DO)'],
  ['pharmacist', 'Pharmacist'],
  ['physician_associate', 'Physician Associate (PA)'],
  ['researcher_scientist', 'Researcher / Scientist'],
  ['student_trainee', 'Student / Trainee'],
  ['policy_advocacy', 'Policy / Advocacy'],
  ['community_health_worker', 'Community Health Worker'],
  ['healthcare_administrator', 'Healthcare Administrator'],
  ['other', 'Other (specify)'],
] as const

const DIETARY_REQUIREMENTS = [
  ['none', 'None / No Restrictions'],
  ['vegetarian', 'Vegetarian'],
  ['vegan', 'Vegan'],
  ['halal', 'Halal'],
  ['kosher', 'Kosher'],
  ['gluten_free', 'Gluten-Free'],
  ['nut_allergy', 'Nut Allergy'],
  ['other', 'Other (specify)'],
] as const

const ACCESSIBILITY_NEEDS = [
  ['none', 'None'],
  ['wheelchair', 'Wheelchair Access'],
  ['sign_language', 'Sign Language Interpreter'],
  ['closed_captioning', 'Closed Captioning'],
  ['large_print', 'Large Print Materials'],
  ['other', 'Other (specify)'],
] as const

function choiceLabel(options: readonly (readonly [string, string])[], value: string) {
  return options.find(([key]) => key === value)?.[1] ?? value
}

function storedChoice(
  options: readonly (readonly [string, string])[],
  value: string,
  other: string,
) {
  if (value === 'other') return `Other: ${other.trim()}`
  return choiceLabel(options, value)
}

const inputStyle = {
  border: '1px solid #cbd5e1',
  borderRadius: 8,
  padding: '0.7rem 0.8rem',
  fontSize: '1rem',
  color: '#0f172a',
}

const emptyForm: FormState = {
  firstName: '',
  middleInitial: '',
  lastName: '',
  phone: '',
  professionalRole: '',
  professionalRoleOther: '',
  highestDegree: '',
  institution: '',
  department: '',
  isStudent: false,
  country: '',
  stateRegion: '',
  city: '',
  dietaryRequirements: 'none',
  dietaryOther: '',
  accessibilityNeeds: 'none',
  accessibilityOther: '',
  additionalNotes: '',
}

export function PrepaidConferenceRegistrationPage() {
  const { token } = useParams({ from: '/ghana-2027/register/$token' })
  const [invite, setInvite] = useState<PrepaidConferenceInvite | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    void loadPrepaidConferenceInvite(token).then((result) => {
      if (cancelled) return
      if ('error' in result) {
        setLoadError(result.error)
        setInvite(null)
      } else {
        setInvite(result.invite)
        setForm((current) => ({
          ...current,
          firstName: result.invite.firstName,
          lastName: result.invite.lastName,
        }))
        if (result.invite.completed) setDone(true)
      }
      setLoading(false)
    })
    return () => {
      cancelled = true
    }
  }, [token])

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (!invite) return
    setSubmitting(true)
    setSubmitError(null)
    const result = await completePrepaidConferenceRegistration({
      token,
      ...form,
      professionalRole: storedChoice(
        PROFESSIONAL_ROLES,
        form.professionalRole,
        form.professionalRoleOther,
      ),
      dietaryRequirements: storedChoice(
        DIETARY_REQUIREMENTS,
        form.dietaryRequirements,
        form.dietaryOther,
      ),
      accessibilityNeeds: storedChoice(
        ACCESSIBILITY_NEEDS,
        form.accessibilityNeeds,
        form.accessibilityOther,
      ),
    })
    setSubmitting(false)
    if ('error' in result) {
      setSubmitError(result.error)
      return
    }
    setDone(true)
  }

  return (
    <section
      className="animate-fade-in"
      style={{ background: '#f6f7f9', minHeight: 'calc(100vh - 180px)', padding: '3rem 1rem 6rem' }}
    >
      <div style={{ maxWidth: 760, margin: '0 auto' }}>
        <p
          style={{ color: '#0D3D2B', fontWeight: 700, letterSpacing: '0.08em', fontSize: '0.8rem' }}
        >
          GHANA 2027
        </p>
        <h1
          className="font-heading"
          style={{ fontSize: 'clamp(2rem, 4vw, 2.75rem)', fontWeight: 800, color: '#0D3D2B' }}
        >
          Complete your registration
        </h1>
        <p style={{ color: '#475569', lineHeight: 1.7, marginTop: '0.75rem' }}>
          Your conference payment is already received. This form finishes your registration. You
          will not be sent to Zeffy and you will not be charged again.
        </p>

        {loading && <p style={{ marginTop: '2rem', color: '#475569' }}>Checking your link…</p>}
        {loadError && (
          <p role="alert" style={{ marginTop: '2rem', color: '#991b1b' }}>
            {loadError}
          </p>
        )}

        {invite && done && (
          <div
            style={{
              marginTop: '2rem',
              background: '#fff',
              border: '1px solid #d1fae5',
              borderRadius: 12,
              padding: '1.5rem',
            }}
          >
            <h2 style={{ color: '#0D3D2B', fontWeight: 800, marginBottom: '0.5rem' }}>
              You are registered
            </h2>
            <p style={{ color: '#334155', lineHeight: 1.7 }}>
              {invite.conferenceTitle} is confirmed for {invite.email}. Your{' '}
              {formatPrepaidAmount(invite.amount, invite.currency)} payment covers{' '}
              {registrationTypeLabel(invite.registrationType)}. No further payment is due.
            </p>
          </div>
        )}

        {invite && !done && (
          <form
            onSubmit={(event) => {
              onSubmit(event).catch(() => {
                setSubmitError('We could not save this registration.')
              })
            }}
            style={{
              marginTop: '2rem',
              background: '#fff',
              borderRadius: 12,
              padding: '1.5rem',
              display: 'grid',
              gap: '1rem',
            }}
          >
            <ReadOnly label="Email" value={invite.email} />
            <ReadOnly
              label="Ticket"
              value={`${registrationTypeLabel(invite.registrationType)} · ${formatPrepaidAmount(invite.amount, invite.currency)} paid`}
            />
            <Field
              label="First name"
              value={form.firstName}
              onChange={(value) => update('firstName', value)}
            />
            <Field
              label="Middle initial"
              value={form.middleInitial}
              required={false}
              onChange={(value) => update('middleInitial', value)}
            />
            <Field
              label="Last name"
              value={form.lastName}
              onChange={(value) => update('lastName', value)}
            />
            <Field label="Phone" value={form.phone} onChange={(value) => update('phone', value)} />
            <SelectField
              label="Professional role"
              value={form.professionalRole}
              placeholder="Select a role"
              options={PROFESSIONAL_ROLES}
              onChange={(value) => update('professionalRole', value)}
            />
            {form.professionalRole === 'other' && (
              <Field
                label="Other role"
                value={form.professionalRoleOther}
                onChange={(value) => update('professionalRoleOther', value)}
              />
            )}
            <Field
              label="Highest degree"
              value={form.highestDegree}
              onChange={(value) => update('highestDegree', value)}
            />
            <Field
              label="Institution"
              value={form.institution}
              onChange={(value) => update('institution', value)}
            />
            <Field
              label="Department"
              value={form.department}
              required={false}
              onChange={(value) => update('department', value)}
            />
            <label
              style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', color: '#0f172a' }}
            >
              <input
                type="checkbox"
                checked={form.isStudent}
                onChange={(event) => update('isStudent', event.target.checked)}
              />
              I am a student
            </label>
            <label
              style={{ display: 'grid', gap: '0.35rem', color: '#334155', fontSize: '0.9rem' }}
            >
              Country
              <select
                required
                value={form.country}
                onChange={(event) => update('country', event.target.value)}
                style={inputStyle}
              >
                <option value="">Select a country</option>
                {COUNTRIES.map((country) => (
                  <option key={country} value={country}>
                    {country}
                  </option>
                ))}
              </select>
            </label>
            <Field
              label="State or region"
              value={form.stateRegion}
              onChange={(value) => update('stateRegion', value)}
            />
            <Field label="City" value={form.city} onChange={(value) => update('city', value)} />
            <SelectField
              label="Dietary requirements"
              value={form.dietaryRequirements}
              placeholder=""
              options={DIETARY_REQUIREMENTS}
              onChange={(value) => update('dietaryRequirements', value)}
            />
            {form.dietaryRequirements === 'other' && (
              <Field
                label="Specify dietary needs"
                value={form.dietaryOther}
                onChange={(value) => update('dietaryOther', value)}
              />
            )}
            <SelectField
              label="Accessibility needs"
              value={form.accessibilityNeeds}
              placeholder=""
              options={ACCESSIBILITY_NEEDS}
              onChange={(value) => update('accessibilityNeeds', value)}
            />
            {form.accessibilityNeeds === 'other' && (
              <Field
                label="Describe accessibility needs"
                value={form.accessibilityOther}
                onChange={(value) => update('accessibilityOther', value)}
              />
            )}
            <Field
              label="Notes"
              value={form.additionalNotes}
              required={false}
              onChange={(value) => update('additionalNotes', value)}
            />
            {submitError && (
              <p role="alert" style={{ color: '#991b1b', margin: 0 }}>
                {submitError}
              </p>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="bg-pcna-green text-white font-bold rounded-md"
              style={{
                border: 0,
                padding: '0.85rem 1.25rem',
                cursor: submitting ? 'wait' : 'pointer',
              }}
            >
              {submitting ? 'Saving…' : 'Finish registration'}
            </button>
          </form>
        )}
      </div>
    </section>
  )
}

function ReadOnly({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div style={{ color: '#64748b', fontSize: '0.8rem', fontWeight: 700 }}>{label}</div>
      <div style={{ color: '#0f172a', marginTop: '0.2rem' }}>{value}</div>
    </div>
  )
}

function SelectField({
  label,
  value,
  onChange,
  options,
  placeholder = 'Select',
}: {
  label: string
  value: string
  onChange: (value: string) => void
  options: readonly (readonly [string, string])[]
  placeholder?: string
}) {
  return (
    <label style={{ display: 'grid', gap: '0.35rem', color: '#334155', fontSize: '0.9rem' }}>
      {label}
      <select
        required
        value={value}
        onChange={(event) => onChange(event.target.value)}
        style={{ ...inputStyle, width: '100%', background: '#fff' }}
      >
        {placeholder ? <option value="">{placeholder}</option> : null}
        {options.map(([key, optionLabel]) => (
          <option key={key} value={key}>
            {optionLabel}
          </option>
        ))}
      </select>
    </label>
  )
}

function Field({
  label,
  value,
  onChange,
  required = true,
  placeholder,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  required?: boolean
  placeholder?: string
}) {
  return (
    <label style={{ display: 'grid', gap: '0.35rem', color: '#334155', fontSize: '0.9rem' }}>
      {label}
      <input
        required={required}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        style={inputStyle}
      />
    </label>
  )
}
