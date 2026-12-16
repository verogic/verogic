import { followDynamicType } from './dynamic-type.use-case'

/**
 * Makes the browser report an iOS body font of this size, or no iOS body font.
 *
 * @param bodyPx - The body text size in px, or `null` for a browser without the iOS font.
 */
function fakeBrowser (bodyPx: number | null): void {
  Object.assign(globalThis, { CSS: { supports: () => bodyPx !== null } })
  jest.spyOn(globalThis, 'getComputedStyle').mockReturnValue({ fontSize: `${bodyPx ?? 0}px` } as CSSStyleDeclaration)
}

afterEach(() => {
  jest.restoreAllMocks()
  document.documentElement.style.removeProperty('--text-scale')
})

describe('followDynamicType', () => {
  it('sets --text-scale from the iOS Text Size, and again when the page comes back', () => {
    fakeBrowser(23)
    const stop = followDynamicType()
    expect(Number(document.documentElement.style.getPropertyValue('--text-scale'))).toBeCloseTo(23 / 17)

    fakeBrowser(17)
    document.dispatchEvent(new Event('visibilitychange'))
    expect(document.documentElement.style.getPropertyValue('--text-scale')).toBe('1')
    stop()
  })

  it('does nothing where the browser has no iOS body font', () => {
    fakeBrowser(null)
    followDynamicType()
    expect(document.documentElement.style.getPropertyValue('--text-scale')).toBe('')
  })
})
