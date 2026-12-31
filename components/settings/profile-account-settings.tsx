"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useUserProfile } from "@/lib/hooks/useUserProfile"
import {
  BLOOD_TYPES,
  formFromProfile,
  hasErrors,
  updateFromForm,
  validateProfileForm,
  type ProfileFormErrors,
  type ProfileFormState,
} from "@/lib/profile-form"

export function ProfileAccountSettings() {
  const { profile, loading, error, updateProfile } = useUserProfile()
  const [form, setForm] = useState<ProfileFormState>(() => formFromProfile(null))
  const [errors, setErrors] = useState<ProfileFormErrors>({})
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  // Show the signed-in user's own details once the profile has loaded.
  useEffect(() => {
    setForm(formFromProfile(profile))
  }, [profile])

  const setField = (field: keyof ProfileFormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: undefined }))
    setSaved(false)
  }

  const handleSave = async () => {
    const nextErrors = validateProfileForm(form)
    setErrors(nextErrors)
    setSaveError(null)
    setSaved(false)
    if (hasErrors(nextErrors)) return

    try {
      setSaving(true)
      await updateProfile(updateFromForm(form))
      setSaved(true)
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Could not save your details.")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <p className="text-sm text-muted-foreground">Loading your details…</p>
  }

  if (error && !profile) {
    return (
      <p className="text-sm text-destructive" role="alert">
        {error}
      </p>
    )
  }

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Personal Information</CardTitle>
          <CardDescription>Your name and blood type are saved to your profile.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <label htmlFor="full-name" className="block text-sm font-medium mb-2">
              Full Name
            </label>
            <Input
              id="full-name"
              value={form.fullName}
              onChange={(e) => setField("fullName", e.target.value)}
              aria-invalid={Boolean(errors.fullName)}
              aria-describedby={errors.fullName ? "full-name-error" : undefined}
            />
            {errors.fullName && (
              <p id="full-name-error" className="mt-1 text-sm text-destructive">
                {errors.fullName}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium mb-2">
              Email Address
            </label>
            <Input id="email" type="email" value={profile?.email ?? ""} readOnly aria-readonly="true" />
            <p className="mt-1 text-sm text-muted-foreground">
              Your email comes from your sign-in account and cannot be changed here.
            </p>
          </div>

          <div>
            <label htmlFor="blood-type" className="block text-sm font-medium mb-2">
              Blood Type
            </label>
            <Select value={form.bloodType || undefined} onValueChange={(value) => setField("bloodType", value)}>
              <SelectTrigger id="blood-type" aria-invalid={Boolean(errors.bloodType)}>
                <SelectValue placeholder="Select a blood type" />
              </SelectTrigger>
              <SelectContent>
                {BLOOD_TYPES.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.bloodType && <p className="mt-1 text-sm text-destructive">{errors.bloodType}</p>}
          </div>

          {saveError && (
            <p className="text-sm text-destructive" role="alert">
              {saveError}
            </p>
          )}
          {saved && <p className="text-sm text-muted-foreground">Your details were saved.</p>}

          <Button className="w-full" onClick={handleSave} disabled={saving}>
            {saving ? "Saving…" : "Save Changes"}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
