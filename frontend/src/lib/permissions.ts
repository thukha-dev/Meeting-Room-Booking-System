import type { AuthUser, Booking } from '../types/api'

export function canCreateBooking(role: AuthUser['role']) {
  return role === 'owner' || role === 'user'
}

export function canDeleteBooking(booking: Booking, actor: AuthUser) {
  if (actor.role === 'owner' || actor.role === 'admin') return true
  return booking.userId === actor.id
}

export function canAccessUsers(role: AuthUser['role']) {
  return role === 'admin'
}

export function canAccessReports(role: AuthUser['role']) {
  return role === 'owner' || role === 'admin'
}
