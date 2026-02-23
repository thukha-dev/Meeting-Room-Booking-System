import { Clock3 } from 'lucide-react'
import { Button } from './button'
import { Input } from './input'
import { Popover, PopoverContent, PopoverTrigger } from './popover'

interface TimePickerProps {
  value: string
  onChange: (value: string) => void
  ariaLabel?: string
}

export function TimePicker({ value, onChange, ariaLabel = 'Time' }: TimePickerProps) {
  return (
    <div className="space-y-1">
      <input
        aria-label={ariaLabel}
        className="sr-only"
        type="time"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      <Popover>
        <PopoverTrigger asChild>
          <Button
            className="w-full justify-between border-slate-300/85 bg-white/70 dark:border-white/20 dark:bg-slate-900/30"
            type="button"
            variant="outline"
          >
            <span>{value || 'Pick exact time'}</span>
            <Clock3 size={16} className="opacity-70" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-56 p-3">
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">Choose any minute</p>
            <Input
              type="time"
              step={60}
              value={value}
              onChange={(event) => onChange(event.target.value)}
            />
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
