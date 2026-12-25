/** The box and the lens of a displacement map. */
export interface DisplacementMapBox {
  /** The width of the glass, in CSS pixels. */
  width:  number
  /** The height of the glass, in CSS pixels. */
  height: number
  /** The corner radius of the glass, in CSS pixels. */
  radius: number
  /** How far the bend reaches in from the edge, in CSS pixels. */
  bevel:  number
}

/**
 * A displacement map for `feDisplacementMap`, as an SVG data URL. Red moves pixels along x and green along y. Both
 * grow from 0 at the left and top to 255 at the right and bottom, and a blurred grey (128, no move) covers the middle,
 * so only a band of `bevel` pixels along the edge bends what is behind the glass, like the rim of a lens.
 *
 * @param box - The size, corner radius and bevel of the glass.
 * @returns The map as a `data:image/svg+xml` URL.
 */
export function displacementMapUrl ({ width, height, radius, bevel }: DisplacementMapBox): string {
  const w = Math.max(1, Math.round(width))
  const h = Math.max(1, Math.round(height))
  const inset = Math.min(bevel, w / 2, h / 2)
  const innerRadius = Math.max(0, Math.min(radius, h / 2) - inset)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` +
    '<defs>' +
    '<linearGradient id="x" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#f00"/></linearGradient>' +
    '<linearGradient id="y" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#0f0"/></linearGradient>' +
    `<filter id="b"><feGaussianBlur stdDeviation="${inset / 3}"/></filter>` +
    '</defs>' +
    `<rect width="${w}" height="${h}" fill="#000"/>` +
    `<rect width="${w}" height="${h}" fill="url(#x)"/>` +
    `<rect width="${w}" height="${h}" fill="url(#y)" style="mix-blend-mode:screen"/>` +
    `<rect x="${inset}" y="${inset}" width="${w - 2 * inset}" height="${h - 2 * inset}" rx="${innerRadius}" fill="#808080" filter="url(#b)"/>` +
    '</svg>'

  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}
