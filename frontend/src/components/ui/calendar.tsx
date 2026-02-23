import { ChevronLeft, ChevronRight } from 'lucide-react'
import { DayPicker } from 'react-day-picker'
import type { ComponentProps } from 'react'
import 'react-day-picker/style.css'
import { cn } from '../../lib/cn'

export function Calendar({ className, classNames, showOutsideDays = true, ...props }: ComponentProps<typeof DayPicker>) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn('p-2', className)}
      classNames={{
        months: 'flex flex-col sm:flex-row gap-2',
        month: 'space-y-2',
        caption: 'flex items-center justify-between px-1 py-1',
        caption_label: 'text-sm font-semibold',
        nav: 'flex items-center gap-1',
        button_previous: 'inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-muted',
        button_next: 'inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-muted',
        month_grid: 'w-full border-collapse',
        weekdays: 'grid grid-cols-7',
        weekday: 'text-center text-xs text-muted-foreground font-medium',
        week: 'grid grid-cols-7',
        day: 'h-9 w-9 rounded-md text-sm hover:bg-muted',
        today: 'border border-primary text-primary',
        selected: 'bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground',
        outside: 'text-muted-foreground opacity-50',
        disabled: 'opacity-40',
        hidden: 'invisible',
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation, ...iconProps }) =>
          orientation === 'left' ? <ChevronLeft className="h-4 w-4" {...iconProps} /> : <ChevronRight className="h-4 w-4" {...iconProps} />,
      }}
      {...props}
    />
  )
}
