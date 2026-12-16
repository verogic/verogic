import type { ComponentProps, ReactNode } from 'react'
import { cn } from '../../class-names'

/** The colour of a {@link TimelineItem} marker. */
export type TimelineTone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'info'

const DOT_TONE: Record<TimelineTone, string> = {
  neutral: 'bg-muted-foreground',
  brand:   'bg-brand',
  success: 'bg-success',
  warning: 'bg-warning',
  danger:  'bg-destructive',
  info:    'bg-info',
}

const ICON_TONE: Record<TimelineTone, string> = {
  neutral: 'bg-muted text-muted-foreground',
  brand:   'bg-brand-soft text-brand-text',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger:  'bg-destructive-soft text-destructive',
  info:    'bg-info-soft text-info',
}

/**
 * A vertical feed of events, newest or oldest first, such as the history of a record. A line joins the markers.
 * Put {@link TimelineItem} elements in it.
 *
 * @param props - Any `ol` props.
 * @returns The timeline.
 */
export function Timeline ({ className, ...props }: ComponentProps<'ol'>) {
  return <ol data-slot='timeline' className={cn('m-0 flex list-none flex-col p-0', className)} {...props} />
}

/** Props of {@link TimelineItem}. */
export interface TimelineItemProps extends Omit<ComponentProps<'li'>, 'title'> {
  /** What happened. */
  title:        ReactNode
  /** When it happened, as people read it, such as "2 h ago". */
  time?:        ReactNode
  /** The same time for machines, in ISO 8601, for the `time` element. */
  dateTime?:    string
  /** More detail under the title. */
  description?: ReactNode
  /** An icon in a circle as the marker. Without it the marker is a dot. */
  icon?:        ReactNode
  /** The colour of the marker. Default `neutral`. */
  tone?:        TimelineTone
}

/**
 * One event of a {@link Timeline}: a marker, the title, the time and an optional description.
 *
 * @param props - `title`, `time`, `dateTime`, `description`, `icon`, `tone` and any `li` props.
 * @returns The event.
 */
export function TimelineItem ({ title, time, dateTime, description, icon, tone = 'neutral', className, children, ...props }: TimelineItemProps) {
  return (
    <li data-slot='timeline-item' className={cn('group/timeline-item relative flex gap-3 pb-5 last:pb-0', className)} {...props}>
      {/* The line from this marker to the next one. The last item has none. */}
      <span aria-hidden='true' className='absolute start-3.5 top-7 bottom-0 w-px -translate-x-1/2 bg-border group-last/timeline-item:hidden rtl:translate-x-1/2' />
      <span aria-hidden='true' className='flex size-7 shrink-0 items-center justify-center'>
        {icon
          ? <span className={cn('flex size-7 items-center justify-center rounded-full [&_svg]:size-3.5', ICON_TONE[tone])}>{icon}</span>
          : <span className={cn('size-2.5 rounded-full ring-4 ring-background', DOT_TONE[tone])} />}
      </span>
      <div className='flex min-w-0 flex-1 flex-col gap-0.5 pt-1 text-sm'>
        <div className='flex flex-wrap items-baseline justify-between gap-x-3'>
          <span data-slot='timeline-title' className='font-medium text-foreground'>{title}</span>
          {time && <time dateTime={dateTime} className='text-xs text-muted-foreground tabular-nums'>{time}</time>}
        </div>
        {description && <p data-slot='timeline-description' className='m-0 text-[0.8125rem] text-muted-foreground'>{description}</p>}
        {children}
      </div>
    </li>
  )
}
