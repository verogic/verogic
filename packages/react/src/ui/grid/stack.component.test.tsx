import { render, screen } from '@testing-library/react'
import { Stack } from './stack.component'

describe('Stack', () => {
  it('is a stretched column by default', () => {
    render(<Stack data-testid='stack' />)

    expect(screen.getByTestId('stack')).toHaveClass('flex-col', 'gap-4', 'items-stretch')
  })

  it('is a centred, wrapping row with direction row', () => {
    render(<Stack direction='row' gap='sm' justify='end' data-testid='stack' />)

    expect(screen.getByTestId('stack')).toHaveClass('flex-row', 'flex-wrap', 'gap-2', 'items-center', 'justify-end')
  })

  it('renders the child element with asChild', () => {
    render(<Stack asChild><form aria-label='Inverter' /></Stack>)

    expect(screen.getByRole('form', { name: 'Inverter' })).toHaveAttribute('data-slot', 'stack')
  })
})
