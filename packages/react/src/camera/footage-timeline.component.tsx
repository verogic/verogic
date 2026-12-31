import { type KeyboardEvent, type PointerEvent, useRef } from 'react'
import { cn } from '../class-names'
import { timelineBox } from '../desktop'
import { formatClockTime } from '../timecode'
import { clockTicks } from './clock-ticks.algorithm'

/** A stretch of time with footage. */
export interface FootageSpan {
  /** The start: a date, or milliseconds since the epoch. */
  start:      number | Date
  /** The end. */
  end:        number | Date
  /** True for footage that the person protected from deletion. It has the warning colour. */
  protected?: boolean
}

/** A stretch of the footage in which something moved or was loud. */
export interface FootageMoment {
  /** The start: a date, or milliseconds since the epoch. */
  start: number | Date
  /** The end. */
  end:   number | Date
  /** `motion` fills the upper lane of the track, and `sound` the lower lane, each in its own colour. */
  kind:  'motion' | 'sound'
}

/** A range of the footage that the person selects, such as a clip to export. */
export interface FootageSelection {
  /** The start: a date, or milliseconds since the epoch. */
  start: number | Date
  /** The end. */
  end:   number | Date
}

/** The words of the legend above the track. A word that is not there has no entry in the legend. */
export interface FootageLegend {
  footage?:   string
  motion?:    string
  sound?:     string
  protected?: string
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
  label?:             string
  /** The start of the window, such as 48 hours ago. */
  from:               number | Date
  /** The end of the window, such as now. */
  to:                 number | Date
  /** The stretches of time that have footage. The rest of the track is empty. */
  spans:              readonly FootageSpan[]
  /** The event marks above the track. */
  events?:            readonly FootageEvent[]
  /** The stretches with motion or sound, in their own colour on the footage. */
  moments?:           readonly FootageMoment[]
  /** The words of a legend for the colours. Without it there is no legend. */
  legend?:            FootageLegend
  /** The selected range. It has a frame with a handle at each end. */
  selection?:         FootageSelection
  /** The names of the two handles for assistive technology. Default "Start of the clip" and "End of the clip". */
  selectionLabels?:   { start: string, end: string }
  /** Called with the new range while the person moves a handle. Without it the range cannot change. */
  onSelectionChange?: (selection: { start: Date, end: Date }) => void
  /** Called with the moment of the handle when a move ends, such as to show the picture there. */
  onSelectionCommit?: (moment: Date) => void
  /** The moment the player shows. */
  position:           number | Date
  /** Called with the new moment while the person drags, clicks the track, uses the keys or picks an event. */
  onPositionChange:   (position: Date) => void
  /** Called with the moment when a drag ends. Load the footage here when a load is slow. */
  onPositionCommit?:  (position: Date) => void
  /** Called with the event that the person picks, after the position moved to it. */
  onEventSelect?:     (event: FootageEvent) => void
  /** How far an arrow key moves, in seconds. Page Up and Page Down move ten times as far. Default 10. */
  step?:              number
  /** The most ruler ticks. They are at round clock times. Default 7. */
  tickCount?:         number
  /** Turns a moment into the text of a ruler tick. Default: the 24-hour clock time, such as 09:30. */
  formatTime?:        (time: Date) => string
  className?:         string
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

/** The colour of each kind of stretch. */
const COLOURS = { footage: 'bg-brand/35', motion: 'bg-chart-2', sound: 'bg-chart-1', protected: 'bg-warning' } as const
/** The order of the legend. */
const LEGEND = ['footage', 'motion', 'sound', 'protected'] as const

/**
 * Gives how far a key moves a slider.
 *
 * @param key - The name of the key.
 * @param step - The move of an arrow key.
 * @returns The move, or undefined for a key that moves nothing.
 */
function keyMove (key: string, step: number): number | undefined {
  const moves: Record<string, number> = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step, PageUp: step * 10, PageDown: -step * 10, Home: -Infinity, End: Infinity }

  return moves[key]
}

/**
 * The timeline of recorded footage with a scrubber: a track that shows where footage exists, with the motion and the
 * sound in lanes of their own colour and a line under protected footage, event marks above it, a ruler with round clock
 * times under it and a playhead with its time. The track is a slider: a click or a drag moves the playhead, and so do
 * the arrow keys, Page Up, Page Down, Home and End. An event mark is a button that moves the playhead to its moment.
 * A selection has a frame with two handles, which are sliders too.
 *
 * @param props - The window, the spans, the moments, the events, the position, the selection, their handlers, the step
 * and the ruler options.
 * @returns The timeline.
 */
export function FootageTimeline ({ label = 'Footage', from, to, spans, events = [], moments = [], legend, selection, selectionLabels = { start: 'Start of the clip', end: 'End of the clip' }, onSelectionChange, onSelectionCommit, position, onPositionChange, onPositionCommit, onEventSelect, step = 10, tickCount = 7, formatTime, className }: FootageTimelineProps) {
  const start = millis(from)
  const duration = Math.max(0, (millis(to) - start) / 1000)
  const seconds = Math.min(duration, Math.max(0, (millis(position) - start) / 1000))
  const draggingRef = useRef(false)
  const ticks = clockTicks(start, start + duration * 1000, tickCount)
  const tickText = (offset: number): string => formatTime ? formatTime(new Date(start + offset * 1000)) : formatClockTime(new Date(start), offset)
  const moment = (offset: number): Date => new Date(start + Math.min(duration, Math.max(0, offset)) * 1000)
  const at = new Date(start + seconds * 1000)
  const secondText = (time: Date): string => `${formatClockTime(time, 0)}:${String(time.getSeconds()).padStart(2, '0')}`
  const percent = (time: number | Date): number => timelineBox(0, (millis(time) - start) / 1000, duration).width
  const ends = selection && { start: millis(selection.start), end: millis(selection.end) }
  const grabbedRef = useRef<'start' | 'end'>(undefined)
  const trackRef = useRef<HTMLDivElement>(null)

  function fromPointer (event: PointerEvent<HTMLDivElement>): Date | undefined {
    const box = trackRef.current?.getBoundingClientRect()

    return box === undefined || box.width <= 0 ? undefined : moment(((event.clientX - box.left) / box.width) * duration)
  }

  function onKeyDown (event: KeyboardEvent<HTMLDivElement>): void {
    const move = keyMove(event.key, step)
    if (move === undefined) return
    event.preventDefault()
    onPositionChange(moment(seconds + move))
  }

  /** Moves one end of the selection. The ends stay in the window and at least one second apart. */
  function moveEnd (side: 'start' | 'end', to: number): void {
    if (!ends) return
    const inWindow = Math.min(start + duration * 1000, Math.max(start, to))
    const next = side === 'start' ? { ...ends, start: Math.min(inWindow, ends.end - 1000) } : { ...ends, end: Math.max(inWindow, ends.start + 1000) }
    onSelectionChange?.({ start: new Date(next.start), end: new Date(next.end) })
  }

  return (
    <div data-slot='footage-timeline' className={cn('flex flex-col gap-1 text-xs', className)}>
      {legend
        ? (
            <ul data-slot='footage-legend' className='m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-muted-foreground'>
              {LEGEND.filter((kind) => legend[kind] !== undefined).map((kind) => (
                <li key={kind} className='flex items-center gap-1.5'>
                  <span aria-hidden='true' className={cn('size-2.5 rounded-[3px]', COLOURS[kind])} />
                  {legend[kind]}
                </li>
              ))}
            </ul>
          )
        : null}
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
        <span aria-hidden='true' data-slot='footage-time' className='pointer-events-none absolute bottom-0 rounded-sm bg-foreground px-1.5 py-0.5 text-background tabular-nums' style={{ left: `${String(percent(at))}%`, transform: `translateX(-${String(percent(at))}%)` }}>{secondText(at)}</span>
      </div>
      <div ref={trackRef} className='relative h-14'>
        <div
          role='slider'
          tabIndex={0}
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(seconds)}
          aria-valuetext={secondText(at)}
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
          className='relative h-full cursor-pointer touch-none rounded-md bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background'
        >
          {ticks.map((tick) => <span key={tick} aria-hidden='true' className='absolute inset-y-0 w-px bg-border' style={{ left: `${String(percent(tick))}%` }} />)}
          {spans.map((span) => {
            const box = timelineBox((millis(span.start) - start) / 1000, (millis(span.end) - start) / 1000, duration)

            return (
              <span
                key={`${String(millis(span.start))}-${String(millis(span.end))}`}
                aria-hidden='true'
                data-slot='footage-span'
                data-protected={span.protected || undefined}
                className={cn('absolute inset-y-1.5 rounded-[3px]', COLOURS.footage, span.protected && 'border-0 border-b-4 border-solid border-warning')}
                style={{ left: `${String(box.left)}%`, width: `${String(box.width)}%` }}
              />
            )
          })}
          {moments.map((one) => {
            const box = timelineBox((millis(one.start) - start) / 1000, (millis(one.end) - start) / 1000, duration)

            return box.width === 0
              ? null
              : (
                  <span
                    key={`${one.kind}-${String(millis(one.start))}`}
                    aria-hidden='true'
                    data-slot='footage-moment'
                    data-kind={one.kind}
                    className={cn('absolute min-w-0.5 rounded-[2px]', COLOURS[one.kind], one.kind === 'motion' ? 'top-2.5 h-3.5' : 'bottom-3 h-3')}
                    style={{ left: `${String(box.left)}%`, width: `${String(box.width)}%` }}
                  />
                )
          })}
          <span aria-hidden='true' data-slot='footage-playhead' className='pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-foreground' style={{ left: `${String(timelineBox(0, seconds, duration).width)}%` }}>
            <span className='absolute -top-1 left-1/2 size-2.5 -translate-x-1/2 rounded-full bg-foreground' />
          </span>
        </div>
        {ends && ends.end > start && ends.start < start + duration * 1000
          ? (
              <>
                <span aria-hidden='true' data-slot='footage-selection' className='pointer-events-none absolute inset-y-0 border-0 border-y-2 border-solid border-foreground bg-foreground/10' style={{ left: `${String(percent(ends.start))}%`, width: `${String(percent(ends.end) - percent(ends.start))}%` }} />
                {(['start', 'end'] as const).map((side) => ends[side] < start || ends[side] > start + duration * 1000
                  ? null
                  : (
                      <div
                        key={side}
                        role='slider'
                        tabIndex={0}
                        aria-label={selectionLabels[side]}
                        aria-valuemin={0}
                        aria-valuemax={Math.round(duration)}
                        aria-valuenow={Math.round((ends[side] - start) / 1000)}
                        aria-valuetext={secondText(new Date(ends[side]))}
                        onKeyDown={(event) => {
                          const move = keyMove(event.key, 1)
                          if (move === undefined) return
                          event.preventDefault()
                          moveEnd(side, ends[side] + move * 1000)
                        }}
                        onPointerDown={(event) => {
                          grabbedRef.current = side
                          event.currentTarget.setPointerCapture?.(event.pointerId)
                        }}
                        onPointerMove={(event) => {
                          const next = grabbedRef.current === side ? fromPointer(event) : undefined
                          if (next) moveEnd(side, next.getTime())
                        }}
                        onPointerUp={() => {
                          if (grabbedRef.current !== side) return
                          grabbedRef.current = undefined
                          onSelectionCommit?.(new Date(ends[side]))
                        }}
                        className={cn('absolute -inset-y-1 grid w-4 cursor-ew-resize touch-none place-items-center rounded-sm bg-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background', side === 'start' && '-translate-x-full')}
                        style={{ left: `${String(percent(ends[side]))}%` }}
                      >
                        <span aria-hidden='true' className='h-4 w-0.5 rounded-full bg-background' />
                      </div>
                    ))}
              </>
            )
          : null}
      </div>
      <div aria-hidden='true' className='relative h-4 text-muted-foreground tabular-nums'>
        {ticks.map((tick) => {
          const left = percent(tick)

          return <span key={tick} className={cn('absolute whitespace-nowrap', left > 96 ? '-translate-x-full' : left >= 4 && '-translate-x-1/2')} style={{ left: `${String(left)}%` }}>{tickText((tick - start) / 1000)}</span>
        })}
      </div>
    </div>
  )
}
