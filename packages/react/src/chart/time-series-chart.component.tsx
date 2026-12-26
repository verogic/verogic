import { type KeyboardEvent, type PointerEvent, type ReactNode, useMemo, useState } from 'react'
import { cn } from '../class-names'
import type { Hue } from '../tokens'
import { areaPath, linePath, nearestValue, niceTicks, timeTicks } from './chart-scale.algorithm'
import { useElementWidth } from './element-width.hook'

/** One reading of a {@link ChartSeries}. */
export interface ChartPoint {
  /** When the value was read: a date, or milliseconds since the epoch. */
  time:  number | Date
  /** The value, or null for a time with no reading, which leaves a gap in the line. */
  value: number | null
}

/** One line of a {@link TimeSeriesChart}. */
export interface ChartSeries {
  /** The name of the line, such as "Solar". It shows in the legend and in the readout. */
  name:   string
  /** The readings, oldest first. */
  points: readonly ChartPoint[]
  /** The family hue of the line. Default: the chart colours of the theme, in order. */
  hue?:   Hue
  /** Fills the area under the line with a soft tint. */
  area?:  boolean
}

/** Props of {@link TimeSeriesChart}. */
export interface TimeSeriesChartProps {
  /** What the chart shows, such as "Solar power today". It names the chart for assistive technology. */
  label:        string
  /** The lines. */
  series:       readonly ChartSeries[]
  /** The start of the time axis. Default: the first reading. Give it to show a whole day, week or month. */
  from?:        number | Date
  /** The end of the time axis. Default: the last reading. */
  to?:          number | Date
  /** The unit of the values, such as "kW". It shows after the values of the readout and at the top of the value axis. */
  unit?:        string
  /** The lowest value of the value axis. Default: zero, or the lowest reading when that is below zero. */
  yMin?:        number
  /** The highest value of the value axis. Default: the highest reading. */
  yMax?:        number
  /** The height of the chart, in pixels. Default 240. */
  height?:      number
  /** Turns a tick time into its label. Default: the hour for an axis of up to 36 hours, else the day and the month. */
  formatTime?:  (time: Date) => string
  /** Turns a value into text, for the value axis and the readout. Default: the locale's number format. */
  formatValue?: (value: number) => string
  /** The locale of the default formats, such as `en-GB`. Default: the locale of the browser. */
  locale?:      string
  /** What shows when no line has a reading. Default "No data for this period.". */
  empty?:       ReactNode
  className?:   string
}

/** Space around the plot, in pixels: the value labels at the start and the time labels at the bottom. */
const MARGIN = { top: 12, end: 12, bottom: 24, start: 48 }

/** The axis is a day or less up to this span, in milliseconds, so its ticks show the hour. */
const HOURS_SPAN = 36 * 60 * 60 * 1000

/**
 * Gives the time of a point in milliseconds.
 *
 * @param time - The date or the milliseconds.
 * @returns The milliseconds since the epoch.
 */
function millis (time: number | Date): number {
  return typeof time === 'number' ? time : time.getTime()
}

/**
 * Gives the stroke colour of a line.
 *
 * @param series - The line.
 * @param index - Its place among the lines.
 * @returns A CSS colour from the tokens.
 */
function colourOf (series: ChartSeries, index: number): string {
  return series.hue ? `var(--color-${series.hue}-500)` : `var(--chart-${String((index % 5) + 1)})`
}

/**
 * A line chart over time, drawn in SVG, for a day, a week or a month: a value axis with round ticks, a time axis
 * on round clock times, one line for each series with gaps where a reading is missing, and a legend when there is
 * more than one line. The pointer or the arrow keys move a cursor, and a readout shows the time and each value
 * there. The chart fills the width of its container. The app chooses the period (for example with a
 * `SegmentedControl`) and gives `from` and `to`.
 *
 * @param props - The label, the lines, the axis limits, the unit, the height, the formats and the empty text.
 * @returns The chart.
 */
export function TimeSeriesChart ({ label, series, from, to, unit, yMin, yMax, height = 240, formatTime, formatValue, locale, empty = 'No data for this period.', className }: TimeSeriesChartProps) {
  const [ref, width] = useElementWidth<HTMLDivElement>(640)
  const [cursor, setCursor] = useState<number | null>(null)
  const model = useMemo(() => {
    const readings = series.flatMap((line) => line.points.filter((point) => point.value !== null))
    const times = [...new Set(series.flatMap((line) => line.points.map((point) => millis(point.time))))].sort((a, b) => a - b)
    const values = readings.map((point) => point.value as number)

    return { times, values, lookups: series.map((line) => new Map(line.points.map((point) => [millis(point.time), point.value]))) }
  }, [series])
  const start = from === undefined ? model.times[0] : millis(from)
  const end = to === undefined ? model.times.at(-1) : millis(to)

  if (start === undefined || end === undefined || end <= start || model.values.length === 0) {
    return (
      <div data-slot='time-series-chart' role='group' aria-label={label} style={{ height }} className={cn('grid place-items-center rounded-lg border border-dashed border-input text-[0.8125rem] text-muted-foreground', className)}>
        {empty}
      </div>
    )
  }

  const number = formatValue ?? ((value: number) => new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(value))
  const hourly = end - start <= HOURS_SPAN
  const tickLabel = formatTime ?? ((time: Date) => new Intl.DateTimeFormat(locale, hourly ? { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' } : { day: 'numeric', month: 'short' }).format(time))
  const yTicks = niceTicks(yMin ?? Math.min(0, ...model.values), yMax ?? Math.max(...model.values))
  const low = yTicks[0] ?? 0
  const high = yTicks.at(-1) ?? low + 1
  const plotWidth = Math.max(1, width - MARGIN.start - MARGIN.end)
  const plotHeight = Math.max(1, height - MARGIN.top - MARGIN.bottom)
  const x = (time: number): number => MARGIN.start + ((time - start) / (end - start)) * plotWidth
  const y = (value: number): number => MARGIN.top + plotHeight - ((value - low) / (high - low)) * plotHeight
  const visible = model.times.filter((time) => time >= start && time <= end)
  const cursorValues = cursor === null ? [] : series.map((line, index) => ({ line, index, value: model.lookups[index]?.get(cursor) }))

  const onPointerMove = (event: PointerEvent<SVGSVGElement>): void => {
    const box = event.currentTarget.getBoundingClientRect()
    const time = start + ((event.clientX - box.left - MARGIN.start) / plotWidth) * (end - start)
    setCursor(nearestValue(visible, time) ?? null)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, Home: -Infinity, End: Infinity }
    const move = moves[event.key]
    if (event.key === 'Escape') setCursor(null)
    if (move === undefined || visible.length === 0) return
    event.preventDefault()
    const index = cursor === null ? (move > 0 ? -1 : visible.length) : visible.indexOf(cursor)
    setCursor(visible[Math.min(visible.length - 1, Math.max(0, index + move))] ?? null)
  }

  return (
    <div data-slot='time-series-chart' className={cn('flex flex-col gap-2', className)}>
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- the chart takes the keyboard so that the arrow keys move its cursor; the readout below is a live region. */}
      <div
        ref={ref}
        role='group'
        aria-label={label}
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- see above.
        tabIndex={0}
        onKeyDown={onKeyDown}
        onBlur={() => { setCursor(null) }}
        className='relative rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring'
      >
        <svg width='100%' height={height} viewBox={`0 0 ${String(width)} ${String(height)}`} aria-hidden='true' className='block touch-pan-y text-xs' onPointerMove={onPointerMove} onPointerLeave={() => { setCursor(null) }}>
          {yTicks.map((tick) => (
            <g key={tick}>
              <line x1={MARGIN.start} x2={width - MARGIN.end} y1={y(tick)} y2={y(tick)} stroke='var(--border)' strokeWidth='1' />
              <text x={MARGIN.start - 8} y={y(tick)} textAnchor='end' dominantBaseline='middle' fill='var(--muted-foreground)' className='tabular-nums'>{number(tick)}</text>
            </g>
          ))}
          {timeTicks(start, end, Math.max(2, Math.floor(plotWidth / 90))).map((tick) => (
            <text key={tick} x={x(tick)} y={height - 6} textAnchor={x(tick) > width - MARGIN.end - 24 ? 'end' : 'middle'} fill='var(--muted-foreground)' className='tabular-nums'>{tickLabel(new Date(tick))}</text>
          ))}
          {series.map((line, index) => {
            const pixels = line.points.map((point) => point.value === null ? null : { x: x(millis(point.time)), y: y(point.value) })
            const base = y(Math.max(low, Math.min(high, 0)))

            return (
              <g key={line.name} data-series={line.name}>
                {line.area && <path d={areaPath(pixels, base)} fill={colourOf(line, index)} opacity='0.14' />}
                <path d={linePath(pixels)} fill='none' stroke={colourOf(line, index)} strokeWidth='2' strokeLinejoin='round' strokeLinecap='round' />
              </g>
            )
          })}
          {cursor !== null && (
            <g data-slot='chart-cursor'>
              <line x1={x(cursor)} x2={x(cursor)} y1={MARGIN.top} y2={MARGIN.top + plotHeight} stroke='var(--muted-foreground)' strokeWidth='1' strokeDasharray='3 3' />
              {cursorValues.map(({ line, index, value }) => value == null ? null : <circle key={line.name} cx={x(cursor)} cy={y(value)} r='4' fill={colourOf(line, index)} stroke='var(--background)' strokeWidth='2' />)}
            </g>
          )}
        </svg>
        <div
          role='status'
          data-slot='chart-readout'
          className={cn(
            'pointer-events-none absolute top-1 flex flex-col gap-0.5 rounded-md border bg-popover px-2.5 py-1.5 text-xs text-popover-foreground shadow-md',
            cursor === null && 'sr-only',
          )}
          style={cursor === null ? undefined : (x(cursor) > width / 2 ? { right: width - x(cursor) + 10 } : { left: x(cursor) + 10 })}
        >
          {cursor !== null && (
            <>
              <span className='font-medium'>{new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(cursor))}</span>
              {cursorValues.map(({ line, index, value }) => (
                <span key={line.name} className='flex items-center gap-1.5 tabular-nums'>
                  <span aria-hidden='true' className='size-2 rounded-full' style={{ backgroundColor: colourOf(line, index) }} />
                  {line.name}: {value == null ? '—' : `${number(value)}${unit ? ` ${unit}` : ''}`}
                </span>
              ))}
            </>
          )}
        </div>
        {unit && <span aria-hidden='true' className='pointer-events-none absolute start-0 top-0 text-xs text-muted-foreground'>{unit}</span>}
      </div>
      {series.length > 1 && (
        <ul data-slot='chart-legend' className='m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 ps-12 text-xs text-muted-foreground'>
          {series.map((line, index) => (
            <li key={line.name} className='flex items-center gap-1.5'>
              <span aria-hidden='true' className='h-0.5 w-3 rounded-full' style={{ backgroundColor: colourOf(line, index) }} />
              {line.name}
            </li>
          ))}
        </ul>
      )}
      <p className='sr-only'>
        {series.map((line) => {
          const values = line.points.map((point) => point.value).filter((value) => value !== null)
          if (values.length === 0) return `${line.name}: no readings. `

          return `${line.name}: lowest ${number(Math.min(...values))}, highest ${number(Math.max(...values))}, latest ${number(values.at(-1) ?? 0)}${unit ? ` ${unit}` : ''}. `
        })}
      </p>
    </div>
  )
}
