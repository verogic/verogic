import { displacementMapUrl } from './displacement-map.algorithm'

/**
 * The SVG of a map URL.
 *
 * @param url - The data URL.
 * @returns The SVG text.
 */
function svgOf (url: string): string {
  return decodeURIComponent(url.replace('data:image/svg+xml,', ''))
}

describe('displacementMapUrl', () => {
  it('draws the map at the size of the glass, with a neutral middle inside the bevel', () => {
    const svg = svgOf(displacementMapUrl({ width: 320.4, height: 64, radius: 999, bevel: 12 }))

    expect(svg).toContain('width="320" height="64"')
    expect(svg).toContain('<rect x="12" y="12" width="296" height="40" rx="20" fill="#808080"')
  })

  it('keeps the bevel inside a small box', () => {
    const svg = svgOf(displacementMapUrl({ width: 10, height: 6, radius: 3, bevel: 12 }))

    expect(svg).toContain('<rect x="3" y="3" width="4" height="0" rx="0" fill="#808080"')
  })
})
