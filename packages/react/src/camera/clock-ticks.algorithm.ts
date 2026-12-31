const MINUTE = 60_000
const HOUR = 60 * MINUTE
/** The spans between two ticks that a person reads easily, in milliseconds. */
const STEPS = [1, 2, 5, 10, 15, 30, 60, 120, 180, 360, 720, 1440].map((minutes) => minutes * MINUTE)

/**
 * Gives the round clock times in a window, such as 09:00, 09:30 and 10:00, for a ruler. The span between them is the
 * shortest one that needs no more than the wanted number of ticks. The times are round in the local time zone.
 *
 * @param from - The start of the window, in milliseconds since the epoch.
 * @param to - The end of the window.
 * @param count - The most ticks.
 * @returns The times, in milliseconds since the epoch, oldest first.
 */
export function clockTicks (from: number, to: number, count: number): number[] {
  const most = Math.max(2, count)
  const times = (step: number): number[] => {
    const found: number[] = []
    // Each day starts again at its own midnight, so the times stay round when the clocks change.
    for (const day = new Date(from); ;) {
      day.setHours(0, 0, 0, 0)
      const midnight = day.getTime()
      if (midnight > to) return found
      day.setDate(day.getDate() + 1)
      if (step > 24 * HOUR && Math.round(midnight / (24 * HOUR)) % (step / (24 * HOUR)) !== 0) continue
      const first = Math.max(0, Math.ceil((from - midnight) / step))
      for (let time = midnight + first * step; time <= to && time < day.getTime(); time += step) found.push(time)
    }
  }
  const step = STEPS.find((one) => (to - from) / one <= most - 1) ?? Math.ceil((to - from) / (24 * HOUR) / (most - 1)) * 24 * HOUR

  return times(step)
}
