import type { Role } from '../types/api'

export function roleBadgeClass(role: Role): string {
  switch (role) {
    case 'admin':
      return 'border-red-400/60 bg-red-500/15 text-red-700 dark:border-red-500/70 dark:bg-red-500/20 dark:text-red-300'
    case 'owner':
      return 'border-amber-400/60 bg-amber-500/15 text-amber-700 dark:border-amber-500/70 dark:bg-amber-500/20 dark:text-amber-300'
    default:
      return 'border-emerald-400/60 bg-emerald-500/15 text-emerald-700 dark:border-emerald-500/70 dark:bg-emerald-500/20 dark:text-emerald-300'
  }
}
