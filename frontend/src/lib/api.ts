import type {
  ApiErrorResponse,
  AuthUser,
  Booking,
  BookingsByUserItem,
  DeleteUserResponse,
  LoginResponse,
  Role,
  UsageSummary,
  User,
} from '../types/api'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000/api/v1'

export class ApiError extends Error {
  status: number
  code: string
  details?: Record<string, unknown>

  constructor(status: number, code: string, message: string, details?: Record<string, unknown>) {
    super(message)
    this.status = status
    this.code = code
    this.details = details
  }
}

async function request<T>(
  path: string,
  init: RequestInit = {},
  token?: string,
): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  })

  if (!res.ok) {
    const payload = (await res.json().catch(() => null)) as ApiErrorResponse | null
    throw new ApiError(
      res.status,
      payload?.error?.code ?? 'UNKNOWN_ERROR',
      payload?.error?.message ?? 'Unexpected server error',
      payload?.error?.details,
    )
  }

  return (await res.json()) as T
}

export const api = {
  login(name: string, password: string) {
    return request<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ name, password }),
    })
  },
  me(token: string) {
    return request<AuthUser>('/auth/me', { method: 'GET' }, token)
  },
  listBookings(token: string) {
    return request<Booking[]>('/bookings', { method: 'GET' }, token)
  },
  createBooking(token: string, payload: { startTime: string; endTime: string }) {
    return request<Booking>('/bookings', { method: 'POST', body: JSON.stringify(payload) }, token)
  },
  deleteBooking(token: string, id: string) {
    return request<{ deletedBookingId: string }>(`/bookings/${id}`, { method: 'DELETE' }, token)
  },
  listUsers(token: string) {
    return request<User[]>('/users', { method: 'GET' }, token)
  },
  createUser(token: string, payload: { name: string; role: Role; password: string }) {
    return request<User>('/users', { method: 'POST', body: JSON.stringify(payload) }, token)
  },
  changeOwnPassword(token: string, payload: { currentPassword: string; newPassword: string }) {
    return request<{ updated: boolean }>('/users/me/password', { method: 'PATCH', body: JSON.stringify(payload) }, token)
  },
  resetUserPassword(token: string, id: string, payload: { newPassword: string }) {
    return request<{ updated: boolean }>(`/users/${id}/password`, { method: 'PATCH', body: JSON.stringify(payload) }, token)
  },
  updateUserRole(token: string, id: string, role: Role) {
    return request<User>(`/users/${id}/role`, { method: 'PATCH', body: JSON.stringify({ role }) }, token)
  },
  deleteUser(token: string, id: string) {
    return request<DeleteUserResponse>(`/users/${id}`, { method: 'DELETE' }, token)
  },
  bookingsByUser(token: string) {
    return request<BookingsByUserItem[]>('/reports/bookings-by-user', { method: 'GET' }, token)
  },
  usageSummary(token: string) {
    return request<UsageSummary>('/reports/usage-summary', { method: 'GET' }, token)
  },
}
