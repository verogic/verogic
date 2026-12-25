import { displacementMapUrl } from './displacement-map.algorithm'

/** Props of {@link LiquidGlassFilter}. */
export interface LiquidGlassFilterProps {
  /** The filter id, which the glass names in `backdrop-filter: url(#id)`. */
  id:      string
  /** The width of the glass, in CSS pixels. */
  width:   number
  /** The height of the glass, in CSS pixels. */
  height:  number
  /** The corner radius of the glass, in CSS pixels. Default 999 (a pill). */
  radius?: number
  /** How far the bend reaches in from the edge, in CSS pixels. Default 14. */
  bevel?:  number
  /** How far the edge moves the backdrop, in CSS pixels. Default 28. */
  scale?:  number
}

/**
 * The hidden SVG filter of a liquid glass element: a displacement map that matches the glass bends the backdrop at
 * the rim, like a lens. Use it with {@link useLiquidGlass}, and only where `refracting` is true.
 *
 * @param props - The filter id, the size, the corner radius, the bevel and the strength.
 * @returns The hidden SVG with the filter.
 */
export function LiquidGlassFilter ({ id, width, height, radius = 999, bevel = 14, scale = 28 }: LiquidGlassFilterProps) {
  return (
    <svg width='0' height='0' aria-hidden='true' focusable='false' className='pointer-events-none absolute'>
      <filter id={id} x='0' y='0' width={width} height={height} filterUnits='userSpaceOnUse' colorInterpolationFilters='sRGB'>
        <feImage href={displacementMapUrl({ width, height, radius, bevel })} x='0' y='0' width={width} height={height} preserveAspectRatio='none' result='map' />
        <feDisplacementMap in='SourceGraphic' in2='map' scale={scale} xChannelSelector='R' yChannelSelector='G' />
      </filter>
    </svg>
  )
}
