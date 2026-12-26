import { render, screen } from '@testing-library/react'
import { FormRow } from './form-row.component'

describe('FormRow', () => {
  it('sets the smallest field width', () => {
    render(<FormRow minFieldWidth='6rem' data-testid='row' />)

    expect(screen.getByTestId('row')).toHaveStyle({ '--form-row-min': '6rem' })
  })

  it('uses 10rem fields by default and lines them up at the top', () => {
    render(<FormRow data-testid='row' />)

    expect(screen.getByTestId('row')).toHaveStyle({ '--form-row-min': '10rem' })
    expect(screen.getByTestId('row')).toHaveClass('items-start')
  })
})
