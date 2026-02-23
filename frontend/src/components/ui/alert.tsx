import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'

export function Alert({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-md border border-destructive/35 bg-destructive/15 p-3 text-sm text-destructive backdrop-blur-md',
        className,
      )}
      {...props}
    />
  )
}
