import { type CSSProperties, type ReactNode, type Ref, useCallback } from 'react'
import { LiquidGlassFilter } from './liquid-glass-filter.component'
import { useLiquidGlass } from './liquid-glass.hook'

/** What {@link useGlassSurface} gives a glass element. */
export interface GlassSurface<T extends HTMLElement> {
  /** The ref to put on the element. It also sets the ref that the caller passed. */
  ref:    (element: T | null) => void
  /** The element's style, with the lens filter added where the browser can draw it. */
  style?: CSSProperties
  /** The hidden SVG filter to render inside the element, or null. */
  filter: ReactNode
}

/**
 * Liquid glass for one element, such as an overlay panel: give the element the `glass-surface` (or `glass-lens`)
 * class, then `ref`, `style` and `filter` from here. In Chromium the rim bends the backdrop like a lens, with a
 * displacement map made to the element's size and corner radius; elsewhere the class alone draws the glass.
 *
 * @param forwarded - The ref the caller passed to the component, if any.
 * @param style - The style the caller passed to the component, if any.
 * @returns The ref, the style and the filter.
 */
export function useGlassSurface<T extends HTMLElement> (forwarded?: Ref<T>, style?: CSSProperties): GlassSurface<T> {
  const glass = useLiquidGlass<T>()
  const { ref: glassRef } = glass
  const ref = useCallback((element: T | null) => {
    glassRef(element)
    if (typeof forwarded === 'function') forwarded(element)
    else if (forwarded) (forwarded as { current: T | null }).current = element
  }, [glassRef, forwarded])

  if (!glass.refracting || glass.size === undefined) return { ref, style, filter: null }

  return {
    ref,
    style:  { ...style, backdropFilter: `url(#${glass.filterId}) blur(4px) saturate(180%) brightness(1.05)` },
    filter: <LiquidGlassFilter id={glass.filterId} width={glass.size.width} height={glass.size.height} radius={glass.size.radius} />,
  }
}
