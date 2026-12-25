import { useCallback, useEffect, useId, useState } from 'react'

/** What {@link useLiquidGlass} gives the glass element. */
export interface LiquidGlass<T extends HTMLElement> {
  /** The callback ref to put on the glass element. It works for an element that mounts later, such as a dialog's. */
  ref:        (element: T | null) => void
  /** The id of the SVG filter that bends the backdrop. */
  filterId:   string
  /** The size and corner radius of the glass, once measured. */
  size?:      { width: number, height: number, radius: number }
  /** True where the browser can bend the backdrop with an SVG filter (Chromium) and the person allows transparency. */
  refracting: boolean
}

/**
 * True where `backdrop-filter` takes an SVG filter. Only Chromium draws it: WebKit and Gecko parse the value but draw
 * no backdrop with it, so the check also needs `navigator.userAgentData`, which only Chromium has.
 *
 * @returns Whether the backdrop can be refracted.
 */
function canRefractBackdrop (): boolean {
  if (typeof globalThis.CSS?.supports !== 'function' || globalThis.navigator === undefined) return false
  const reducedTransparency = globalThis.matchMedia?.('(prefers-reduced-transparency: reduce)').matches ?? false

  return !reducedTransparency && 'userAgentData' in navigator && CSS.supports('backdrop-filter', 'url(#a)')
}

/**
 * The state of a liquid glass element: its filter id, its size (kept by a ResizeObserver, because the displacement map
 * must match the box), its corner radius and whether the browser can refract the backdrop.
 *
 * @returns The ref, the filter id, the size with the radius and the refraction switch.
 */
export function useLiquidGlass<T extends HTMLElement> (): LiquidGlass<T> {
  const [element, setElement] = useState<T | null>(null)
  const ref = useCallback((next: T | null) => { setElement(next) }, [])
  const filterId = `liquid-glass-${useId().replaceAll(':', '')}`
  const [size, setSize] = useState<{ width: number, height: number, radius: number }>()
  const [refracting, setRefracting] = useState(false)

  useEffect(() => { setRefracting(canRefractBackdrop()) }, [])

  useEffect(() => {
    if (!refracting || !element || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return
      const { width, height } = entry.contentRect
      const box = element.getBoundingClientRect()
      const radius = Number(getComputedStyle(element).borderTopLeftRadius.replace('px', '')) || 0
      setSize({ width: Math.round(box.width || width), height: Math.round(box.height || height), radius })
    })
    observer.observe(element)

    return () => observer.disconnect()
  }, [refracting, element])

  return { ref, filterId, size, refracting }
}
