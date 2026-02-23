import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { z } from 'zod'
import { format } from 'date-fns'
import { Alert } from '../components/ui/alert'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { ConfirmDialog } from '../components/ui/confirm-dialog'
import { DatePicker } from '../components/ui/date-picker'
import { Table, TableWrapper, Td, Th } from '../components/ui/table'
import { TimePicker } from '../components/ui/time-picker'
import { api, ApiError } from '../lib/api'
import { useAuth } from '../lib/auth-context'
import { formatUtcToLocal, toUtcIsoFromDateAndTime } from '../lib/date'
import { canCreateBooking, canDeleteBooking } from '../lib/permissions'
import { roleBadgeClass } from '../lib/role-badge'
import { useState } from 'react'
import { useToast } from '../components/ui/toast'

const bookingSchema = z
  .object({
    startDate: z.date({ error: 'Start date is required' }),
    startClock: z.string().min(1, 'Start time is required'),
    endDate: z.date({ error: 'End date is required' }),
    endClock: z.string().min(1, 'End time is required'),
  })
  .refine((value) => {
    const startTime = new Date(`${format(value.startDate, 'yyyy-MM-dd')}T${value.startClock}:00`)
    const endTime = new Date(`${format(value.endDate, 'yyyy-MM-dd')}T${value.endClock}:00`)
    return startTime.getTime() < endTime.getTime()
  }, {
    message: 'Start time must be before end time',
    path: ['endClock'],
  })

export function BookingsPage() {
  const { token, user } = useAuth()
  const { success, error } = useToast()
  const queryClient = useQueryClient()
  const [form, setForm] = useState({
    startDate: undefined as Date | undefined,
    startClock: '',
    endDate: undefined as Date | undefined,
    endClock: '',
  })
  const [formError, setFormError] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; userName: string } | null>(null)
  const [createTarget, setCreateTarget] = useState<{ startTime: string; endTime: string } | null>(null)

  const bookingsQuery = useQuery({
    queryKey: ['bookings'],
    queryFn: () => api.listBookings(token!),
    enabled: Boolean(token),
  })

  const createBookingMutation = useMutation({
    mutationFn: (payload: { startTime: string; endTime: string }) => api.createBooking(token!, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] })
      queryClient.invalidateQueries({ queryKey: ['reports'] })
      setForm({ startDate: undefined, startClock: '', endDate: undefined, endClock: '' })
      setFormError(null)
      success('Booking created')
    },
    onError: (err) => {
      if (err instanceof ApiError && err.code === 'BOOKING_OVERLAP') {
        setFormError('Booking overlaps with an existing booking.')
        return
      }
      setFormError(err instanceof ApiError ? err.message : 'Unable to create booking')
    },
  })

  const deleteBookingMutation = useMutation({
    mutationFn: (id: string) => api.deleteBooking(token!, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] })
      queryClient.invalidateQueries({ queryKey: ['reports'] })
      success('Booking deleted')
    },
    onError: (err) => {
      error(err instanceof ApiError ? err.message : 'Unable to delete booking')
    },
  })

  if (!user) return null

  const canCreate = canCreateBooking(user.role)
  const formatDuration = (startIso: string, endIso: string) => {
    const start = new Date(startIso).getTime()
    const end = new Date(endIso).getTime()
    const minutes = Math.max(0, Math.floor((end - start) / 60000))
    const hours = Math.floor(minutes / 60)
    const rem = minutes % 60
    if (hours === 0) return `${rem}m`
    if (rem === 0) return `${hours}h`
    return `${hours}h ${rem}m`
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-white/30 bg-white/30 p-4 backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/30">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Operations</p>
            <h2 className="text-2xl font-semibold tracking-tight">Meeting Bookings</h2>
            <p className="text-sm text-muted-foreground">Create and manage room reservations in your local timezone.</p>
          </div>
          <div className="flex gap-2">
            <div className="rounded-lg border border-white/35 bg-white/40 px-3 py-2 text-right backdrop-blur-md dark:border-white/10 dark:bg-slate-900/30">
              <p className="text-xs text-muted-foreground">Total</p>
              <p className="text-lg font-semibold">{bookingsQuery.data?.length ?? 0}</p>
            </div>
            <div className="rounded-lg border border-white/35 bg-white/40 px-3 py-2 text-right backdrop-blur-md dark:border-white/10 dark:bg-slate-900/30">
              <p className="text-xs text-muted-foreground">Role</p>
              <div className="mt-1">
                <Badge className={roleBadgeClass(user.role)}>{user.role}</Badge>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Bookings</CardTitle>
          <p className="text-sm text-muted-foreground">All bookings are shown in your local timezone.</p>
        </CardHeader>
        <CardContent>
          {canCreate ? (
            <div className="grid gap-3 md:grid-cols-[1fr_1fr_auto] md:items-end">
              <div className="space-y-2 rounded-md border border-white/45 bg-transparent p-3 dark:border-white/15">
                <label className="text-sm font-medium">Start</label>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <DatePicker
                    ariaLabel="Start date"
                    value={form.startDate}
                    onChange={(value) => setForm((prev) => ({ ...prev, startDate: value }))}
                  />
                  <TimePicker
                    ariaLabel="Start time"
                    value={form.startClock}
                    onChange={(value) => setForm((prev) => ({ ...prev, startClock: value }))}
                  />
                </div>
              </div>
              <div className="space-y-2 rounded-md border border-white/45 bg-transparent p-3 dark:border-white/15">
                <label className="text-sm font-medium">End</label>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <DatePicker
                    ariaLabel="End date"
                    value={form.endDate}
                    onChange={(value) => setForm((prev) => ({ ...prev, endDate: value }))}
                  />
                  <TimePicker
                    ariaLabel="End time"
                    value={form.endClock}
                    onChange={(value) => setForm((prev) => ({ ...prev, endClock: value }))}
                  />
                </div>
              </div>
              <Button
                disabled={createBookingMutation.isPending}
                onClick={() => {
                  const parsed = bookingSchema.safeParse(form)
                  if (!parsed.success) {
                    setFormError(parsed.error.issues[0]?.message ?? 'Invalid booking values')
                    return
                  }

                  setCreateTarget({
                    startTime: toUtcIsoFromDateAndTime(format(parsed.data.startDate, 'yyyy-MM-dd'), parsed.data.startClock),
                    endTime: toUtcIsoFromDateAndTime(format(parsed.data.endDate, 'yyyy-MM-dd'), parsed.data.endClock),
                  })
                }}
              >
                {createBookingMutation.isPending ? 'Creating...' : 'Create booking'}
              </Button>
            </div>
          ) : (
            <Alert>Admin users are not allowed to create bookings.</Alert>
          )}

          {formError ? <Alert className="mt-3">{formError}</Alert> : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Booking list</CardTitle>
        </CardHeader>
        <CardContent>
          {bookingsQuery.isLoading ? <p className="text-sm text-muted-foreground">Loading bookings...</p> : null}
          {bookingsQuery.isError ? <Alert>Failed to load bookings.</Alert> : null}

          {bookingsQuery.data && bookingsQuery.data.length > 0 ? (
            <div className="space-y-3 md:hidden">
              {bookingsQuery.data.map((booking) => {
                const deletable = canDeleteBooking(booking, user)
                const duration = formatDuration(booking.startTime, booking.endTime)
                return (
                  <div
                    key={booking.id}
                    className="rounded-xl border border-white/40 bg-white/35 p-3 shadow-[0_10px_28px_rgba(15,23,42,0.12)] backdrop-blur-xl dark:border-white/15 dark:bg-slate-900/35"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-medium">{booking.userName}</p>
                      <span className="rounded-full border border-white/50 bg-white/50 px-2 py-0.5 text-xs font-medium backdrop-blur-md dark:border-white/20 dark:bg-slate-900/35">
                        {duration}
                      </span>
                    </div>
                    <div className="mt-3 space-y-1">
                      <p className="text-xs text-muted-foreground">Start</p>
                      <p className="text-sm font-medium">{formatUtcToLocal(booking.startTime)}</p>
                    </div>
                    <div className="mt-2 space-y-1">
                      <p className="text-xs text-muted-foreground">End</p>
                      <p className="text-sm font-medium">{formatUtcToLocal(booking.endTime)}</p>
                    </div>
                    <div className="mt-2 space-y-1">
                      <p className="text-xs text-muted-foreground">Created</p>
                      <p className="text-sm">{formatUtcToLocal(booking.createdAt)}</p>
                    </div>
                    <div className="mt-3">
                      {deletable ? (
                        <Button
                          className="w-full"
                          variant="destructive"
                          disabled={deleteBookingMutation.isPending}
                          onClick={() => setDeleteTarget({ id: booking.id, userName: booking.userName })}
                        >
                          Delete
                        </Button>
                      ) : (
                        <span className="text-xs text-muted-foreground">No permission</span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          ) : null}

          {bookingsQuery.data && bookingsQuery.data.length > 0 ? (
            <TableWrapper className="hidden overflow-hidden rounded-lg border border-border md:block">
              <Table className="min-w-[860px]">
                <thead>
                  <tr className="bg-muted/50">
                    <Th className="whitespace-nowrap">Start</Th>
                    <Th className="whitespace-nowrap">End</Th>
                    <Th className="whitespace-nowrap">Duration</Th>
                    <Th className="whitespace-nowrap">Created</Th>
                    <Th className="whitespace-nowrap">Booked by</Th>
                    <Th className="whitespace-nowrap text-right">Actions</Th>
                  </tr>
                </thead>
                <tbody>
                  {bookingsQuery.data.map((booking) => {
                    const deletable = canDeleteBooking(booking, user)
                    return (
                      <tr key={booking.id} className="transition-colors hover:bg-muted/40">
                        <Td className="font-medium">{formatUtcToLocal(booking.startTime)}</Td>
                        <Td>{formatUtcToLocal(booking.endTime)}</Td>
                        <Td>
                          <span className="inline-flex rounded-full border border-border bg-secondary px-2 py-0.5 text-xs font-medium">
                            {formatDuration(booking.startTime, booking.endTime)}
                          </span>
                        </Td>
                        <Td>{formatUtcToLocal(booking.createdAt)}</Td>
                        <Td>
                          <div className="flex items-center gap-2">
                            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">
                              {booking.userName.slice(0, 1).toUpperCase()}
                            </span>
                            <span className="font-medium">{booking.userName}</span>
                          </div>
                        </Td>
                        <Td className="text-right">
                          {deletable ? (
                            <Button
                              className="h-8 px-3 text-xs"
                              variant="destructive"
                              disabled={deleteBookingMutation.isPending}
                              onClick={() => setDeleteTarget({ id: booking.id, userName: booking.userName })}
                            >
                              Delete
                            </Button>
                          ) : (
                            <span className="text-xs text-muted-foreground">No permission</span>
                          )}
                        </Td>
                      </tr>
                    )
                  })}
                </tbody>
              </Table>
            </TableWrapper>
          ) : null}

          {bookingsQuery.data && bookingsQuery.data.length === 0 ? (
            <p className="text-sm text-muted-foreground">No bookings available.</p>
          ) : null}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={Boolean(createTarget)}
        title="Create booking"
        description="Are you sure you want to create this booking?"
        confirmLabel="Confirm create booking"
        confirmVariant="success"
        onCancel={() => setCreateTarget(null)}
        onConfirm={() => {
          if (!createTarget) return
          createBookingMutation.mutate(createTarget)
          setCreateTarget(null)
        }}
      >
        {createTarget ? `Start: ${formatUtcToLocal(createTarget.startTime)} | End: ${formatUtcToLocal(createTarget.endTime)}` : null}
      </ConfirmDialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete booking"
        description="Are you sure you want to delete this booking?"
        confirmLabel="Delete booking"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return
          deleteBookingMutation.mutate(deleteTarget.id)
          setDeleteTarget(null)
        }}
      >
        {deleteTarget ? `Booked by: ${deleteTarget.userName}` : null}
      </ConfirmDialog>
    </div>
  )
}
