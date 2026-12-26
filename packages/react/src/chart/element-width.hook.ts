import { type RefObject, useEffect, useRef, useState } from 'react'

/**
 * Measures the width of an element and follows it as the element changes size.
 *
 * @param fallback - The width to use before the first measure, and where the element has no layout.
 * @returns The ref to put on the element, and its width in pixels.
 */
export function useElementWidth<T extends HTMLElement> (fallback: number): [RefObject<T | null>, number] {
  const ref = useRef<T>(null)
  const [width, setWidth] = useState(fallback)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    const measure = (): void => { if (element.clientWidth > 0) setWidth(element.clientWidth) }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)

    return () => { observer.disconnect() }
  }, [])

  return [ref, width]
}
