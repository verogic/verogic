/**
 * Gives the number of columns of a camera grid, so the tiles make a shape near a square: one camera fills the grid,
 * up to four make two columns, up to nine make three, and more make four.
 *
 * @param count - How many cameras.
 * @returns The number of columns, from 1 to 4.
 */
export function cameraGridColumns (count: number): number {
  if (count <= 1) return 1
  if (count <= 4) return 2

  return count <= 9 ? 3 : 4
}
