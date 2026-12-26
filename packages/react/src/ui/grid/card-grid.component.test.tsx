import { render, screen } from '@testing-library/react'
import { CardGrid } from './card-grid.component'

describe('CardGrid', () => {
  it('sets the smallest column width from min', () => {
    render(<CardGrid min='lg' data-testid='grid'><span>One</span></CardGrid>)

    expect(screen.getByTestId('grid')).toHaveStyle({ '--card-grid-min': '20rem' })
    expect(screen.getByTestId('grid')).toHaveAttribute('data-slot', 'card-grid')
  })

  it('uses 15rem columns by default', () => {
    render(<CardGrid data-testid='grid' />)

    expect(screen.getByTestId('grid')).toHaveStyle({ '--card-grid-min': '15rem' })
  })
})
