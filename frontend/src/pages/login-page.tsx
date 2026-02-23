import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Alert } from '../components/ui/alert'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Input } from '../components/ui/input'
import { PasswordInput } from '../components/ui/password-input'
import { Select } from '../components/ui/select'
import { ThemeToggle } from '../components/ui/theme-toggle'
import { getApiErrorMessage, useAuth } from '../lib/auth-context'
import { useToast } from '../components/ui/toast'

const demoUsers = (import.meta.env.VITE_LOGIN_USER_NAMES as string | undefined)
  ?.split(',')
  .map((item) => item.trim())
  .filter(Boolean)

export function LoginPage() {
  const { user, login } = useAuth()
  const { success } = useToast()
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (user) return <Navigate to="/bookings" replace />

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-transparent p-4 sm:p-6">
      <div className="absolute right-4 top-4 z-10">
        <ThemeToggle />
      </div>
      <div className="relative z-10 grid w-full max-w-5xl overflow-hidden rounded-2xl border border-white/35 bg-white/30 backdrop-blur-xl dark:border-white/15 dark:bg-slate-900/35 md:grid-cols-2">
        <section className="hidden border-r border-white/25 bg-gradient-to-br from-primary/20 to-accent/20 p-8 md:flex md:flex-col md:justify-between dark:border-white/10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Meeting Room Booking</p>
            <h1 className="mt-3 text-3xl font-semibold leading-tight">Plan meetings without overlap.</h1>
            <p className="mt-3 max-w-sm text-sm text-muted-foreground">
              Bookings, user administration, and usage reports in one workspace with role-based access control.
            </p>
          </div>
          <div className="rounded-xl border border-white/30 bg-white/30 p-4 text-sm backdrop-blur-md dark:border-white/10 dark:bg-slate-900/30">
            <p className="font-medium">Roles</p>
            <p className="mt-2 text-muted-foreground">`admin`: users + reports</p>
            <p className="text-muted-foreground">`owner`: bookings + reports</p>
            <p className="text-muted-foreground">`user`: bookings only</p>
          </div>
        </section>

        <Card className="w-full rounded-none border-0 bg-white/72 shadow-none backdrop-blur-md dark:bg-slate-900/72">
          <CardHeader className="space-y-2 border-b border-white/20 px-5 pt-6 sm:px-8 dark:border-white/10">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground md:hidden">Meeting Room Booking</p>
            <CardTitle className="text-2xl leading-tight">Sign in</CardTitle>
            <p className="text-sm text-muted-foreground">Use your account credentials to continue.</p>
          </CardHeader>
          <CardContent className="space-y-4 px-5 pb-6 pt-5 sm:px-8">
            {error ? <Alert>{error}</Alert> : null}

            {demoUsers && demoUsers.length > 0 ? (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Quick select</label>
                <Select value={name} onChange={(event) => setName(event.target.value)}>
                  <option value="">Select an existing user name</option>
                  {demoUsers.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </Select>
              </div>
            ) : null}

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Name</label>
            <Input
              className="border-slate-400/70 bg-white/85 dark:border-slate-500/80 dark:bg-slate-900/75"
              placeholder="Admin User"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Password</label>
              <PasswordInput
                className="border-slate-400/70 bg-white/85 dark:border-slate-500/80 dark:bg-slate-900/75"
                placeholder="••••••••"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </div>

            <Button
              className="mt-2 w-full"
              disabled={submitting || !name.trim() || !password.trim()}
              onClick={async () => {
                setSubmitting(true)
                setError(null)
                try {
                  await login(name.trim(), password)
                  success('Login successful')
                } catch (err) {
                  setError(getApiErrorMessage(err))
                } finally {
                  setSubmitting(false)
                }
              }}
            >
              {submitting ? 'Signing in...' : 'Sign in'}
            </Button>

            <p className="text-center text-xs text-muted-foreground">
              Access is role-based. Contact admin for account setup.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
