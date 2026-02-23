import type { ReactNode } from 'react'
import { Button } from './button'

type ConfirmVariant = 'default' | 'destructive' | 'success'

interface ConfirmDialogProps {
  open: boolean
  title?: string
  description?: string
  confirmLabel?: string
  confirmVariant?: ConfirmVariant
  cancelLabel?: string
  onConfirm: () => void
  onCancel: () => void
  children?: ReactNode
}

export function ConfirmDialog({
  open,
  title = 'Confirm deletion',
  description = 'Are you sure you want to delete this item?',
  confirmLabel = 'Delete',
  confirmVariant = 'destructive',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
  children,
}: ConfirmDialogProps) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/55 px-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-xl border border-white/45 bg-white/80 p-4 shadow-xl backdrop-blur-xl dark:border-white/15 dark:bg-slate-900/70">
        <h3 className="text-lg font-semibold">{title}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        {children ? <div className="mt-2 text-sm text-muted-foreground">{children}</div> : null}
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="outline" onClick={onCancel}>{cancelLabel}</Button>
          <Button variant={confirmVariant} onClick={onConfirm}>{confirmLabel}</Button>
        </div>
      </div>
    </div>
  )
}
