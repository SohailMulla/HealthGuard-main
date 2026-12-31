import { describe, expect, it } from 'vitest'
import {
  formFromProfile,
  hasErrors,
  updateFromForm,
  validateProfileForm,
} from './profile-form'
import type { UserProfile } from './hooks/useUserProfile'

function profile(overrides: Partial<UserProfile> = {}): UserProfile {
  return {
    clerkId: 'user_123',
    email: 'someone@example.com',
    firstName: 'Sarah',
    lastName: 'Johnson',
    fullName: 'Sarah Johnson',
    imageUrl: '',
    createdAt: new Date('2024-01-01'),
    lastSignInAt: null,
    id: 'uuid',
    dueDate: null,
    bloodType: 'O+',
    pregnancyWeek: null,
    profileComplete: false,
    onboardingCompleted: false,
    lastAssessmentDate: null,
    createdAtSupabase: '2024-01-01',
    updatedAt: '2024-01-01',
    ...overrides,
  }
}

describe('formFromProfile', () => {
  it('fills the form from the loaded profile instead of sample data', () => {
    expect(formFromProfile(profile({ fullName: 'Asha Rao', bloodType: 'B-' }))).toEqual({
      fullName: 'Asha Rao',
      bloodType: 'B-',
    })
  })

  it('starts empty while the profile is still loading', () => {
    expect(formFromProfile(null)).toEqual({ fullName: '', bloodType: '' })
  })
})

describe('validateProfileForm', () => {
  it('accepts a filled form', () => {
    expect(hasErrors(validateProfileForm({ fullName: 'Asha Rao', bloodType: 'A+' }))).toBe(false)
  })

  it('requires a name', () => {
    expect(validateProfileForm({ fullName: '   ', bloodType: '' }).fullName).toBe('Enter your name.')
  })

  it('rejects a name that is too long', () => {
    expect(validateProfileForm({ fullName: 'a'.repeat(121), bloodType: '' }).fullName).toMatch(/120/)
  })

  it('rejects a blood type that is not on the list', () => {
    expect(validateProfileForm({ fullName: 'Asha', bloodType: 'Z+' }).bloodType).toMatch(/list/)
  })
})

describe('updateFromForm', () => {
  it('trims the name and maps the blood type to the column', () => {
    expect(updateFromForm({ fullName: '  Asha Rao ', bloodType: 'AB+' })).toEqual({
      name: 'Asha Rao',
      blood_type: 'AB+',
    })
  })

  it('stores an empty blood type as null', () => {
    expect(updateFromForm({ fullName: 'Asha', bloodType: '' })).toEqual({
      name: 'Asha',
      blood_type: null,
    })
  })
})
