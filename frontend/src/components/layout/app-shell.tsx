import { BookOpen, ChartNoAxesColumn, KeyRound, LayoutList, Menu, Users, X } from 'lucide-react'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import { ThemeToggle } from '../ui/theme-toggle'
import { cn } from '../../lib/cn'
import { canAccessReports, canAccessUsers } from '../../lib/permissions'
import { useAuth } from '../../lib/auth-context'
import { roleBadgeClass } from '../../lib/role-badge'

export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const { user, logout } = useAuth()

  const navItems = useMemo(() => {
    if (!user) return []
    return [
      { to: '/bookings', label: 'Bookings', icon: BookOpen, show: true },
      { to: '/users', label: 'Users', icon: Users, show: canAccessUsers(user.role) },
      { to: '/reports/bookings-by-user', label: 'Bookings by User', icon: LayoutList, show: canAccessReports(user.role) },
      { to: '/reports/usage-summary', label: 'Usage Summary', icon: ChartNoAxesColumn, show: canAccessReports(user.role) },
      { to: '/account/password', label: 'My Password', icon: KeyRound, show: true },
    ].filter((item) => item.show)
  }, [user])

  useEffect(() => {
    if (!open) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [open])

  if (!user) return null

  return (
    <div className="min-h-screen bg-transparent">
      <header className="sticky top-0 z-40 border-b border-white/55 bg-white/58 backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/35">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3 sm:gap-3 sm:px-4">
          <div className="flex min-w-0 items-center gap-2">
            <Button
              className="h-9 shrink-0 px-3 md:hidden"
              type="button"
              variant="outline"
              aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={open}
              aria-controls="mobile-nav-drawer"
              onClick={() => setOpen((prev) => !prev)}
            >
              {open ? <X size={16} /> : <Menu size={16} />}
            </Button>
            <div className="min-w-0">
              <h1 className="truncate text-sm font-semibold md:text-base">Meeting Room Booking</h1>
              <p className="hidden truncate text-xs text-muted-foreground sm:block">
                Single room scheduling and role-based management
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <div className="text-right">
              <p className="max-w-24 truncate text-xs font-medium sm:max-w-none sm:text-sm">{user.name}</p>
              <p className="text-[11px] text-muted-foreground capitalize sm:text-xs">{user.role}</p>
            </div>
            <Badge className={cn('hidden md:inline-flex', roleBadgeClass(user.role))}>{user.role}</Badge>
            <ThemeToggle />
            <Button className="h-9 px-2 text-xs sm:px-3 sm:text-sm" variant="outline" onClick={logout}>
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div
        className={cn(
          'fixed inset-0 z-20 bg-slate-900/35 transition-opacity md:hidden',
          open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0',
        )}
        onClick={() => setOpen(false)}
      />

      <aside
        id="mobile-nav-drawer"
        className={cn(
          'fixed inset-y-0 left-0 z-30 w-[86vw] max-w-[340px] overflow-y-auto border-r border-white/55 bg-white/62 p-4 shadow-xl backdrop-blur-xl transition-transform duration-200 dark:border-white/10 dark:bg-slate-900/45 md:hidden',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm font-semibold">Navigation</p>
          <Button className="h-8 px-2" type="button" variant="outline" onClick={() => setOpen(false)}>
            <X size={14} />
          </Button>
        </div>
        <nav className="flex flex-col gap-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                cn(
                  'rounded-md px-3 py-2 text-sm font-medium transition',
                  isActive
                    ? 'bg-gradient-to-r from-primary to-sky-500 text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )
              }
            >
              <span className="inline-flex items-center gap-2">
                <item.icon size={16} />
                <span>{item.label}</span>
              </span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="mx-auto flex max-w-7xl gap-4 px-4 py-4 md:py-6">
        <aside className="hidden md:block md:w-64 md:shrink-0 md:rounded-xl md:border md:border-white/55 md:bg-white/58 md:p-4 md:shadow-lg md:backdrop-blur-xl dark:md:border-white/10 dark:md:bg-slate-900/35">
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'rounded-md px-3 py-2 text-sm font-medium transition',
                    isActive
                      ? 'bg-gradient-to-r from-primary to-sky-500 text-primary-foreground shadow-sm'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                  )
                }
              >
                <span className="inline-flex items-center gap-2">
                  <item.icon size={16} />
                  <span>{item.label}</span>
                </span>
              </NavLink>
            ))}
          </nav>
        </aside>

        <main className="min-w-0 flex-1 pb-2">{children}</main>
      </div>
    </div>
  )
}
