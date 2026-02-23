import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ToastProvider } from '../../components/ui/toast'
import { api } from '../../lib/api'
import { UsersPage } from '../users-page'

const authState = vi.hoisted(() => ({
  token: 'test-token',
  user: {
    id: 'a1',
    name: 'Admin User',
    role: 'admin' as 'admin' | 'owner' | 'user',
  },
}))

vi.mock('../../lib/auth-context', () => ({
  useAuth: () => authState,
}))

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <UsersPage />
      </ToastProvider>
    </QueryClientProvider>,
  )
}

describe('UsersPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    vi.spyOn(api, 'listUsers').mockResolvedValue([])
  })

  it('shows the current logged-in admin in users list', async () => {
    vi.spyOn(api, 'listUsers').mockResolvedValue([
      {
        id: 'a1',
        name: 'Admin User',
        role: 'admin',
        createdAt: '2026-02-23T09:00:00Z',
      },
      {
        id: 'u1',
        name: 'User One',
        role: 'user',
        createdAt: '2026-02-23T09:05:00Z',
      },
    ])

    renderPage()

    expect(await screen.findByText('Admin User')).toBeInTheDocument()
    expect(await screen.findByText('User One')).toBeInTheDocument()
  })

  it('shows admin user-management actions', async () => {
    vi.spyOn(api, 'listUsers').mockResolvedValue([
      {
        id: 'u1',
        name: 'User One',
        role: 'user',
        createdAt: '2026-02-23T09:05:00Z',
      },
    ])

    renderPage()

    expect(await screen.findByRole('button', { name: 'Create user' })).toBeInTheDocument()
    expect(await screen.findByPlaceholderText('New password')).toBeInTheDocument()
    expect(await screen.findByRole('button', { name: 'Delete' })).toBeInTheDocument()
  })
})
