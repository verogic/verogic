/** The iOS body text size at the default Text Size, in px. */
const IOS_DEFAULT_BODY_PX = 17
/** The smallest and largest text scales that the layouts keep usable. */
export const TEXT_SCALE_RANGE = { min: 0.85, max: 1.5 } as const

/**
 * The text scale of an iOS Text Size: 1 at the default size, kept in {@link TEXT_SCALE_RANGE}. The largest
 * accessibility sizes stop at the top of the range.
 *
 * @param bodyPx - The size of iOS's body text (`font: -apple-system-body`), in px.
 * @returns The scale, 1 for a size that cannot be read.
 */
export function textScaleOf (bodyPx: number): number {
  return Number.isFinite(bodyPx) && bodyPx > 0
    ? Math.min(TEXT_SCALE_RANGE.max, Math.max(TEXT_SCALE_RANGE.min, bodyPx / IOS_DEFAULT_BODY_PX))
    : 1
}
