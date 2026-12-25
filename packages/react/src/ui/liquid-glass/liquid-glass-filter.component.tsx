import { displacementMapUrl } from './displacement-map.algorithm'

/** Props of {@link LiquidGlassFilter}. */
export interface LiquidGlassFilterProps {
  /** The filter id, which the glass names in `backdrop-filter: url(#id)`. */
  id:          string
  /** The width of the glass, in CSS pixels. */
  width:       number
  /** The height of the glass, in CSS pixels. */
  height:      number
  /** The corner radius of the glass, in CSS pixels. Default 999 (a pill). */
  radius?:     number
  /** How far the bend reaches in from the edge, in CSS pixels. Default 18. */
  bevel?:      number
  /** How far the edge moves the backdrop, in CSS pixels. Default 44. */
  scale?:      number
  /**
   * How much less green and blue bend than red, as a fraction of `scale`, which splits the colours at the rim like a
   * real lens. Default 0.06; 0 turns it off.
   */
  dispersion?: number
}

/**
 * The hidden SVG filter of a liquid glass element: a displacement map that matches the glass bends the backdrop at
 * the rim, like a lens, and splits the colours a little there, as iOS Liquid Glass does. Use it with {@link useLiquidGlass}, and only where `refracting` is true.
 *
 * @param props - The filter id, the size, the corner radius, the bevel and the strength.
 * @returns The hidden SVG with the filter.
 */
export function LiquidGlassFilter ({ id, width, height, radius = 999, bevel = 18, scale = 44, dispersion = 0.06 }: LiquidGlassFilterProps) {
  const channels = [
    { name: 'r', scale, matrix: '1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0' },
    { name: 'g', scale: scale * (1 - dispersion), matrix: '0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0' },
    { name: 'b', scale: scale * (1 - 2 * dispersion), matrix: '0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0' },
  ]

  return (
    <svg width='0' height='0' aria-hidden='true' focusable='false' className='pointer-events-none absolute'>
      <filter id={id} x='0' y='0' width={width} height={height} filterUnits='userSpaceOnUse' colorInterpolationFilters='sRGB'>
        <feImage href={displacementMapUrl({ width, height, radius, bevel })} x='0' y='0' width={width} height={height} preserveAspectRatio='none' result='map' />
        {channels.map((channel) => [
          <feDisplacementMap key={`${channel.name}-move`} in='SourceGraphic' in2='map' scale={channel.scale} xChannelSelector='R' yChannelSelector='G' result={`${channel.name}-moved`} />,
          <feColorMatrix key={`${channel.name}-pick`} in={`${channel.name}-moved`} type='matrix' values={channel.matrix} result={channel.name} />,
        ])}
        <feBlend in='r' in2='g' mode='screen' result='rg' />
        <feBlend in='rg' in2='b' mode='screen' />
      </filter>
    </svg>
  )
}
