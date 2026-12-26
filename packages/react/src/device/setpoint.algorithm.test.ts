import { stepSetpoint } from './setpoint.algorithm'

describe('stepSetpoint', () => {
  it('moves one step up or down', () => {
    expect(stepSetpoint(20, 1, 0.5, 5, 30)).toBe(20.5)
    expect(stepSetpoint(20, -1, 0.5, 5, 30)).toBe(19.5)
  })

  it('has no float noise', () => {
    expect(stepSetpoint(20.1, 1, 0.1, 5, 30)).toBe(20.2)
  })

  it('snaps a value between steps to the grid', () => {
    expect(stepSetpoint(20.3, 1, 0.5, 5, 30)).toBe(21)
  })

  it('stays inside the limits', () => {
    expect(stepSetpoint(30, 1, 0.5, 5, 30)).toBe(30)
    expect(stepSetpoint(5, -1, 1, 5, 30)).toBe(5)
  })
})
