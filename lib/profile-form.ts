import type { UserProfile } from '@/lib/hooks/useUserProfile'

export const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] as const

export interface ProfileFormState {
  fullName: string
  bloodType: string
}

export type ProfileFormErrors = Partial<Record<keyof ProfileFormState, string>>

export interface ProfileUpdate {
  name: string
  blood_type: string | null
}

/** The editable fields this section can persist today. */
export function formFromProfile(profile: UserProfile | null): ProfileFormState {
  return {
    fullName: profile?.fullName ?? '',
    bloodType: profile?.bloodType ?? '',
  }
}

export function validateProfileForm(form: ProfileFormState): ProfileFormErrors {
  const errors: ProfileFormErrors = {}
  const name = form.fullName.trim()

  if (!name) {
    errors.fullName = 'Enter your name.'
  } else if (name.length > 120) {
    errors.fullName = 'Keep your name under 120 characters.'
  }

  if (form.bloodType && !BLOOD_TYPES.includes(form.bloodType as (typeof BLOOD_TYPES)[number])) {
    errors.bloodType = 'Choose a blood type from the list.'
  }

  return errors
}

export function hasErrors(errors: ProfileFormErrors): boolean {
  return Object.keys(errors).length > 0
}

/** The row patch for the users table; only the fields this form owns. */
export function updateFromForm(form: ProfileFormState): ProfileUpdate {
  return {
    name: form.fullName.trim(),
    blood_type: form.bloodType || null,
  }
}
