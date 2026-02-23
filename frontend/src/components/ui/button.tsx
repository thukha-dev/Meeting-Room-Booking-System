import type { ButtonHTMLAttributes } from 'react'
import { cn } from '../../lib/cn'

type Variant = 'default' | 'secondary' | 'destructive' | 'outline' | 'success'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
}

const styles: Record<Variant, string> = {
  default: 'border border-primary/70 bg-primary/90 text-primary-foreground shadow-sm backdrop-blur-md hover:bg-primary',
  secondary: 'border border-white/50 bg-white/60 text-secondary-foreground backdrop-blur-md hover:bg-white/75 dark:border-white/20 dark:bg-slate-800/45 dark:hover:bg-slate-700/55',
  destructive: 'border border-red-400/40 bg-destructive/80 text-destructive-foreground backdrop-blur-md hover:bg-destructive/90',
  outline: 'border border-white/55 bg-white/52 text-foreground backdrop-blur-md hover:bg-white/70 dark:border-white/20 dark:bg-slate-900/30 dark:hover:bg-slate-900/45',
  success: 'border border-emerald-400/45 bg-emerald-600/90 text-white backdrop-blur-md hover:bg-emerald-600',
}

export function Button({ className, variant = 'default', ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        'inline-flex h-10 items-center justify-center rounded-md px-4 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60',
        styles[variant],
        className,
      )}
      {...props}
    />
  )
}
