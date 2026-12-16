import { textScaleOf } from './text-scale.algorithm'

/** The iOS font whose size follows the person's Text Size (Dynamic Type). */
const IOS_BODY_FONT = '-apple-system-body'

/**
 * Reads iOS's body text size and sets `--text-scale` on `<html>`, which scales the root font size.
 *
 * @param doc - The document.
 */
function applyTextScale (doc: Document): void {
  const probe = doc.createElement('span')
  probe.style.font = IOS_BODY_FONT
  probe.style.position = 'absolute'
  probe.style.visibility = 'hidden'
  doc.body.append(probe)
  const scale = textScaleOf(Number(getComputedStyle(probe).fontSize.replace(/px$/u, '')))
  probe.remove()
  doc.documentElement.style.setProperty('--text-scale', String(scale))
}

/**
 * Makes the page follow the iOS Text Size (Settings, Display & Brightness, Text Size). All text and control sizes
 * of the design system are in rem, and `tokens.css` sets the root font size from `--text-scale`, so they all
 * scale. It reads the size again each time the page comes back to the front, so a change in Settings shows
 * without a reload. Where the browser has no iOS body font, it does nothing. Call it once at start.
 *
 * @param doc - The document. The default is the page's `document`.
 * @returns A function that stops following the Text Size, for tests and hot reloads.
 */
export function followDynamicType (doc: Document = document): () => void {
  if (!CSS.supports('font', IOS_BODY_FONT)) return () => {}
  applyTextScale(doc)
  const onVisible = (): void => {
    if (doc.visibilityState === 'visible') applyTextScale(doc)
  }
  doc.addEventListener('visibilitychange', onVisible)

  return () => { doc.removeEventListener('visibilitychange', onVisible) }
}
