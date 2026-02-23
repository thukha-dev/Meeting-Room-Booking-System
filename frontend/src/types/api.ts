export type Role = 'admin' | 'owner' | 'user'

export interface AuthUser {
  id: string
  name: string
  role: Role
}

export interface LoginResponse {
  token: string
  user: AuthUser
}

export interface User {
  id: string
  name: string
  role: Role
  createdAt: string
}

export interface Booking {
  id: string
  userId: string
  userName: string
  startTime: string
  endTime: string
  createdAt: string
}

export interface DeleteUserResponse {
  deletedUserId: string
  deletedBookingsCount: number
  deletedUsersCount: number
}

export interface BookingsByUserItem {
  user: AuthUser
  bookings: Array<Pick<Booking, 'id' | 'startTime' | 'endTime' | 'createdAt'>>
}

export interface UsageSummary {
  totalBookings: number
  perUser: Array<{
    userId: string
    name: string
    role: Role
    bookingsCount: number
  }>
}

export interface ApiErrorResponse {
  error: {
    code: string
    message: string
    details?: Record<string, unknown>
  }
}
