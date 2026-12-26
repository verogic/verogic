/** The level of a log line. */
export type LogLevel = 'debug' | 'info' | 'warning' | 'error'

const patterns: readonly [LogLevel, RegExp][] = [
  ['error', /\b(?:ERROR|ERR|FATAL|CRITICAL)\b/],
  ['warning', /\b(?:WARNING|WARN)\b/],
  ['debug', /\b(?:DEBUG|TRACE)\b/],
  ['info', /\bINFO\b/],
]

/**
 * Reads the level of a log line from the level word that most loggers write in capitals, such as `ERROR` or `WARN`.
 * The most severe word in the line wins.
 *
 * @param text - The log line.
 * @returns The level, or undefined when the line has no level word.
 */
export function logLevelOf (text: string): LogLevel | undefined {
  return patterns.find(([, pattern]) => pattern.test(text))?.[0]
}
