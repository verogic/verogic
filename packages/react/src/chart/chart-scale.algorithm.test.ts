import { areaPath, linePath, nearestValue, niceTicks, timeTicks } from './chart-scale.algorithm'

/**
 * Gives a local time in December 2026, in milliseconds.
 *
 * @param day - The day of the month.
 * @param hour - The hour.
 * @param minute - The minute.
 * @returns The milliseconds since the epoch.
 */
function at (day: number, hour = 0, minute = 0): number {
  return new Date(2026, 11, day, hour, minute).getTime()
}

describe('niceTicks', () => {
  it('covers the range with round steps', () => {
    expect(niceTicks(80, 1420)).toEqual([0, 500, 1000, 1500])
    expect(niceTicks(0, 3.2)).toEqual([0, 1, 2, 3, 4])
  })

  it('uses decimal steps without float noise', () => {
    expect(niceTicks(0, 0.7)).toEqual([0, 0.2, 0.4, 0.6, 0.8])
  })

  it('covers negative values', () => {
    expect(niceTicks(-1200, 900)).toEqual([-2000, -1000, 0, 1000])
  })

  it('gives a range to a flat series', () => {
    expect(niceTicks(5, 5)).toEqual([5, 5.5, 6])
  })
})

describe('timeTicks', () => {
  it('ticks a day on full hours of the local clock', () => {
    expect(timeTicks(at(26), at(27))).toEqual([at(26), at(26, 6), at(26, 12), at(26, 18), at(27)])
  })

  it('starts at the first round time after an odd start', () => {
    expect(timeTicks(at(26, 9, 20), at(26, 15, 20))).toEqual([at(26, 10), at(26, 11), at(26, 12), at(26, 13), at(26, 14), at(26, 15)])
  })

  it('ticks a week and a month on midnights', () => {
    expect(timeTicks(at(1), at(8), 7)).toEqual([at(1), at(2), at(3), at(4), at(5), at(6), at(7), at(8)])
    expect(timeTicks(at(1), at(31))).toEqual([at(1), at(8), at(15), at(22), at(29)])
  })

  it('gives nothing for an empty axis', () => {
    expect(timeTicks(at(2), at(2))).toEqual([])
  })
})

describe('linePath', () => {
  it('joins the points and breaks at a gap', () => {
    expect(linePath([{ x: 0, y: 10 }, { x: 5, y: 8 }, null, { x: 15, y: 4 }, { x: 20, y: 2 }])).toBe('M0.0,10.0 L5.0,8.0 M15.0,4.0 L20.0,2.0')
  })

  it('draws nothing without points', () => {
    expect(linePath([])).toBe('')
    expect(linePath([null])).toBe('')
  })
})

describe('areaPath', () => {
  it('closes each run of points down to the base line', () => {
    expect(areaPath([{ x: 0, y: 10 }, { x: 5, y: 8 }, null, { x: 15, y: 4 }], 20)).toBe('M0.0,10.0 L5.0,8.0 L5.0,20.0 L0.0,20.0 Z M15.0,4.0 L15.0,20.0 L15.0,20.0 Z')
  })
})

describe('nearestValue', () => {
  it('finds the nearest value of a sorted list', () => {
    expect(nearestValue([10, 20, 30], 24)).toBe(20)
    expect(nearestValue([10, 20, 30], 26)).toBe(30)
    expect(nearestValue([10, 20, 30], -5)).toBe(10)
    expect(nearestValue([], 1)).toBeUndefined()
  })
})
