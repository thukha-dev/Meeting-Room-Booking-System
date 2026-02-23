import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { z } from 'zod'
import { Alert } from '../components/ui/alert'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { PasswordInput } from '../components/ui/password-input'
import { api, ApiError } from '../lib/api'
import { useAuth } from '../lib/auth-context'
import { useToast } from '../components/ui/toast'

const schema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z.string().min(1, 'New password is required'),
    confirmPassword: z.string().min(1, 'Please confirm new password'),
  })
  .refine((value) => value.newPassword === value.confirmPassword, {
    message: 'New password and confirm password must match',
    path: ['confirmPassword'],
  })

export function AccountPasswordPage() {
  const { token } = useAuth()
  const { success, error } = useToast()
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [formError, setFormError] = useState<string | null>(null)

  const mutation = useMutation({
    mutationFn: (payload: { currentPassword: string; newPassword: string }) =>
      api.changeOwnPassword(token!, payload),
    onSuccess: () => {
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      setFormError(null)
      success('Password updated')
    },
    onError: (err) => {
      setFormError(err instanceof ApiError ? err.message : 'Unable to update password')
      error(err instanceof ApiError ? err.message : 'Unable to update password')
    },
  })

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-white/30 bg-white/30 p-4 backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/30">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Account</p>
        <h2 className="text-2xl font-semibold tracking-tight">Password & Security</h2>
        <p className="text-sm text-muted-foreground">Keep your account secure by rotating your password regularly.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Change My Password</CardTitle>
          <p className="text-sm text-muted-foreground">Update your account password for future logins.</p>
        </CardHeader>
        <CardContent className="space-y-3">
          {formError ? <Alert>{formError}</Alert> : null}

          <div className="space-y-1">
            <label className="text-sm font-medium">Current password</label>
            <PasswordInput
              value={form.currentPassword}
              onChange={(event) => setForm((prev) => ({ ...prev, currentPassword: event.target.value }))}
              placeholder="Current password"
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium">New password</label>
            <PasswordInput
              value={form.newPassword}
              onChange={(event) => setForm((prev) => ({ ...prev, newPassword: event.target.value }))}
              placeholder="New password"
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium">Confirm new password</label>
            <PasswordInput
              value={form.confirmPassword}
              onChange={(event) => setForm((prev) => ({ ...prev, confirmPassword: event.target.value }))}
              placeholder="Confirm new password"
            />
          </div>

          <Button
            className="w-full sm:w-auto"
            disabled={mutation.isPending}
            onClick={() => {
              const parsed = schema.safeParse(form)
              if (!parsed.success) {
                setFormError(parsed.error.issues[0]?.message ?? 'Invalid input')
                return
              }

              mutation.mutate({
                currentPassword: parsed.data.currentPassword,
                newPassword: parsed.data.newPassword,
              })
            }}
          >
            {mutation.isPending ? 'Updating...' : 'Update password'}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
