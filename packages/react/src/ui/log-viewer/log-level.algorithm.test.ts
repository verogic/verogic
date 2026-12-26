import { logLevelOf } from './log-level.algorithm'

describe('logLevelOf', () => {
  it.each([
    ['2026-12-26 10:00:01 ERROR (MainThread) [core] Setup failed', 'error'],
    ['10:00:02 WARNING [loader] Slow start', 'warning'],
    ['WARN disk is almost full', 'warning'],
    ['10:00:03 INFO [core] Started', 'info'],
    ['DEBUG tick', 'debug'],
    ['FATAL out of memory', 'error'],
  ])('reads the level of %p', (line, level) => {
    expect(logLevelOf(line)).toBe(level)
  })

  it('takes the most severe level word of the line', () => {
    expect(logLevelOf('INFO retry after ERROR 502')).toBe('error')
  })

  it('gives no level to a line without a level word, also when a word only holds one', () => {
    expect(logLevelOf('Traceback (most recent call last):')).toBeUndefined()
    expect(logLevelOf('information about errors')).toBeUndefined()
  })
})
