import type { ReactNode } from 'react'
import { cn } from '../class-names'
import { useGlassSurface } from '../ui'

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
  /**
   * A floating pill of liquid glass, like the iOS tab bar: the background token at 12 % (`--glass-lens-opacity`),
   * blurred and saturated behind, with a light rim and a shadow. In Chromium the rim also bends what is behind it, like
   * a lens (an SVG displacement filter); other browsers show the same glass without the bend. The pill sits above the
   * home indicator safe area. With reduced transparency, or without backdrop-filter, it is solid. Fix it to the bottom
   * (`className='fixed inset-x-0 bottom-0'`) for content to scroll under it. It takes the place of `translucent`.
   * Default false.
   */
  lens?:        boolean
  /**
   * The Material 3 navigation bar of Android: a solid tonal bar with no border, and a pill behind the current tab's
   * icon. Use it in place of `lens` on phones that are not Apple. Default false.
   */
  material?:    boolean
  className?:   string
}

/**
 * The BottomNav pattern of a mobile app: a tab bar with 48 px targets, above the home indicator safe area.
 * The current tab takes the brand text colour. With `translucent`, the content shows blurred through the bar. With
 * `lens`, the bar is a floating pill of liquid glass. With `material`, it is the Android navigation bar.
 *
 * @param props - The tabs, the glass switches and extra classes.
 * @returns The tab bar.
 */
export function BottomNav ({ items, translucent = false, lens = false, material = false, className }: BottomNavProps) {
  const columns = { gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }
  const glass = useGlassSurface<HTMLElement>(undefined, columns)

  if (lens) {
    return (
      <div data-slot='bottom-nav-dock' className={cn('pointer-events-none flex shrink-0 justify-center px-4 pb-[max(env(safe-area-inset-bottom),12px)]', className)}>
        <nav
          ref={glass.ref}
          data-slot='bottom-nav'
          aria-label='Tabs'
          data-lens=''
          data-refracting={glass.filter === null ? undefined : true}
          className='glass-lens pointer-events-auto relative grid w-full max-w-md rounded-full px-1.5 py-1'
          style={glass.style}
        >
          {glass.filter}
          {items.map((item) => <BottomNavLink key={item.href} item={item} pill />)}
        </nav>
      </div>
    )
  }

  if (material) {
    return (
      <nav
        data-slot='bottom-nav'
        aria-label='Tabs'
        data-material=''
        className={cn('grid shrink-0 bg-surface-container px-2 pt-3 pb-[max(env(safe-area-inset-bottom),16px)]', className)}
        style={columns}
      >
        {items.map((item) => <MaterialNavLink key={item.href} item={item} />)}
      </nav>
    )
  }

  return (
    <nav
      data-slot='bottom-nav'
      aria-label='Tabs'
      data-translucent={translucent || undefined}
      className={cn('grid shrink-0 border-t px-2 pt-1.5 pb-[max(env(safe-area-inset-bottom),8px)]', translucent ? 'glass-bar' : 'bg-background', className)}
      style={columns}
    >
      {items.map((item) => <BottomNavLink key={item.href} item={item} />)}
    </nav>
  )
}

/**
 * One tab of a {@link BottomNav}.
 *
 * @param props - The tab, and `pill` for the rounded tab of the lens bar, whose current tab sits on a soft pill.
 * @returns The tab link.
 */
function BottomNavLink ({ item, pill = false }: { item: BottomNavItem, pill?: boolean }) {
  return (
    <a
      href={item.href}
      aria-current={item.current ? 'page' : undefined}
      className={cn(
        'flex min-h-12 flex-col items-center justify-center gap-0.5 text-muted-foreground no-underline outline-none focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:text-brand-text [&_svg]:size-[22px]',
        pill ? 'rounded-full aria-[current=page]:bg-foreground/8' : 'rounded-xl',
      )}
    >
      <span aria-hidden='true' className='flex'>{item.icon}</span>
      <span className='text-[0.6875rem] font-medium'>{item.label}</span>
    </a>
  )
}

/**
 * One tab of a Material {@link BottomNav}: the icon on a 56 by 32 px pill that fills in on the current tab, over a
 * 12 px label.
 *
 * @param props - The tab.
 * @returns The tab link.
 */
function MaterialNavLink ({ item }: { item: BottomNavItem }) {
  return (
    <a
      href={item.href}
      aria-current={item.current ? 'page' : undefined}
      className='group flex min-h-12 flex-col items-center justify-center gap-1 text-muted-foreground no-underline outline-none focus-visible:[&>span:first-child]:ring-2 focus-visible:[&>span:first-child]:ring-ring aria-[current=page]:text-foreground [&_svg]:size-6'
    >
      <span aria-hidden='true' className='flex h-8 w-14 items-center justify-center rounded-full transition-colors group-aria-[current=page]:bg-brand-soft group-aria-[current=page]:text-brand-text'>{item.icon}</span>
      <span className='text-xs font-medium group-aria-[current=page]:font-semibold'>{item.label}</span>
    </a>
  )
}
