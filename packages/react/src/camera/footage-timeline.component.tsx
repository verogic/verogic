import { type KeyboardEvent, type PointerEvent, useRef } from 'react'
import { cn } from '../class-names'
import { timelineBox, timelineTicks } from '../desktop'
import { formatClockTime } from '../timecode'

/** A stretch of time with footage. */
export interface FootageSpan {
  /** The start: a date, or milliseconds since the epoch. */
  start:      number | Date
  /** The end. */
  end:        number | Date
  /** True for footage that the person protected from deletion. It has the warning colour. */
  protected?: boolean
}

/** Something that happened at one moment of the footage, such as motion or a ring at the door. */
export interface FootageEvent {
  /** The moment: a date, or milliseconds since the epoch. */
  time:  number | Date
  /** What happened, such as "Motion" or "Doorbell". */
  label: string
  /** `alert` draws the mark in the danger colour, for an event that needs attention. Default `neutral`. */
  tone?: 'neutral' | 'alert'
}

/** Props of {@link FootageTimeline}. */
export interface FootageTimelineProps {
  /** The name of the scrubber for assistive technology. Default "Footage". */
  label?:            string
  /** The start of the window, such as 48 hours ago. */
  from:              number | Date
  /** The end of the window, such as now. */
  to:                number | Date
  /** The stretches of time that have footage. The rest of the track is empty. */
  spans:             readonly FootageSpan[]
  /** The event marks above the track. */
  events?:           readonly FootageEvent[]
  /** The moment the player shows. */
  position:          number | Date
  /** Called with the new moment while the person drags, clicks the track, uses the keys or picks an event. */
  onPositionChange:  (position: Date) => void
  /** Called with the moment when a drag ends. Load the footage here when a load is slow. */
  onPositionCommit?: (position: Date) => void
  /** Called with the event that the person picks, after the position moved to it. */
  onEventSelect?:    (event: FootageEvent) => void
  /** How far an arrow key moves, in seconds. Page Up and Page Down move ten times as far. Default 10. */
  step?:             number
  /** How many ruler ticks. Default 7. */
  tickCount?:        number
  /** Turns a moment into the text of a ruler tick. Default: the 24-hour clock time, such as 09:30. */
  formatTime?:       (time: Date) => string
  className?:        string
}

/**
 * Gives a moment in milliseconds.
 *
 * @param time - The date or the milliseconds.
 * @returns The milliseconds since the epoch.
 */
function millis (time: number | Date): number {
  return typeof time === 'number' ? time : time.getTime()
}

/**
 * The timeline of recorded footage with a scrubber: a track that shows where footage exists (protected footage in
 * another colour), event marks above it, a ruler with clock times under it and a playhead. The track is a slider:
 * a click or a drag moves the playhead, and so do the arrow keys, Page Up, Page Down, Home and End. An event mark
 * is a button that moves the playhead to its moment.
 *
 * @param props - The window, the spans, the events, the position and its handlers, the step and the ruler options.
 * @returns The timeline.
 */
export function FootageTimeline ({ label = 'Footage', from, to, spans, events = [], position, onPositionChange, onPositionCommit, onEventSelect, step = 10, tickCount = 7, formatTime, className }: FootageTimelineProps) {
  const start = millis(from)
  const startsAt = new Date(start)
  const duration = Math.max(0, (millis(to) - start) / 1000)
  const seconds = Math.min(duration, Math.max(0, (millis(position) - start) / 1000))
  const draggingRef = useRef(false)
  const tickText = (offset: number): string => formatTime ? formatTime(new Date(start + offset * 1000)) : formatClockTime(startsAt, offset)
  const moment = (offset: number): Date => new Date(start + Math.min(duration, Math.max(0, offset)) * 1000)
  const at = new Date(start + seconds * 1000)
  const valueText = `${formatClockTime(at, 0)}:${String(at.getSeconds()).padStart(2, '0')}`

  function fromPointer (event: PointerEvent<HTMLDivElement>): Date | undefined {
    const box = event.currentTarget.getBoundingClientRect()

    return box.width <= 0 ? undefined : moment(((event.clientX - box.left) / box.width) * duration)
  }

  function onKeyDown (event: KeyboardEvent<HTMLDivElement>): void {
    const moves: Record<string, number> = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step, PageUp: step * 10, PageDown: -step * 10, Home: -Infinity, End: Infinity }
    const move = moves[event.key]
    if (move === undefined) return
    event.preventDefault()
    onPositionChange(moment(seconds + move))
  }

  return (
    <div data-slot='footage-timeline' className={cn('flex flex-col gap-1 text-xs', className)}>
      <div className='relative h-5'>
        {events.map((event) => {
          const offset = (millis(event.time) - start) / 1000
          if (offset < 0 || offset > duration) return null
          const name = `${event.label}, ${tickText(offset)}`

          return (
            <button
              key={`${String(millis(event.time))}-${event.label}`}
              type='button'
              aria-label={name}
              title={name}
              onClick={() => { onPositionChange(moment(offset)); onEventSelect?.(event) }}
              className='absolute top-0 grid size-5 -translate-x-1/2 cursor-pointer place-items-center rounded-full border-0 bg-transparent outline-none focus-visible:ring-2 focus-visible:ring-ring'
              style={{ left: `${String(timelineBox(0, offset, duration).width)}%` }}
            >
              <span aria-hidden='true' className={cn('size-2.5 rotate-45 rounded-[2px]', event.tone === 'alert' ? 'bg-destructive' : 'bg-brand')} />
            </button>
          )
        })}
      </div>
      <div
        role='slider'
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={Math.round(duration)}
        aria-valuenow={Math.round(seconds)}
        aria-valuetext={valueText}
        onKeyDown={onKeyDown}
        onPointerDown={(event) => {
          const next = fromPointer(event)
          if (!next) return
          draggingRef.current = true
          event.currentTarget.setPointerCapture?.(event.pointerId)
          onPositionChange(next)
        }}
        onPointerMove={(event) => {
          const next = draggingRef.current ? fromPointer(event) : undefined
          if (next) onPositionChange(next)
        }}
        onPointerUp={(event) => {
          if (!draggingRef.current) return
          draggingRef.current = false
          onPositionCommit?.(fromPointer(event) ?? at)
        }}
        className='relative h-8 cursor-pointer touch-none rounded-md bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background'
      >
        {spans.map((span) => {
          const box = timelineBox((millis(span.start) - start) / 1000, (millis(span.end) - start) / 1000, duration)

          return (
            <span
              key={`${String(millis(span.start))}-${String(millis(span.end))}`}
              aria-hidden='true'
              data-slot='footage-span'
              data-protected={span.protected || undefined}
              className={cn('absolute inset-y-1.5 rounded-[3px]', span.protected ? 'bg-warning' : 'bg-brand/70')}
              style={{ left: `${String(box.left)}%`, width: `${String(box.width)}%` }}
            />
          )
        })}
        <span aria-hidden='true' data-slot='footage-playhead' className='pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-foreground' style={{ left: `${String(timelineBox(0, seconds, duration).width)}%` }}>
          <span className='absolute -top-1 left-1/2 size-2.5 -translate-x-1/2 rounded-full bg-foreground' />
        </span>
      </div>
      <div aria-hidden='true' className='flex justify-between text-muted-foreground tabular-nums'>
        {[...new Set(timelineTicks(duration, tickCount))].map((tick) => <span key={tick}>{tickText(tick)}</span>)}
      </div>
    </div>
  )
}
