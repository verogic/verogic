import { render, screen, within } from '@testing-library/react'
import { EnergyFlow, type EnergyFlowNode } from './energy-flow.component'

const nodes: EnergyFlowNode[] = [
  { id: 'solar', label: 'Solar', value: '1.8 kW', icon: <svg />, position: 'top', hue: 'amber' },
  { id: 'home', label: 'Home', value: '0.6 kW', icon: <svg />, position: 'center' },
  { id: 'grid', label: 'Grid', value: '0 kW', icon: <svg />, position: 'start' },
  { id: 'car', label: 'Car', value: '1.2 kW', icon: <svg />, position: 'bottom', hue: 'green' },
]

describe('EnergyFlow', () => {
  it('shows each node at its position with its value', () => {
    const { container } = render(<EnergyFlow label='Energy now' nodes={nodes} flows={[]} />)

    expect(screen.getByRole('group', { name: 'Energy now' })).toBeInTheDocument()
    expect([...container.querySelectorAll('[data-slot=energy-flow-node]')].map((node) => (node as HTMLElement).dataset.position)).toEqual(['top', 'center', 'start', 'bottom'])
    expect(container.querySelector('[data-position=top]')).toHaveTextContent('1.8 kWSolar')
  })

  it('draws a moving line for an active flow and a plain line for an idle one', () => {
    const { container } = render(
      <EnergyFlow label='Energy now' nodes={nodes} flows={[{ from: 'solar', to: 'home', value: '0.6 kW' }, { from: 'grid', to: 'home', active: false }]} />,
    )
    const [active, idle] = container.querySelectorAll('line')

    expect(active).toHaveAttribute('stroke', 'var(--color-amber-500)')
    expect(active).toHaveClass('animate-flow-dash', 'motion-reduce:animate-none')
    expect(active).toHaveAttribute('x1', '150')
    expect(active).toHaveAttribute('y2', '150')
    expect(idle).toHaveAttribute('stroke', 'var(--border)')
    expect(idle).not.toHaveClass('animate-flow-dash')
  })

  it('uses the brand colour for a flow from a node without a hue', () => {
    const { container } = render(<EnergyFlow label='Energy now' nodes={nodes} flows={[{ from: 'home', to: 'car' }]} />)

    expect(container.querySelector('line')).toHaveAttribute('stroke', 'var(--brand)')
  })

  it('says each flow in words, and leaves out a flow to a node that does not exist', () => {
    render(
      <EnergyFlow label='Energy now' nodes={nodes} flows={[{ from: 'solar', to: 'car', value: '1.2 kW' }, { from: 'grid', to: 'home', active: false }, { from: 'solar', to: 'battery' }]} />,
    )
    const items = within(screen.getByRole('list')).getAllByRole('listitem')

    expect(items.map((item) => item.textContent)).toEqual(['Solar to Car: 1.2 kW', 'Grid to Home: no flow'])
  })
})
