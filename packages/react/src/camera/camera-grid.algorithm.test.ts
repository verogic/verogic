import { cameraGridColumns } from './camera-grid.algorithm'

describe('cameraGridColumns', () => {
  it.each([[0, 1], [1, 1], [2, 2], [3, 2], [4, 2], [5, 3], [9, 3], [10, 4], [16, 4]])('gives %p cameras %p columns', (count, columns) => {
    expect(cameraGridColumns(count)).toBe(columns)
  })
})
