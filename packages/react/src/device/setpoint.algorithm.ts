/**
 * Moves a target value by one step and keeps it on the step grid and inside its limits. The result has no more
 * decimals than the step, so 20.1 plus 0.1 is 20.2 and not 20.200000000000003.
 *
 * @param value - The value now.
 * @param direction - `1` for one step up, `-1` for one step down.
 * @param step - The size of a step. It must be above zero.
 * @param min - The lowest value.
 * @param max - The highest value.
 * @returns The next value.
 */
export function stepSetpoint (value: number, direction: 1 | -1, step: number, min: number, max: number): number {
  const decimals = (String(step).split('.', 2)[1] ?? '').length
  const next = Math.round((value + direction * step) / step) * step

  return Number(Math.min(max, Math.max(min, next)).toFixed(decimals))
}
