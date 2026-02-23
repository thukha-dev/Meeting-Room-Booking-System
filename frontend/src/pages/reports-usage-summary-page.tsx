import { useQuery } from '@tanstack/react-query'
import { Alert } from '../components/ui/alert'
import { Badge } from '../components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Table, TableWrapper, Td, Th } from '../components/ui/table'
import { api } from '../lib/api'
import { useAuth } from '../lib/auth-context'
import { roleBadgeClass } from '../lib/role-badge'

export function ReportsUsageSummaryPage() {
  const { token } = useAuth()

  const query = useQuery({
    queryKey: ['reports', 'usage-summary'],
    queryFn: () => api.usageSummary(token!),
    enabled: Boolean(token),
  })

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-white/30 bg-white/30 p-4 backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/30">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Insights</p>
            <h2 className="text-2xl font-semibold tracking-tight">Usage Summary</h2>
            <p className="text-sm text-muted-foreground">High-level metrics and per-user booking volume.</p>
          </div>
          <div className="rounded-lg border border-white/35 bg-white/40 px-3 py-2 text-right backdrop-blur-md dark:border-white/10 dark:bg-slate-900/30">
            <p className="text-xs text-muted-foreground">Active users</p>
            <p className="text-lg font-semibold">{query.data?.perUser.length ?? 0}</p>
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Total bookings</CardTitle>
        </CardHeader>
        <CardContent>
          {query.isLoading ? <p className="text-sm text-muted-foreground">Loading summary...</p> : null}
          {query.isError ? <Alert>Failed to load summary.</Alert> : null}
          {query.data ? (
            <div className="inline-flex min-w-[180px] items-center justify-between gap-6 rounded-xl border border-white/35 bg-white/35 px-4 py-3 backdrop-blur-md dark:border-white/10 dark:bg-slate-900/30">
              <p className="text-sm text-muted-foreground">Total</p>
              <p className="text-3xl font-semibold">{query.data.totalBookings}</p>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Per-user usage</CardTitle>
        </CardHeader>
        <CardContent>
          {query.data && query.data.perUser.length > 0 ? (
            <div className="space-y-3 md:hidden">
              {query.data.perUser.map((item) => (
                <div key={item.userId} className="rounded-md border border-border p-3">
                  <p className="font-medium">{item.name}</p>
                  <div className="mt-2 flex items-center justify-between">
                    <Badge className={roleBadgeClass(item.role)}>{item.role}</Badge>
                    <span className="text-sm font-semibold">{item.bookingsCount} bookings</span>
                  </div>
                </div>
              ))}
            </div>
          ) : null}

          {query.data && query.data.perUser.length > 0 ? (
            <TableWrapper className="hidden md:block">
              <Table>
                <thead>
                  <tr>
                    <Th>User</Th>
                    <Th>Role</Th>
                    <Th>Bookings</Th>
                  </tr>
                </thead>
                <tbody>
                  {query.data.perUser.map((item) => (
                    <tr key={item.userId}>
                      <Td>
                        <div className="font-medium">{item.name}</div>
                      </Td>
                      <Td>
                        <Badge className={roleBadgeClass(item.role)}>{item.role}</Badge>
                      </Td>
                      <Td>{item.bookingsCount}</Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </TableWrapper>
          ) : null}
        </CardContent>
      </Card>
    </div>
  )
}
