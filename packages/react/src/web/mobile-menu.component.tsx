import { Dialog as DialogPrimitive } from 'radix-ui'
import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react'
import { cn } from '../class-names'
import { Button, LiquidGlassFilter, MenuIcon, useLiquidGlass } from '../ui'

/** The layer behind the open menu: it blurs and washes out the page. */
const backdropClassName = [
  'fixed inset-0 z-50',
  // The wash: lighter in the light theme, darker in the dark theme.
  'backdrop-blur-[5px] backdrop-contrast-[.5] backdrop-saturate-[.3] backdrop-brightness-[1.3] dark:backdrop-brightness-[.7]',
  // Motion: it fades in with the menu and out a little faster.
  'data-[state=open]:animate-fade-in data-[state=open]:[animation-duration:420ms] data-[state=closed]:animate-fade-out data-[state=closed]:[animation-duration:340ms]',
].join(' ')

/** A link of the {@link MobileMenu}. */
export interface MobileMenuLink {
  label: string
  href:  string
}

/** Props of {@link MobileMenu}. */
export interface MobileMenuProps {
  links:       readonly MobileMenuLink[]
  /** The actions at the foot of the panel, such as Sign in and Talk to us. */
  actions?:    ReactNode
  /** The accessible name of the navigation. Default "Main". */
  label?:      string
  /** Classes for the toggle button, such as `md:hidden`. */
  className?:  string
  /** Draw a thin line between the links. Default false. */
  separators?: boolean
  /**
   * A floating panel of liquid glass, like iOS: the page shows through the panel, blurred, and in Chromium the rim
   * bends it like a lens. The panel grows out of the corner and fades, in place of the circle reveal, because a clip
   * path would hide what is behind the glass. With reduced transparency, or without backdrop-filter, it is solid.
   * Default false.
   */
  lens?:       boolean
}

/** How long the menu takes to close: the hold animation of its content (menu-hold, 400 ms). */
const CLOSE_MS = 400

/** The panel's widest size: the w-[min(340px,86vw)] class of the panel. */
const PANEL_MAX_PX = 340
const PANEL_MAX_VW = 0.86

/** How far the panel's shadow reaches past its edge, so the reveal circle does not cut it off. */
const SHADOW_PX = 64

/** The corner radius of the lens panel, in pixels: the rounded-[28px] class of the panel. */
const LENS_RADIUS_PX = 28

/** Where the toggle is on screen when the menu opens. */
interface ToggleBox {
  left:   number
  top:    number
  width:  number
  height: number
}

/**
 * The mobile menu of a website. The panel grows out of the toggle as a circle while the page behind blurs and turns
 * grey, and the links fade in one after another. The toggle twirls into an X and back. With reduced motion, the
 * panel and the backdrop only fade.
 *
 * With `lens`, the panel floats as liquid glass and grows out of the corner instead.
 *
 * @param props - Links, actions, the navigation label, the toggle's classes, the separators option and the lens switch.
 * @returns The toggle, and the menu while it is open.
 */
export function MobileMenu ({ links, actions, label = 'Main', className, separators = false, lens = false }: MobileMenuProps) {
  const glass = useLiquidGlass<HTMLDivElement>()
  const refracting = lens && glass.refracting && glass.size !== undefined
  const [open, setOpen] = useState(false)
  const [toggle, setToggle] = useState<ToggleBox>()
  // True from the open until the close animation ends. The page's toggle hides its own icon all that time, so only
  // the menu's toggle (drawn over it) shows bars, and the two icons never draw on top of each other.
  const [covered, setCovered] = useState(false)
  const toggleRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (open) return
    const timer = setTimeout(() => setCovered(false), CLOSE_MS)

    return () => clearTimeout(timer)
  }, [open])

  // Measure the toggle again whenever the page's box changes while the menu is open (the scroll lock removing the
  // scrollbar, a rotation, a resize), so the menu's toggle and the reveal's centre stay on the page's toggle.
  useEffect(() => {
    if (!open) return
    const observer = new ResizeObserver(() => measure())
    observer.observe(document.documentElement)

    return () => observer.disconnect()
  }, [open])

  function measure (): void {
    const box = toggleRef.current?.getBoundingClientRect()
    if (box) setToggle({ left: box.left, top: box.top, width: box.width, height: box.height })
  }

  function changeOpen (next: boolean): void {
    if (next) measure()
    if (next) setCovered(true)
    setOpen(next)
  }

  const origin = toggle ? revealStyle(toggle) : undefined

  return (
    <DialogPrimitive.Root open={open} onOpenChange={changeOpen}>
      <DialogPrimitive.Trigger asChild>
        <Button ref={toggleRef} variant='ghost' size='icon' aria-label='Open menu' className={className}><MenuIcon className={covered ? 'invisible' : undefined} /></Button>
      </DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay
          data-slot='mobile-menu-backdrop'
          className={backdropClassName}
        />
        <DialogPrimitive.Content
          data-slot='mobile-menu'
          aria-describedby={undefined}
          style={origin}
          className='group/menu d-mob pointer-events-none fixed inset-0 z-50 outline-none data-[state=closed]:animate-[menu-hold_400ms_both]'
        >
          <DialogPrimitive.Title className='sr-only'>Menu</DialogPrimitive.Title>
          <div
            className={cn(
              'fixed inset-0',
              !lens && 'animate-menu-reveal group-data-[state=closed]/menu:animate-menu-conceal',
              !lens && 'motion-reduce:animate-fade-in motion-reduce:group-data-[state=closed]/menu:animate-fade-out',
            )}
          >
            <div
              ref={lens ? glass.ref : undefined}
              data-lens={lens ? '' : undefined}
              data-refracting={refracting || undefined}
              style={refracting ? { backdropFilter: `url(#${glass.filterId}) blur(6px) saturate(150%)` } : undefined}
              className={cn(
                'pointer-events-auto absolute flex flex-col gap-1 overflow-y-auto overscroll-contain px-5 pt-14 pb-8 text-popover-foreground',
                lens
                  ? 'glass-lens end-2 top-2 max-h-[calc(100dvh-1rem)] w-[min(340px,calc(100vw-1rem))] origin-top-right animate-lens-in rounded-[28px] group-data-[state=closed]/menu:animate-lens-out motion-reduce:animate-fade-in motion-reduce:group-data-[state=closed]/menu:animate-fade-out'
                  : 'inset-y-0 end-0 w-[min(340px,86vw)] border-s bg-popover shadow-[0_0_1px_rgb(20_18_26/0.4),-12px_16px_36px_rgb(20_18_26/0.4)] dark:shadow-[0_0_1px_rgb(255_255_255/0.45),-12px_16px_36px_rgb(0_0_0/0.7)]',
              )}
            >
              {refracting && glass.size !== undefined && <LiquidGlassFilter id={glass.filterId} width={glass.size.width} height={glass.size.height} radius={LENS_RADIUS_PX} />}
              <nav aria-label={label} className={cn('flex flex-col', separators ? 'divide-y divide-border' : 'gap-px')}>
                {links.map((link, index) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => changeOpen(false)}
                    style={{ animationDelay: `${120 + index * 45}ms` }}
                    className='animate-menu-item-in rounded-md px-2 py-[7.5px] text-base font-medium text-foreground no-underline outline-none transition-colors duration-150 hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring motion-reduce:animate-fade-in'
                  >
                    {link.label}
                  </a>
                ))}
              </nav>
              {actions && (
                <div className='mt-auto flex animate-menu-item-in flex-col gap-2 [animation-delay:320ms] motion-reduce:animate-fade-in'>{actions}</div>
              )}
            </div>
          </div>
          <DialogPrimitive.Close asChild>
            <Button
              variant='ghost'
              size='icon'
              aria-label='Close menu'
              className='pointer-events-auto fixed'
              style={toggle ? { left: toggle.left, top: toggle.top, width: toggle.width, height: toggle.height } : { right: 24, top: 12 }}
            >
              <MenuIcon open={open} />
            </Button>
          </DialogPrimitive.Close>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

/**
 * The reveal's centre (the toggle's centre) and radius (the distance to the panel's farthest corner, its shadow
 * included). The panel's own box-shadow shows from the first frame, because the circle never cuts it off.
 *
 * @param toggle - Where the toggle is on screen.
 * @returns The --menu-origin-x, --menu-origin-y and --menu-radius custom properties.
 */
function revealStyle (toggle: ToggleBox): CSSProperties {
  const x = toggle.left + toggle.width / 2
  const y = toggle.top + toggle.height / 2
  const width = window.innerWidth
  const height = window.innerHeight
  const left = width - Math.min(PANEL_MAX_PX, width * PANEL_MAX_VW) - SHADOW_PX
  const radius = Math.max(...[left, width].flatMap((cornerX) => [0, height].map((cornerY) => Math.hypot(cornerX - x, cornerY - y))))

  return { '--menu-origin-x': `${x}px`, '--menu-origin-y': `${y}px`, '--menu-radius': `${Math.ceil(radius)}px` } as CSSProperties
}
