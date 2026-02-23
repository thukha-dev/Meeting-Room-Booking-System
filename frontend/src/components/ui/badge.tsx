import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'

export function Badge({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border border-white/60 bg-white/62 px-2.5 py-0.5 text-xs font-semibold text-secondary-foreground backdrop-blur-md dark:border-white/20 dark:bg-slate-900/35',
        className,
      )}
      {...props}
    />
  )
}
