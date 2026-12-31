import { clockTicks } from './clock-ticks.algorithm'

const at = (day: number, hour: number, minute = 0): number => new Date(2026, 11, day, hour, minute).getTime()

describe('clockTicks', () => {
  it('gives round clock times inside the window', () => {
    expect(clockTicks(at(26, 8, 7), at(26, 10, 7), 5)).toEqual([at(26, 8, 30), at(26, 9), at(26, 9, 30), at(26, 10)])
    expect(clockTicks(at(26, 8), at(26, 10), 3)).toEqual([at(26, 8), at(26, 9), at(26, 10)])
  })

  it('starts again at midnight, and counts days in a long window', () => {
    expect(clockTicks(at(26, 14), at(27, 14), 7)).toEqual([at(26, 18), at(27, 0), at(27, 6), at(27, 12)])
    const month = clockTicks(at(1, 12), at(31, 12), 7)

    expect(month.length).toBeLessThanOrEqual(7)
    expect(month.every((time) => new Date(time).getHours() === 0)).toBe(true)
  })
})
