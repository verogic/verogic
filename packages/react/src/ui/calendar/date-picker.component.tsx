import { CalendarDays } from 'lucide-react'
import { useState } from 'react'
import type { Matcher } from 'react-day-picker'
import { Button } from '../button'
import { useFieldControl } from '../field'
import { Popover, PopoverContent, PopoverTrigger } from '../overlay'
import { cn } from '../../class-names'
import { Calendar, type CalendarMarks, type CalendarProps } from './calendar.component'

/** Props of {@link DatePicker}. */
export interface DatePickerProps extends CalendarMarks {
  /** The chosen day, or undefined when none is chosen. */
  'value'?:         Date
  /** Called with the day people pick, or undefined when they pick the chosen day again. */
  'onValueChange'?: (value: Date | undefined) => void
  /** The text of the button while no day is chosen. Default "Pick a date". */
  'placeholder'?:   string
  /** The BCP 47 locale of the button text, such as `pt-BR`. Default: the browser's. */
  'formatLocale'?:  string
  /** The days that cannot be picked, such as `{ after: new Date() }`. */
  'disabled'?:      Matcher | Matcher[]
  /** The DayPicker locale, from `react-day-picker/locale`, for the month and weekday names. */
  'locale'?:        CalendarProps['locale']
  /** Called with the first day of the month the calendar shows, such as to read the `markedDays` of that month. */
  'onMonthChange'?: (month: Date) => void
  /** The first day of the week, 0 for Sunday and 1 for Monday. Default: from `locale`. */
  'weekStartsOn'?:  0 | 1 | 2 | 3 | 4 | 5 | 6
  'aria-label'?:    string
  'className'?:     string
}

/**
 * A button that shows the chosen day and opens a {@link Calendar} in a popover to pick another. The popover closes
 * when a day is picked. Inside a {@link Field} the button takes the field's id, description and invalid state.
 *
 * @param props - `value`, `onValueChange`, `placeholder`, `formatLocale`, `disabled`, `locale`, `onMonthChange`,
 *   `weekStartsOn`, an `aria-label`, and the {@link CalendarMarks}: `highlightToday`, `markedDays` and `disableFuture`.
 * @returns The date picker.
 */
export function DatePicker ({ value, onValueChange, placeholder = 'Pick a date', formatLocale, disabled, locale, onMonthChange, weekStartsOn, highlightToday, markedDays, disableFuture, 'aria-label': label, className }: DatePickerProps) {
  const [open, setOpen] = useState(false)
  const control = useFieldControl()
  const text = value ? new Intl.DateTimeFormat(formatLocale, { dateStyle: 'medium' }).format(value) : placeholder

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant='outline' data-slot='date-picker' aria-label={label} className={cn('w-full justify-start font-normal', !value && 'text-muted-foreground', className)} {...control}>
          <CalendarDays />
          {text}
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-auto p-0' align='start'>
        <Calendar
          mode='single'
          selected={value}
          defaultMonth={value}
          disabled={disabled}
          locale={locale}
          weekStartsOn={weekStartsOn}
          highlightToday={highlightToday}
          markedDays={markedDays}
          disableFuture={disableFuture}
          onMonthChange={onMonthChange}
          onSelect={(day) => { onValueChange?.(day); setOpen(false) }}
        />
      </PopoverContent>
    </Popover>
  )
}
