import { render, screen } from '@testing-library/react'
import { LogViewer } from './log-viewer.component'

/**
 * Gives the scroll box a layout, which jsdom does not have.
 *
 * @param element - The scroll box.
 * @param scrollHeight - The height of its content.
 */
function layout (element: HTMLElement, scrollHeight: number): void {
  Object.defineProperties(element, {
    scrollHeight: { value: scrollHeight, configurable: true },
    clientHeight: { value: 100, configurable: true },
  })
}

describe('LogViewer', () => {
  it('shows the lines and colours them by their level', () => {
    render(<LogViewer lines={['10:00 INFO Started', '10:01 ERROR Setup failed', { text: 'custom', level: 'warning' }]} />)
    const log = screen.getByRole('region', { name: 'Log' })

    expect(log).toHaveTextContent('10:00 INFO Started')
    expect(screen.getByText('10:01 ERROR Setup failed')).toHaveAttribute('data-level', 'error')
    expect(screen.getByText('custom')).toHaveClass('text-warning')
  })

  it('shows the empty text and turns the copy button off without lines', () => {
    render(<LogViewer lines={[]} empty='The engine wrote nothing yet.' label='Engine log' />)

    expect(screen.getByRole('region', { name: 'Engine log' })).toHaveTextContent('The engine wrote nothing yet.')
    expect(screen.getByRole('button', { name: 'Copy log' })).toBeDisabled()
  })

  it('takes the keyboard, so the arrow keys scroll it', () => {
    render(<LogViewer lines={['one']} />)

    expect(screen.getByRole('region', { name: 'Log' })).toHaveAttribute('tabindex', '0')
  })

  it('follows the newest line, and stops while the person reads older lines', () => {
    const { rerender } = render(<LogViewer lines={['one']} />)
    const log = screen.getByRole('region', { name: 'Log' })
    layout(log, 400)
    rerender(<LogViewer lines={['one', 'two']} />)

    expect(log.scrollTop).toBe(400)

    log.scrollTop = 50
    log.dispatchEvent(new Event('scroll', { bubbles: true }))
    layout(log, 600)
    rerender(<LogViewer lines={['one', 'two', 'three']} />)

    expect(log.scrollTop).toBe(50)
  })

  it('does not follow with follow off', () => {
    const { rerender } = render(<LogViewer follow={false} lines={['one']} />)
    const log = screen.getByRole('region', { name: 'Log' })
    layout(log, 400)
    rerender(<LogViewer follow={false} lines={['one', 'two']} />)

    expect(log.scrollTop).toBe(0)
  })

  it('shows the extra actions beside the copy button', () => {
    render(<LogViewer lines={['one']} actions={<button type='button'>Refresh</button>} />)

    expect(screen.getByRole('button', { name: 'Refresh' })).toBeInTheDocument()
  })
})
