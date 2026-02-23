import { describe, expect, it } from 'vitest'
import { canAccessReports, canAccessUsers, canCreateBooking, canDeleteBooking } from '../permissions'

describe('permissions helpers', () => {
  it('enforces booking creation permissions by role', () => {
    expect(canCreateBooking('admin')).toBe(false)
    expect(canCreateBooking('owner')).toBe(true)
    expect(canCreateBooking('user')).toBe(true)
  })

  it('enforces users/reports access permissions by role', () => {
    expect(canAccessUsers('admin')).toBe(true)
    expect(canAccessUsers('owner')).toBe(false)
    expect(canAccessReports('admin')).toBe(true)
    expect(canAccessReports('owner')).toBe(true)
    expect(canAccessReports('user')).toBe(false)
  })

  it('allows delete only when role permits or booking owner matches', () => {
    const booking = {
      id: 'b1',
      userId: 'u1',
      userName: 'Alice',
      startTime: '2026-02-23T10:00:00Z',
      endTime: '2026-02-23T11:00:00Z',
      createdAt: '2026-02-23T09:30:00Z',
    }

    expect(canDeleteBooking(booking, { id: 'u1', name: 'Alice', role: 'user' })).toBe(true)
    expect(canDeleteBooking(booking, { id: 'u2', name: 'Bob', role: 'user' })).toBe(false)
    expect(canDeleteBooking(booking, { id: 'u2', name: 'Owner', role: 'owner' })).toBe(true)
    expect(canDeleteBooking(booking, { id: 'u2', name: 'Admin', role: 'admin' })).toBe(true)
  })
})
