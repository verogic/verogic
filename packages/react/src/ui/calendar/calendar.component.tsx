import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState, type ComponentProps } from 'react'
import { DayPicker, type Matcher } from 'react-day-picker'
import { buttonVariants } from '../button'
import { cn } from '../../class-names'

/** The marks of a day-log calendar, which {@link Calendar} and {@link DatePicker} share. */
export interface CalendarMarks {
  /** Fills today with the product colour, so it stands out; a picked day that is not today gets a ring. */
  highlightToday?: boolean
  /** Days drawn in a faded product colour, such as the days that have records. Pass the days of the shown months. */
  markedDays?:     readonly Date[]
  /** No day after today can be picked, and the calendar does not go past this month. */
  disableFuture?:  boolean
}

/** Props of {@link Calendar}: the props of react-day-picker's DayPicker, and the {@link CalendarMarks}. */
export type CalendarProps = ComponentProps<typeof DayPicker> & CalendarMarks

/** The ring of a picked day that is not today, when today is filled. */
const PICKED_RING = '[&:not([data-today])>button]:bg-transparent [&:not([data-today])>button]:text-foreground [&:not([data-today])>button]:ring-2 [&:not([data-today])>button]:ring-primary [&:not([data-today])>button]:ring-inset'

/**
 * The days that cannot be picked: the caller's, and every day after today when the future is off.
 *
 * @param disabled - The caller's days.
 * @param after - Today, when the future is off.
 * @returns The days for DayPicker.
 */
function disabledDays (disabled: Matcher | Matcher[] | undefined, after: Date | undefined): Matcher | Matcher[] | undefined {
  if (after === undefined) return disabled
  if (disabled === undefined) return { after }

  return [{ after }, ...(Array.isArray(disabled) ? disabled : [disabled])]
}

/**
 * The shadcn/ui Calendar: a month grid to pick a day, several days or a range, built on react-day-picker. Pass
 * `locale` (from `react-day-picker/locale`) for the month and weekday names, and `disabled` or `endMonth` to limit
 * the days. For a day log, `highlightToday` fills today with the product colour, `markedDays` tints the days that
 * have records, and `disableFuture` turns off every day after today.
 *
 * @param props - Any DayPicker props, such as `mode`, `selected`, `onSelect`, `locale` and `disabled`, and the
 *   {@link CalendarMarks}.
 * @returns The calendar.
 */
export function Calendar ({ className, classNames, showOutsideDays = true, highlightToday = false, markedDays, disableFuture = false, ...props }: CalendarProps) {
  const navButton = cn(buttonVariants({ variant: 'ghost', size: 'icon-sm' }), 'size-8 aria-disabled:pointer-events-none aria-disabled:opacity-40')
  const [now] = useState(() => new Date())
  const today = props.today ?? now
  const marks = markedDays === undefined ? props.modifiers : { ...props.modifiers, marked: [...markedDays] }

  return (
    <DayPicker
      data-slot='calendar'
      showOutsideDays={showOutsideDays}
      className={cn('w-fit p-3 text-sm', className)}
      classNames={{
        months:          'relative flex flex-col gap-4 sm:flex-row',
        month:           'flex flex-col gap-3',
        nav:             'absolute inset-x-0 top-0 flex items-center justify-between',
        button_previous: navButton,
        button_next:     navButton,
        month_caption:   'flex h-8 items-center justify-center px-10',
        caption_label:   'text-sm font-medium',
        month_grid:      'border-collapse',
        weekdays:        'flex',
        weekday:         'w-9 text-center text-xs font-normal text-muted-foreground',
        week:            'mt-1 flex',
        day:             'size-9 p-0 text-center',
        day_button:      cn(buttonVariants({ variant: 'ghost' }), 'size-9 p-0 font-normal tabular-nums'),
        selected:        cn('[&>button]:bg-primary [&>button]:text-primary-foreground [&>button]:before:hidden', highlightToday && PICKED_RING),
        today:           highlightToday
          ? '[&>button]:bg-primary! [&>button]:font-semibold [&>button]:text-primary-foreground!'
          : '[&>button]:font-semibold [&>button]:text-brand-text',
        outside:      'text-muted-foreground/60 [&>button]:text-muted-foreground/60',
        disabled:     'opacity-40 [&>button]:pointer-events-none',
        range_middle: '[&>button]:rounded-none [&>button]:bg-brand-soft [&>button]:text-foreground',
        range_start:  '[&>button]:rounded-e-none',
        range_end:    '[&>button]:rounded-s-none',
        hidden:       'invisible',
        ...classNames,
      }}
      components={{ Chevron: CalendarChevron }}
      {...props}
      modifiers={marks}
      modifiersClassNames={markedDays === undefined ? props.modifiersClassNames : { marked: '[&:not([data-selected])>button]:bg-brand-soft [&:not([data-selected])>button]:text-brand-text', ...props.modifiersClassNames }}
      disabled={disabledDays(props.disabled, disableFuture ? today : undefined)}
      endMonth={disableFuture ? props.endMonth ?? today : props.endMonth}
    />
  )
}

/**
 * The arrow of the month buttons.
 *
 * @param props - The `orientation` DayPicker gives.
 * @returns A left or right chevron.
 */
function CalendarChevron ({ orientation }: { orientation?: 'up' | 'down' | 'left' | 'right' }) {
  return orientation === 'left' ? <ChevronLeft className='size-4 rtl:rotate-180' /> : <ChevronRight className='size-4 rtl:rotate-180' />
}
