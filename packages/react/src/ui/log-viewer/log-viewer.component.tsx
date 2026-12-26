import { type ComponentProps, type ReactNode, useLayoutEffect, useRef } from 'react'
import { CopyButton } from '../button'
import { cn } from '../../class-names'
import { type LogLevel, logLevelOf } from './log-level.algorithm'

/** One line of a {@link LogViewer}, with its level given by the app. */
export interface LogLine {
  /** The text of the line. */
  text:   string
  /** The level, which sets the colour. A line without it has the normal text colour. */
  level?: LogLevel
}

/** Props of {@link LogViewer}. */
export interface LogViewerProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** The lines, oldest first. The level of a plain string is read from its level word, such as `ERROR`. */
  lines:      readonly (string | LogLine)[]
  /** The name of the log for assistive technology. Default "Log". */
  label?:     string
  /** What shows when there are no lines. Default "No log lines yet.". */
  empty?:     ReactNode
  /**
   * Keeps the newest line in view when lines arrive. It stops while the person reads older lines, and starts again
   * when they scroll back to the end. Default true.
   */
  follow?:    boolean
  /** Wraps long lines. With false, the log scrolls sideways. Default true. */
  wrap?:      boolean
  /** Controls beside the copy button, such as Refresh. */
  actions?:   ReactNode
  /** The name of the copy button. Default "Copy log". */
  copyLabel?: string
}

const levelClassName: Record<LogLevel, string> = {
  debug:   'text-muted-foreground',
  info:    'text-foreground',
  warning: 'text-warning',
  error:   'text-destructive',
}

/** How near the end, in pixels, the scroll position counts as "at the end". */
const END_SLACK = 24

/**
 * A log in a fixed-height box, in the code font: errors are red, warnings amber and debug lines muted. It follows
 * the newest line, has a button that copies the whole log, and takes the keyboard so that the arrow keys scroll it.
 * Give it a height with a class (default 20 rem).
 *
 * @param props - The lines, the label, the empty text, `follow`, `wrap`, `actions`, `copyLabel` and any `div` props.
 * @returns The log viewer.
 */
export function LogViewer ({ lines, label = 'Log', empty = 'No log lines yet.', follow = true, wrap = true, actions, copyLabel = 'Copy log', className, ...props }: LogViewerProps) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const atEndRef = useRef(true)
  const entries = lines.map((line) => typeof line === 'string' ? { text: line, level: logLevelOf(line) } : line)

  useLayoutEffect(() => {
    const element = scrollerRef.current
    if (element && follow && atEndRef.current) element.scrollTop = element.scrollHeight
  }, [follow, lines])

  return (
    <div data-slot='log-viewer' className={cn('relative flex h-80 flex-col overflow-hidden rounded-lg border bg-muted', className)} {...props}>
      <div className='absolute end-2 top-2 z-10 flex items-center gap-1 rounded-md bg-muted/90'>
        {actions}
        <CopyButton value={entries.map((entry) => entry.text).join('\n')} label={copyLabel} disabled={entries.length === 0} />
      </div>
      <div
        ref={scrollerRef}
        role='region'
        aria-label={label}
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a region that scrolls must take the keyboard, so the arrow keys scroll it.
        tabIndex={0}
        onScroll={(event) => {
          const element = event.currentTarget
          atEndRef.current = element.scrollHeight - element.scrollTop - element.clientHeight <= END_SLACK
        }}
        className='min-h-0 flex-1 overflow-auto px-3 py-2.5 font-mono text-xs leading-relaxed outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset'
      >
        {entries.length === 0
          ? <p className='m-0 font-sans text-[0.8125rem] text-muted-foreground'>{empty}</p>
          : entries.map((entry, index) => (
              // eslint-disable-next-line @eslint-react/no-array-index-key -- log lines have no id and two lines can be equal; lines are only added at the end.
              <div key={index} data-level={entry.level} className={cn(wrap ? 'whitespace-pre-wrap [overflow-wrap:anywhere]' : 'whitespace-pre', levelClassName[entry.level ?? 'info'])}>
                {entry.text}
              </div>
            ))}
      </div>
    </div>
  )
}
