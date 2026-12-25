import type { ReactNode } from 'react'
import { cn } from '../class-names'
import { LiquidGlassFilter, useLiquidGlass } from '../ui'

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
   * A floating pill of liquid glass, like the iOS tab bar: the background token at 36 % (`--glass-lens-opacity`),
   * blurred and saturated behind, with a light rim and a shadow. In Chromium the rim also bends what is behind it, like
   * a lens (an SVG displacement filter); other browsers show the same glass without the bend. The pill sits above the
   * home indicator safe area. With reduced transparency, or without backdrop-filter, it is solid. Fix it to the bottom
   * (`className='fixed inset-x-0 bottom-0'`) for content to scroll under it. It takes the place of `translucent`.
   * Default false.
   */
  lens?:        boolean
  className?:   string
}

/**
 * The BottomNav pattern of a mobile app: a tab bar with 48 px targets, above the home indicator safe area.
 * The current tab takes the brand text colour. With `translucent`, the content shows blurred through the bar. With
 * `lens`, the bar is a floating pill of liquid glass.
 *
 * @param props - The tabs, the glass switches and extra classes.
 * @returns The tab bar.
 */
export function BottomNav ({ items, translucent = false, lens = false, className }: BottomNavProps) {
  const glass = useLiquidGlass<HTMLElement>()
  const columns = { gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }

  if (lens) {
    const refracting = glass.refracting && glass.size !== undefined

    return (
      <div data-slot='bottom-nav-dock' className={cn('pointer-events-none flex shrink-0 justify-center px-4 pb-[max(env(safe-area-inset-bottom),12px)]', className)}>
        <nav
          ref={glass.ref}
          data-slot='bottom-nav'
          aria-label='Tabs'
          data-lens=''
          data-refracting={refracting || undefined}
          className='glass-lens pointer-events-auto relative grid w-full max-w-md rounded-full px-1.5 py-1'
          style={refracting ? { ...columns, backdropFilter: `url(#${glass.filterId}) blur(6px) saturate(150%)` } : columns}
        >
          {refracting && glass.size !== undefined && <LiquidGlassFilter id={glass.filterId} width={glass.size.width} height={glass.size.height} />}
          {items.map((item) => <BottomNavLink key={item.href} item={item} pill />)}
        </nav>
      </div>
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
