import { CalendarIcon } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { Button } from './button'
import { Calendar } from './calendar'
import { Popover, PopoverContent, PopoverTrigger } from './popover'

interface DatePickerProps {
  value?: Date
  onChange: (value?: Date) => void
  placeholder?: string
  ariaLabel?: string
}

export function DatePicker({ value, onChange, placeholder = 'Pick a date', ariaLabel = 'Date' }: DatePickerProps) {
  return (
    <div className="space-y-1">
      <input
        aria-label={ariaLabel}
        className="sr-only"
        type="date"
        value={value ? format(value, 'yyyy-MM-dd') : ''}
        onChange={(event) => {
          if (!event.target.value) {
            onChange(undefined)
            return
          }
          onChange(parseISO(event.target.value))
        }}
      />
      <Popover>
        <PopoverTrigger asChild>
          <Button
            className="w-full justify-between border-slate-300/85 bg-white/70 dark:border-white/20 dark:bg-slate-900/30"
            variant="outline"
            type="button"
          >
            <span>{value ? format(value, 'PPP') : placeholder}</span>
            <CalendarIcon size={16} className="opacity-70" />
          </Button>
        </PopoverTrigger>
        <PopoverContent>
          <Calendar mode="single" selected={value} onSelect={onChange} />
        </PopoverContent>
      </Popover>
    </div>
  )
}
