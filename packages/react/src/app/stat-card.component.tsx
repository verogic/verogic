import { ChevronRight } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '../class-names'
import { Card } from '../ui'
import { sparklinePath } from './sparkline.algorithm'

const toneClassName = { positive: 'text-success', negative: 'text-destructive', neutral: 'text-muted-foreground' } as const

/** Props of {@link StatCard}. */
export interface StatCardProps {
  /** What the number counts, such as "Runs, 7 days". */
  label:      ReactNode
  /** The number, already formatted. */
  value:      ReactNode
  /** The change, already formatted, such as "+8.2%". */
  delta?:     ReactNode
  /** Whether the change is good, bad or neither. Default neutral. */
  tone?:      keyof typeof toneClassName
  /** A short series for the brand sparkline, oldest first. */
  series?:    readonly number[]
  /**
   * The page that has the detail of the number. With it, the whole card is one link: it shows a chevron beside the
   * label, a brand border on hover and a ring on keyboard focus.
   */
  href?:      string
  /** Props for the link element of a card with `href`, such as `target` or `onClick` for a router. */
  linkProps?: Omit<ComponentProps<'a'>, 'href' | 'children' | 'className'>
  className?: string
}

const linkClassName = [
  'cursor-pointer text-card-foreground no-underline outline-none transition-[border-color,box-shadow] duration-150 motion-reduce:transition-none',
  'hover:border-brand hover:shadow-sm focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-ring/25',
].join(' ')

/**
 * The StatCard pattern: a label, a tabular number, a sparkline in the brand colour, and the change. With `href`
 * the card is a link to the page of that number.
 *
 * @param props - Label, value, delta, tone, series, and the link.
 * @returns The card.
 */
export function StatCard ({ label, value, delta, tone = 'neutral', series, href, linkProps, className }: StatCardProps) {
  const path = series ? sparklinePath(series, 100, 32) : ''
  const content = (
    <>
      <span className='flex items-center justify-between gap-2 text-[0.8125rem] text-muted-foreground'>
        {label}
        {href !== undefined && <ChevronRight aria-hidden='true' className='size-4 shrink-0 rtl:rotate-180' />}
      </span>
      <span className='flex items-end justify-between gap-2'>
        <span className='text-[1.625rem] font-semibold tracking-tight tabular-nums'>{value}</span>
        {path && (
          <svg viewBox='0 0 100 32' width='100' height='32' preserveAspectRatio='none' aria-hidden='true' className='overflow-visible'>
            <path d={path} fill='none' stroke='var(--brand)' strokeWidth='2' strokeLinejoin='round' vectorEffect='non-scaling-stroke' />
          </svg>
        )}
      </span>
      {delta && <span className={cn('text-xs', toneClassName[tone])}>{delta}</span>}
    </>
  )
  if (href === undefined) return <Card data-slot='stat-card' className={cn('gap-1.5 p-4', className)}>{content}</Card>

  return (
    <Card asChild data-slot='stat-card' className={cn('gap-1.5 p-4', linkClassName, className)}>
      <a href={href} {...linkProps}>{content}</a>
    </Card>
  )
}
