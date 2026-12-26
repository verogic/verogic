import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RuleCard, type RuleClause } from './rule-card.component'

const clauses: RuleClause[] = [
  { kind: 'trigger', text: 'solar power is above 1.5 kW' },
  { kind: 'condition', text: 'the car is plugged in' },
  { kind: 'action', text: 'start to charge the car' },
]

describe('RuleCard', () => {
  it('reads as when, if, then lines under the name', () => {
    render(<RuleCard name='Charge the car with solar' clauses={clauses} enabled />)
    const lines = within(screen.getByRole('list')).getAllByRole('listitem')

    expect(screen.getByRole('heading', { name: 'Charge the car with solar' })).toBeInTheDocument()
    expect(lines.map((line) => line.textContent)).toEqual(['Whensolar power is above 1.5 kW', 'Ifthe car is plugged in', 'Thenstart to charge the car'])
    expect(lines.map((line) => line.dataset.kind)).toEqual(['trigger', 'condition', 'action'])
  })

  it('turns the rule on and off with a named switch', async () => {
    const onEnabledChange = jest.fn()
    render(<RuleCard name='Night lights' clauses={clauses} enabled={false} onEnabledChange={onEnabledChange} />)
    const control = screen.getByRole('switch', { name: 'Turn on Night lights' })

    expect(control).not.toBeChecked()

    await userEvent.click(control)

    expect(onEnabledChange).toHaveBeenCalledWith(true)
  })

  it('has no switch without a handler', () => {
    render(<RuleCard name='Night lights' clauses={clauses} enabled />)

    expect(screen.queryByRole('switch')).not.toBeInTheDocument()
  })

  it('says why the rule ran the last time', () => {
    const { container } = render(<RuleCard name='Charge' clauses={clauses} enabled lastRun={{ time: 'today 11:42', reason: 'Solar power was 1.8 kW.' }} />)

    expect(container.querySelector('[data-slot=rule-card-last-run]')).toHaveTextContent('Why it ran, today 11:42: Solar power was 1.8 kW.')
  })

  it('says that a rule did not run yet, and has no such line without lastRun', () => {
    const { container, rerender } = render(<RuleCard name='Charge' clauses={clauses} enabled lastRun={null} />)

    expect(container.querySelector('[data-slot=rule-card-last-run]')).toHaveTextContent('It did not run yet.')

    rerender(<RuleCard name='Charge' clauses={clauses} enabled />)

    expect(container.querySelector('[data-slot=rule-card-last-run]')).not.toBeInTheDocument()
  })

  it('takes other words and shows the actions', () => {
    render(<RuleCard name='Carregar' clauses={clauses} enabled onEnabledChange={() => {}} labels={{ trigger: 'Quando', enabled: 'Ligar' }} actions={<button type='button'>Edit</button>} />)

    expect(screen.getAllByRole('listitem')[0]).toHaveTextContent('Quando')
    expect(screen.getByRole('switch', { name: 'Ligar Carregar' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Edit' })).toBeInTheDocument()
  })
})
