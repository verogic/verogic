/** A point of a chart line, in pixels. Null is a gap: the line stops before it and starts again after it. */
export type ChartPixel = { x: number, y: number } | null

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

/** The steps a time axis may use, in milliseconds, from five minutes to thirty days. */
const TIME_STEPS: readonly number[] = [5 * MINUTE, 15 * MINUTE, 30 * MINUTE, HOUR, 2 * HOUR, 3 * HOUR, 6 * HOUR, 12 * HOUR, DAY, 2 * DAY, 7 * DAY, 14 * DAY, 30 * DAY]

/**
 * Gives round tick values that cover a range, such as 0, 500, 1000, 1500 for 80 to 1420. The step is 1, 2 or 5
 * times a power of ten.
 *
 * @param min - The lowest value to cover.
 * @param max - The highest value to cover.
 * @param count - About how many ticks. Default 5.
 * @returns The tick values, lowest first. The first is at or below `min` and the last at or above `max`.
 */
export function niceTicks (min: number, max: number, count = 5): number[] {
  const low = Math.min(min, max)
  const high = low === Math.max(min, max) ? low + 1 : Math.max(min, max)
  const raw = (high - low) / Math.max(1, count - 1)
  const magnitude = 10 ** Math.floor(Math.log10(raw))
  const step = ([1, 2, 5, 10].find((factor) => factor * magnitude >= raw) ?? 10) * magnitude
  const decimals = Math.max(0, -Math.floor(Math.log10(step)))
  const first = Math.floor(low / step)
  const last = Math.ceil(high / step)

  return Array.from({ length: last - first + 1 }, (_, index) => Number(((first + index) * step).toFixed(decimals)))
}

/**
 * Gives the tick times of a time axis, on round clock times in the local time zone: full hours for a day, midnights
 * for a week or a month.
 *
 * @param from - The start of the axis, in milliseconds since the epoch.
 * @param to - The end of the axis, in milliseconds since the epoch.
 * @param max - The most ticks to give. Default 6.
 * @returns The tick times, in milliseconds since the epoch, oldest first. Empty when `to` is not after `from`.
 */
export function timeTicks (from: number, to: number, max = 6): number[] {
  if (to <= from) return []
  const step = TIME_STEPS.find((candidate) => (to - from) / candidate <= max) ?? 30 * DAY
  const cursor = new Date(from)
  cursor.setHours(0, 0, 0, 0)
  const ticks: number[] = []
  while (cursor.getTime() <= to) {
    if (cursor.getTime() >= from) ticks.push(cursor.getTime())
    // Whole days go by the calendar, so a day with a clock change still ticks at midnight.
    if (step >= DAY) cursor.setDate(cursor.getDate() + step / DAY)
    else cursor.setTime(cursor.getTime() + step)
  }

  return ticks
}

/**
 * Builds the SVG path of a chart line. A null point makes a gap, for a time with no reading.
 *
 * @param points - The points, in pixels, oldest first.
 * @returns The `d` attribute of the path, or an empty string without points.
 */
export function linePath (points: readonly ChartPixel[]): string {
  let pen = false
  const parts: string[] = []
  for (const point of points) {
    if (point) parts.push(`${pen ? 'L' : 'M'}${point.x.toFixed(1)},${point.y.toFixed(1)}`)
    pen = point !== null
  }

  return parts.join(' ')
}

/**
 * Builds the SVG path of the area under a chart line, down to a base line. Each run of points between two gaps is
 * its own closed shape.
 *
 * @param points - The points, in pixels, oldest first.
 * @param base - The y position of the base line, in pixels.
 * @returns The `d` attribute of the path, or an empty string without points.
 */
export function areaPath (points: readonly ChartPixel[], base: number): string {
  const runs: { x: number, y: number }[][] = []
  let run: { x: number, y: number }[] = []
  for (const point of [...points, null]) {
    if (point) run.push(point)
    else if (run.length > 0) {
      runs.push(run)
      run = []
    }
  }

  return runs
    .map((shape) => `${linePath(shape)} L${(shape.at(-1)?.x ?? 0).toFixed(1)},${base.toFixed(1)} L${(shape[0]?.x ?? 0).toFixed(1)},${base.toFixed(1)} Z`)
    .join(' ')
}

/**
 * Finds the value in a sorted list that is nearest to a target.
 *
 * @param sorted - The values, lowest first.
 * @param target - The value to look for.
 * @returns The nearest value, or undefined for an empty list.
 */
export function nearestValue (sorted: readonly number[], target: number): number | undefined {
  let best: number | undefined
  for (const value of sorted) {
    if (best === undefined || Math.abs(value - target) < Math.abs(best - target)) best = value
    else break
  }

  return best
}
