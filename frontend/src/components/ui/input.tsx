import type { InputHTMLAttributes } from 'react'
import { cn } from '../../lib/cn'

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        'h-10 w-full rounded-md border border-white/60 bg-white/58 px-3 text-sm text-foreground placeholder:text-muted-foreground outline-none ring-0 backdrop-blur-md transition focus:border-primary focus:bg-white/78 focus:shadow-[0_0_0_3px_hsl(var(--ring)/0.25)] disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-500/80 dark:bg-slate-900/75 dark:focus:bg-slate-900',
        className,
      )}
      {...props}
    />
  )
}
