import { useQuery } from '@tanstack/react-query'
import { Alert } from '../components/ui/alert'
import { Badge } from '../components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Table, TableWrapper, Td, Th } from '../components/ui/table'
import { api } from '../lib/api'
import { useAuth } from '../lib/auth-context'
import { formatUtcToLocal } from '../lib/date'
import { roleBadgeClass } from '../lib/role-badge'

export function ReportsBookingsByUserPage() {
  const { token } = useAuth()

  const query = useQuery({
    queryKey: ['reports', 'bookings-by-user'],
    queryFn: () => api.bookingsByUser(token!),
    enabled: Boolean(token),
  })

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-white/30 bg-white/30 p-4 backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/30">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Insights</p>
            <h2 className="text-2xl font-semibold tracking-tight">Bookings by User</h2>
            <p className="text-sm text-muted-foreground">Grouped report showing booking ownership and activity.</p>
          </div>
          <div className="rounded-lg border border-white/35 bg-white/40 px-3 py-2 text-right backdrop-blur-md dark:border-white/10 dark:bg-slate-900/30">
            <p className="text-xs text-muted-foreground">User groups</p>
            <p className="text-lg font-semibold">{query.data?.length ?? 0}</p>
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Bookings by user</CardTitle>
          <p className="text-sm text-muted-foreground">
            Grouped view of room usage by each user.
          </p>
        </CardHeader>
        <CardContent>
          {query.isLoading ? <p className="text-sm text-muted-foreground">Loading report...</p> : null}
          {query.isError ? <Alert>Failed to load report.</Alert> : null}

          {query.data?.map((group) => (
            <div key={group.user.id} className="mb-4 overflow-hidden rounded-lg border border-border">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-muted/40 px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-accent text-sm font-semibold text-accent-foreground">
                    {group.user.name.slice(0, 1).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold">{group.user.name}</p>
                    <Badge className={roleBadgeClass(group.user.role)}>{group.user.role}</Badge>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full border border-border bg-background px-2 py-0.5 text-xs font-medium text-muted-foreground">
                    {group.bookings.length} booking{group.bookings.length === 1 ? '' : 's'}
                  </span>
                </div>
              </div>
              <div className="p-4">
                {group.bookings.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No bookings</p>
                ) : (
                  <>
                    <div className="space-y-2 md:hidden">
                      {group.bookings.map((booking) => (
                        <div key={booking.id} className="rounded-md border border-border bg-background p-3">
                          <p className="text-xs text-muted-foreground">Start</p>
                          <p className="text-sm font-medium">{formatUtcToLocal(booking.startTime)}</p>
                          <p className="mt-1 text-xs text-muted-foreground">End</p>
                          <p className="text-sm font-medium">{formatUtcToLocal(booking.endTime)}</p>
                          <p className="mt-1 text-xs text-muted-foreground">Created</p>
                          <p className="text-sm">{formatUtcToLocal(booking.createdAt)}</p>
                        </div>
                      ))}
                    </div>
                    <TableWrapper className="hidden md:block">
                      <Table className="min-w-[760px]">
                        <thead>
                          <tr className="bg-muted/50">
                            <Th>Start</Th>
                            <Th>End</Th>
                            <Th>Created</Th>
                          </tr>
                        </thead>
                        <tbody>
                          {group.bookings.map((booking) => (
                            <tr key={booking.id} className="transition-colors hover:bg-muted/30">
                              <Td className="font-medium">{formatUtcToLocal(booking.startTime)}</Td>
                              <Td className="font-medium">{formatUtcToLocal(booking.endTime)}</Td>
                              <Td>{formatUtcToLocal(booking.createdAt)}</Td>
                            </tr>
                          ))}
                        </tbody>
                      </Table>
                    </TableWrapper>
                  </>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
