import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { z } from 'zod'
import { Alert } from '../components/ui/alert'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { ConfirmDialog } from '../components/ui/confirm-dialog'
import { Input } from '../components/ui/input'
import { PasswordInput } from '../components/ui/password-input'
import { api, ApiError } from '../lib/api'
import { useAuth } from '../lib/auth-context'
import { formatUtcToLocal } from '../lib/date'
import { roleBadgeClass } from '../lib/role-badge'
import type { Role } from '../types/api'
import { useToast } from '../components/ui/toast'

const createUserSchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  password: z.string().min(1, 'Password is required'),
  role: z.enum(['admin', 'owner', 'user']),
})

const roleOptions: Array<Role> = ['admin', 'owner', 'user']

function RoleSegmentedControl({
  value,
  onChange,
}: {
  value: Role
  onChange: (role: Role) => void
}) {
  return (
    <div className="grid grid-cols-3 gap-2 rounded-lg bg-white/45 p-1.5 backdrop-blur-md dark:bg-slate-900/40">
      {roleOptions.map((option) => (
        <Button
          key={option}
          type="button"
          variant={value === option ? 'default' : 'outline'}
          className="h-10 border border-slate-300/80 px-2 text-xs sm:text-sm dark:border-slate-600/80"
          onClick={() => onChange(option)}
        >
          {option}
        </Button>
      ))}
    </div>
  )
}

export function UsersPage() {
  const { token } = useAuth()
  const queryClient = useQueryClient()
  const { success, error } = useToast()
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [resetPasswords, setResetPasswords] = useState<Record<string, string>>({})
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null)
  const [role, setRole] = useState<Role>('user')
  const [formError, setFormError] = useState<string | null>(null)

  const usersQuery = useQuery({
    queryKey: ['users'],
    queryFn: () => api.listUsers(token!),
    enabled: Boolean(token),
  })

  const visibleUsers = usersQuery.data ?? []

  const createUserMutation = useMutation({
    mutationFn: (payload: { name: string; role: Role; password: string }) => api.createUser(token!, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      setName('')
      setPassword('')
      setRole('user')
      setFormError(null)
      success('User created')
    },
    onError: (err) => {
      setFormError(err instanceof ApiError ? err.message : 'Unable to create user')
    },
  })

  const roleMutation = useMutation({
    mutationFn: ({ id, nextRole }: { id: string; nextRole: Role }) => api.updateUserRole(token!, id, nextRole),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      success('User role updated')
    },
    onError: (err) => {
      error(err instanceof ApiError ? err.message : 'Unable to update role')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.deleteUser(token!, id),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      queryClient.invalidateQueries({ queryKey: ['bookings'] })
      queryClient.invalidateQueries({ queryKey: ['reports'] })
      success(`Deleted user and ${result.deletedBookingsCount} linked bookings`)
    },
    onError: (err) => {
      error(err instanceof ApiError ? err.message : 'Unable to delete user')
    },
  })

  const resetPasswordMutation = useMutation({
    mutationFn: ({ id, newPassword }: { id: string; newPassword: string }) =>
      api.resetUserPassword(token!, id, { newPassword }),
    onSuccess: (_result, variables) => {
      setResetPasswords((prev) => ({ ...prev, [variables.id]: '' }))
      success('User password reset')
    },
    onError: (err) => {
      error(err instanceof ApiError ? err.message : 'Unable to reset password')
    },
  })

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-white/30 bg-white/30 p-4 backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/30">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Administration</p>
            <h2 className="text-2xl font-semibold tracking-tight">Users & Access</h2>
            <p className="text-sm text-muted-foreground">Manage user accounts, roles, and password resets.</p>
          </div>
          <div className="rounded-lg border border-white/35 bg-white/40 px-3 py-2 text-right backdrop-blur-md dark:border-white/10 dark:bg-slate-900/30">
            <p className="text-xs text-muted-foreground">Total users</p>
            <p className="text-lg font-semibold">{visibleUsers.length}</p>
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Create user</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 lg:grid-cols-2">
            <div className="space-y-1">
              <label className="text-sm font-medium">Name</label>
              <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="User name" />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium">Initial password</label>
              <PasswordInput
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Set initial password"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium">Role</label>
            <RoleSegmentedControl value={role} onChange={setRole} />
          </div>

          <div className="flex justify-start">
            <Button
              className="w-full sm:w-auto"
              disabled={createUserMutation.isPending}
              onClick={() => {
                const parsed = createUserSchema.safeParse({ name, role, password })
                if (!parsed.success) {
                  setFormError(parsed.error.issues[0]?.message ?? 'Invalid input')
                  return
                }

                createUserMutation.mutate(parsed.data)
              }}
            >
              {createUserMutation.isPending ? 'Creating...' : 'Create user'}
            </Button>
          </div>

          {formError ? <Alert>{formError}</Alert> : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Users</CardTitle>
        </CardHeader>
        <CardContent>
          {usersQuery.isLoading ? <p className="text-sm text-muted-foreground">Loading users...</p> : null}
          {usersQuery.isError ? <Alert>Failed to load users.</Alert> : null}

          {visibleUsers.length > 0 ? (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {visibleUsers.map((user) => (
                <div
                  key={user.id}
                  className="rounded-xl border border-white/40 bg-white/35 p-3 shadow-[0_10px_28px_rgba(15,23,42,0.12)] backdrop-blur-xl dark:border-white/15 dark:bg-slate-900/35"
                >
                  <p className="font-medium">{user.name}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <Badge className={roleBadgeClass(user.role)}>{user.role}</Badge>
                    <span className="text-xs text-muted-foreground">{formatUtcToLocal(user.createdAt)}</span>
                  </div>
                  <div className="mt-3 space-y-2">
                    <RoleSegmentedControl
                      value={user.role}
                      onChange={(nextRole) => roleMutation.mutate({ id: user.id, nextRole })}
                    />
                    <div className="space-y-2">
                      <PasswordInput
                        value={resetPasswords[user.id] ?? ''}
                        onChange={(event) =>
                          setResetPasswords((prev) => ({ ...prev, [user.id]: event.target.value }))
                        }
                        placeholder="New password"
                      />
                      <Button
                        className="w-full"
                        variant="outline"
                        disabled={resetPasswordMutation.isPending || !(resetPasswords[user.id] ?? '').trim()}
                        onClick={() =>
                          resetPasswordMutation.mutate({
                            id: user.id,
                            newPassword: (resetPasswords[user.id] ?? '').trim(),
                          })
                        }
                      >
                        Reset password
                      </Button>
                    </div>
                    <Button
                      className="w-full"
                      variant="destructive"
                      disabled={deleteMutation.isPending}
                      onClick={() => setDeleteTarget({ id: user.id, name: user.name })}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete user"
        description="Are you sure you want to delete this user? Their bookings will also be removed."
        confirmLabel="Delete user"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return
          deleteMutation.mutate(deleteTarget.id)
          setDeleteTarget(null)
        }}
      >
        {deleteTarget ? `User: ${deleteTarget.name}` : null}
      </ConfirmDialog>
    </div>
  )
}
