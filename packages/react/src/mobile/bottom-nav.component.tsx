import type { ReactNode } from 'react'
import { cn } from '../class-names'

/** A tab of a {@link BottomNav}. */
export interface BottomNavItem {
  label:    string
  href:     string
  /** A 22 px lucide icon. */
  icon:     ReactNode
  current?: boolean
}

/** Props of {@link BottomNav}. */
export interface BottomNavProps {
  /** Three to five tabs. */
  items:        readonly BottomNavItem[]
  /**
   * Glass instead of the solid background: the background token at 70 % (`--glass-bar-opacity`), blurred by
   * 10 px (`--glass-bar-blur`) behind, and solid where the browser has no backdrop-filter. Default false. For content to scroll under the bar, fix it
   * to the bottom (`className='fixed inset-x-0 bottom-0'`) and pad the end of the scrolling content by the bar's
   * height, `pb-[calc(4rem+env(safe-area-inset-bottom))]`.
   */
  translucent?: boolean
  className?:   string
}

/**
 * The BottomNav pattern of a mobile app: a tab bar with 48 px targets, above the home indicator safe area.
 * The current tab takes the brand text colour. With `translucent`, the content shows blurred through the bar.
 *
 * @param props - The tabs, the glass switch and extra classes.
 * @returns The tab bar.
 */
export function BottomNav ({ items, translucent = false, className }: BottomNavProps) {
  return (
    <nav
      data-slot='bottom-nav'
      aria-label='Tabs'
      data-translucent={translucent || undefined}
      className={cn('grid shrink-0 border-t px-2 pt-1.5 pb-[max(env(safe-area-inset-bottom),8px)]', translucent ? 'glass-bar' : 'bg-background', className)}
      style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
    >
      {items.map((item) => (
        <a
          key={item.href}
          href={item.href}
          aria-current={item.current ? 'page' : undefined}
          className='flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl text-muted-foreground no-underline outline-none focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:text-brand-text [&_svg]:size-[22px]'
        >
          <span aria-hidden='true' className='flex'>{item.icon}</span>
          <span className='text-[0.6875rem] font-medium'>{item.label}</span>
        </a>
      ))}
    </nav>
  )
}
