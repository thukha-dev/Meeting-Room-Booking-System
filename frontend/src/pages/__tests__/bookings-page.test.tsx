import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ToastProvider } from '../../components/ui/toast'
import { api, ApiError } from '../../lib/api'
import { BookingsPage } from '../bookings-page'

const authState = vi.hoisted(() => ({
  token: 'test-token',
  user: {
    id: 'u1',
    name: 'Owner User',
    role: 'owner' as 'admin' | 'owner' | 'user',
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
        <BookingsPage />
      </ToastProvider>
    </QueryClientProvider>,
  )
}

describe('BookingsPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    vi.spyOn(api, 'listBookings').mockResolvedValue([])
  })

  it('hides booking creation for admin role', async () => {
    authState.user = { id: 'a1', name: 'Admin', role: 'admin' }

    renderPage()

    expect(await screen.findByText('Admin users are not allowed to create bookings.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Create booking' })).not.toBeInTheDocument()
  })

  it('shows booking creation for owner role', async () => {
    authState.user = { id: 'o1', name: 'Owner', role: 'owner' }

    renderPage()

    expect(await screen.findByRole('button', { name: 'Create booking' })).toBeInTheDocument()
  })

  it('shows overlap error inline when backend returns BOOKING_OVERLAP', async () => {
    authState.user = { id: 'o1', name: 'Owner', role: 'owner' }
    vi.spyOn(api, 'createBooking').mockRejectedValue(
      new ApiError(409, 'BOOKING_OVERLAP', 'Booking overlaps with an existing booking.'),
    )

    renderPage()

    fireEvent.change(await screen.findByLabelText('Start date'), { target: { value: '2026-02-23' } })
    fireEvent.change(screen.getByLabelText('Start time'), { target: { value: '10:00' } })
    fireEvent.change(screen.getByLabelText('End date'), { target: { value: '2026-02-23' } })
    fireEvent.change(screen.getByLabelText('End time'), { target: { value: '11:00' } })

    fireEvent.click(screen.getByRole('button', { name: 'Create booking' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Confirm create booking' }))

    await waitFor(() => {
      expect(screen.getByText('Booking overlaps with an existing booking.')).toBeInTheDocument()
    })
  })

  it('shows validation error when start is not before end', async () => {
    authState.user = { id: 'o1', name: 'Owner', role: 'owner' }

    renderPage()

    fireEvent.change(await screen.findByLabelText('Start date'), { target: { value: '2026-02-23' } })
    fireEvent.change(screen.getByLabelText('Start time'), { target: { value: '11:00' } })
    fireEvent.change(screen.getByLabelText('End date'), { target: { value: '2026-02-23' } })
    fireEvent.change(screen.getByLabelText('End time'), { target: { value: '10:00' } })

    fireEvent.click(screen.getByRole('button', { name: 'Create booking' }))

    expect(await screen.findByText('Start time must be before end time')).toBeInTheDocument()
  })

  it('shows backend permission error message when create is forbidden', async () => {
    authState.user = { id: 'o1', name: 'Owner', role: 'owner' }
    vi.spyOn(api, 'createBooking').mockRejectedValue(
      new ApiError(403, 'FORBIDDEN', 'You are not allowed to create bookings.'),
    )

    renderPage()

    fireEvent.change(await screen.findByLabelText('Start date'), { target: { value: '2026-02-23' } })
    fireEvent.change(screen.getByLabelText('Start time'), { target: { value: '10:00' } })
    fireEvent.change(screen.getByLabelText('End date'), { target: { value: '2026-02-23' } })
    fireEvent.change(screen.getByLabelText('End time'), { target: { value: '11:00' } })

    fireEvent.click(screen.getByRole('button', { name: 'Create booking' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Confirm create booking' }))

    await waitFor(() => {
      expect(screen.getByText('You are not allowed to create bookings.')).toBeInTheDocument()
    })
  })

  it('disables delete action for user on another user booking', async () => {
    authState.user = { id: 'u2', name: 'Regular User', role: 'user' }
    vi.spyOn(api, 'listBookings').mockResolvedValue([
      {
        id: 'b1',
        userId: 'u1',
        userName: 'Owner User',
        startTime: '2026-02-23T10:00:00Z',
        endTime: '2026-02-23T11:00:00Z',
        createdAt: '2026-02-23T09:00:00Z',
      },
    ])

    renderPage()

    expect((await screen.findAllByText('Owner User')).length).toBeGreaterThan(0)
    expect(screen.getAllByText('No permission').length).toBeGreaterThan(0)
  })
})
