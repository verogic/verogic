import { render, screen } from '@testing-library/react'
import { CameraGrid } from './camera-grid.component'

describe('CameraGrid', () => {
  it('lists the tiles and takes its columns from their number', () => {
    render(<CameraGrid><span>Door</span><span>Garden</span><span>Garage</span></CameraGrid>)
    const list = screen.getByRole('list', { name: 'Cameras' })

    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual(['Door', 'Garden', 'Garage'])
    expect(list).toHaveStyle({ '--camera-grid-columns': '2' })
  })

  it('takes a fixed number of columns and another label', () => {
    render(<CameraGrid columns={1} label='Outside'><span>Door</span><span>Garden</span></CameraGrid>)

    expect(screen.getByRole('list', { name: 'Outside' })).toHaveStyle({ '--camera-grid-columns': '1' })
  })
})
