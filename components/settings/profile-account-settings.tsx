"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { Upload, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DeleteAccountDialog } from "@/components/settings/delete-account-dialog"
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
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null)
  const [form, setForm] = useState<ProfileFormState>(() => formFromProfile(null))
  const [errors, setErrors] = useState<ProfileFormErrors>({})
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)

  // Show the signed-in user's own details instead of sample data.
  useEffect(() => {
    setForm(formFromProfile(profile))
  }, [profile])

  const setField = (field: keyof ProfileFormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: undefined }))
    setSaved(false)
  }

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        setProfilePhoto(event.target?.result as string)
      }
      reader.readAsDataURL(file)
    }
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

  return (
    <div className="space-y-8">
      {/* Personal Information Section */}
      <Card>
        <CardHeader>
          <CardTitle>Personal Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {loading && <p className="text-sm text-muted-foreground">Loading your details…</p>}
          {error && !profile && (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          )}

          {/* Profile Photo */}
          <div className="flex items-center gap-6">
            <div className="relative">
              <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden border-2 border-primary/20">
                {profilePhoto ? (
                  <img src={profilePhoto || "/placeholder.svg"} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <div className="text-4xl font-bold text-primary">
                    {(form.fullName || "?").slice(0, 2).toUpperCase()}
                  </div>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <label htmlFor="photo-upload" className="block">
                <Button variant="outline" className="gap-2 bg-transparent" asChild>
                  <span>
                    <Upload className="h-4 w-4" />
                    Upload Photo
                  </span>
                </Button>
              </label>
              <input id="photo-upload" type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
              {profilePhoto && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setProfilePhoto(null)}
                  className="gap-2 text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                  Remove Photo
                </Button>
              )}
              <p className="text-xs text-muted-foreground">JPG, PNG up to 5MB</p>
            </div>
          </div>

          {/* Basic Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="full-name" className="block text-sm font-medium mb-2">
                Full Name
              </label>
              <Input
                id="full-name"
                value={form.fullName}
                onChange={(e) => setField("fullName", e.target.value)}
                disabled={loading}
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
              <label className="block text-sm font-medium mb-2">Date of Birth</label>
              <Input type="date" disabled />
              <p className="mt-1 text-xs text-muted-foreground">Not saved yet.</p>
            </div>
            <div>
              <label htmlFor="blood-type" className="block text-sm font-medium mb-2">
                Blood Type
              </label>
              <Select value={form.bloodType || undefined} onValueChange={(value) => setField("bloodType", value)}>
                <SelectTrigger id="blood-type" disabled={loading} aria-invalid={Boolean(errors.bloodType)}>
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
            <div>
              <label className="block text-sm font-medium mb-2">Height</label>
              <Input type="number" disabled />
              <p className="mt-1 text-xs text-muted-foreground">Not saved yet.</p>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Pre-pregnancy Weight</label>
              <Input type="number" disabled />
              <p className="mt-1 text-xs text-muted-foreground">Not saved yet.</p>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Phone Number</label>
              <Input disabled />
              <p className="mt-1 text-xs text-muted-foreground">Not saved yet.</p>
            </div>
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium mb-2">
              Email Address
            </label>
            <Input id="email" type="email" value={profile?.email ?? ""} readOnly aria-readonly="true" />
            <p className="mt-1 text-xs text-muted-foreground">
              Your email comes from your sign-in account and cannot be changed here.
            </p>
          </div>

          {saveError && (
            <p className="text-sm text-destructive" role="alert">
              {saveError}
            </p>
          )}
          {saved && <p className="text-sm text-muted-foreground">Your details were saved.</p>}

          <Button className="w-full" onClick={handleSave} disabled={saving || loading}>
            {saving ? "Saving…" : "Save Changes"}
          </Button>
        </CardContent>
      </Card>

      {/* Account Settings Section */}
      <Card>
        <CardHeader>
          <CardTitle>Account Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Email Preferences */}
          <div className="pb-4 border-b border-border">
            <h3 className="font-medium mb-3">Email Preferences</h3>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Primary Email</p>
                <p className="text-sm text-muted-foreground">{profile?.email ?? ""}</p>
              </div>
              <Button variant="outline" size="sm">
                Change Email
              </Button>
            </div>
          </div>

          {/* Password & Security */}
          <div className="pb-4 border-b border-border">
            <h3 className="font-medium mb-3">Password & Security</h3>
            <div className="space-y-3">
              <Button variant="outline" className="w-full justify-start bg-transparent">
                Change Password
              </Button>
              <div className="flex items-center justify-between">
                <span className="text-sm">Two-factor authentication</span>
                <input type="checkbox" className="w-4 h-4" />
              </div>
            </div>
          </div>

          {/* Account Management */}
          <div>
            <h3 className="font-medium mb-3">Account Management</h3>
            <div className="space-y-2">
              <Button variant="outline" className="w-full justify-start text-warning hover:text-warning bg-transparent">
                Deactivate Account
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full justify-start text-destructive hover:text-destructive bg-transparent"
                onClick={() => setDeleteDialogOpen(true)}
              >
                Delete Account
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <DeleteAccountDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen} />
    </div>
  )
}
