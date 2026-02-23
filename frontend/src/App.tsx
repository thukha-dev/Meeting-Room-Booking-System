import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useMemo, type ReactElement } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/layout/app-shell'
import { ToastProvider } from './components/ui/toast'
import { AuthProvider, useAuth } from './lib/auth-context'
import { canAccessReports, canAccessUsers } from './lib/permissions'
import { ThemeProvider } from './lib/theme-context'
import { BookingsPage } from './pages/bookings-page'
import { LoginPage } from './pages/login-page'
import { NotFoundPage } from './pages/not-found-page'
import { ReportsBookingsByUserPage } from './pages/reports-bookings-by-user-page'
import { ReportsUsageSummaryPage } from './pages/reports-usage-summary-page'
import { UsersPage } from './pages/users-page'
import { AccountPasswordPage } from './pages/account-password-page'

function ProtectedRoute({ children }: { children: ReactElement }) {
  const { user, loading } = useAuth()

  if (loading) {
    return <div className="p-6 text-sm text-muted-foreground">Restoring session...</div>
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return <AppShell>{children}</AppShell>
}

function AdminRoute({ children }: { children: ReactElement }) {
  const { user } = useAuth()
  if (!user || !canAccessUsers(user.role)) return <Navigate to="/bookings" replace />
  return children
}

function ReportsRoute({ children }: { children: ReactElement }) {
  const { user } = useAuth()
  if (!user || !canAccessReports(user.role)) return <Navigate to="/bookings" replace />
  return children
}

function AppRouter() {
  const { user } = useAuth()

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={user ? <Navigate to="/bookings" replace /> : <Navigate to="/login" replace />}
      />
      <Route
        path="/bookings"
        element={
          <ProtectedRoute>
            <BookingsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/users"
        element={
          <ProtectedRoute>
            <AdminRoute>
              <UsersPage />
            </AdminRoute>
          </ProtectedRoute>
        }
      />
      <Route
        path="/account/password"
        element={
          <ProtectedRoute>
            <AccountPasswordPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/reports/bookings-by-user"
        element={
          <ProtectedRoute>
            <ReportsRoute>
              <ReportsBookingsByUserPage />
            </ReportsRoute>
          </ProtectedRoute>
        }
      />
      <Route
        path="/reports/usage-summary"
        element={
          <ProtectedRoute>
            <ReportsRoute>
              <ReportsUsageSummaryPage />
            </ReportsRoute>
          </ProtectedRoute>
        }
      />
      <Route
        path="*"
        element={
          <ProtectedRoute>
            <NotFoundPage />
          </ProtectedRoute>
        }
      />
    </Routes>
  )
}

export default function App() {
  const queryClient = useMemo(() => new QueryClient(), [])

  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <ToastProvider>
            <BrowserRouter>
              <AppRouter />
            </BrowserRouter>
          </ToastProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  )
}
