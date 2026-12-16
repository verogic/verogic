import { textScaleOf } from './text-scale.algorithm'

describe('textScaleOf', () => {
  it('is 1 at the default iOS Text Size', () => {
    expect(textScaleOf(17)).toBe(1)
  })

  it('follows a larger and a smaller Text Size', () => {
    expect(textScaleOf(23)).toBeCloseTo(23 / 17)
    expect(textScaleOf(15)).toBeCloseTo(15 / 17)
  })

  it('stays in the range that the layouts handle', () => {
    expect(textScaleOf(53)).toBe(1.5)
    expect(textScaleOf(10)).toBe(0.85)
  })

  it('is 1 for a size that cannot be read', () => {
    expect(textScaleOf(NaN)).toBe(1)
    expect(textScaleOf(0)).toBe(1)
  })
})
