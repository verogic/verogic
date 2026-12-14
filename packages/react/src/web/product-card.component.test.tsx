import { render, screen } from '@testing-library/react'
import { ProductCard } from './product-card.component'

describe('ProductCard', () => {
  it('shows the catalogue stage by default', () => {
    render(<ProductCard product='pargic' href='/pargic/' />)
    expect(screen.getByText('In use')).toBeTruthy()
  })

  it('shows the given stage in place of the catalogue stage', () => {
    render(<ProductCard product='pargic' href='/pargic/' stage='Pilot' />)
    expect(screen.getByText('Pilot')).toBeTruthy()
    expect(screen.queryByText('In use')).toBeNull()
  })

  it('shows no stage when stage is false', () => {
    const { container } = render(<ProductCard product='pargic' href='/pargic/' stage={false} />)
    expect(screen.queryByText('In use')).toBeNull()
    expect(container.querySelector('[data-slot="badge"]')).toBeNull()
  })
})
