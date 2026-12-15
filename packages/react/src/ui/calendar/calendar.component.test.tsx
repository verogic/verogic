import { render, screen } from '@testing-library/react'
import { Calendar } from './calendar.component'

const TODAY = new Date(2026, 11, 6)

/**
 * The cell of one day.
 *
 * @param iso - The day, `YYYY-MM-DD`.
 * @returns The cell.
 */
function cell (iso: string): HTMLElement {
  const found = document.querySelector<HTMLElement>(`[data-day="${CSS.escape(iso)}"]`)
  if (found === null) throw new Error(`No cell for ${iso}.`)

  return found
}

describe('Calendar', () => {
  it('turns off every day after today with disableFuture', () => {
    render(<Calendar mode='single' today={TODAY} defaultMonth={TODAY} disableFuture />)

    expect(screen.getByRole('button', { name: /December 7th, 2026/ })).toBeDisabled()
    expect(screen.getByRole('button', { name: /December 6th, 2026/ })).toBeEnabled()
    expect(screen.getByRole('button', { name: /next month/i })).toHaveAttribute('aria-disabled', 'true')
  })

  it('tints the marked days and fills today with highlightToday', () => {
    render(<Calendar mode='single' today={TODAY} defaultMonth={TODAY} highlightToday markedDays={[new Date(2026, 11, 2)]} />)

    expect(cell('2026-12-02').className).toContain('bg-brand-soft')
    expect(cell('2026-12-03').className).not.toContain('bg-brand-soft')
    expect(cell('2026-12-06').className).toContain('bg-primary!')
  })

  it('keeps the usual today style without highlightToday', () => {
    render(<Calendar mode='single' today={TODAY} defaultMonth={TODAY} />)

    expect(cell('2026-12-06').className).not.toContain('bg-primary!')
  })
})
