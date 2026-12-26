import type { ReactNode } from 'react'
import { cn } from '../class-names'
import type { Hue } from '../tokens'

/** Where a node of an {@link EnergyFlow} stands. `start` and `end` follow the reading direction. */
export type EnergyFlowPosition = 'top' | 'start' | 'center' | 'end' | 'bottom'

/** One node of an {@link EnergyFlow}: a source, a store or a user of energy. */
export interface EnergyFlowNode {
  /** The id that the flows point at. */
  id:       string
  /** The name of the node, such as "Solar", "Home", "Grid" or "Car". */
  label:    string
  /** The value now, already formatted, such as "1.8 kW". */
  value?:   ReactNode
  /** A lucide icon. */
  icon:     ReactNode
  /** Where the node stands. Each position holds one node. */
  position: EnergyFlowPosition
  /** The family hue of the node's ring. Default: the brand colour. */
  hue?:     Hue
}

/** One flow of an {@link EnergyFlow}, from one node to another. */
export interface EnergyFlowLink {
  /** The id of the node the energy leaves. */
  from:    string
  /** The id of the node the energy reaches. */
  to:      string
  /** The amount now, already formatted, such as "1.2 kW". It is read to screen readers. */
  value?:  string
  /** False for a flow that carries nothing now: the line is plain and does not move. Default true. */
  active?: boolean
}

/** Props of {@link EnergyFlow}. */
export interface EnergyFlowProps {
  /** What the view shows, such as "Energy now". It names the view for assistive technology. */
  label:      string
  /** The nodes, at most one for each position. */
  nodes:      readonly EnergyFlowNode[]
  /** The flows between the nodes. */
  flows:      readonly EnergyFlowLink[]
  className?: string
}

/** The centre of each position, in a 300 by 300 drawing box. */
const CENTRES: Record<EnergyFlowPosition, { x: number, y: number }> = {
  top:    { x: 150, y: 50 },
  start:  { x: 50, y: 150 },
  center: { x: 150, y: 150 },
  end:    { x: 250, y: 150 },
  bottom: { x: 150, y: 250 },
}

/** The grid cell of each position. */
const CELLS: Record<EnergyFlowPosition, string> = {
  top:    'col-start-2 row-start-1',
  start:  'col-start-1 row-start-2',
  center: 'col-start-2 row-start-2',
  end:    'col-start-3 row-start-2',
  bottom: 'col-start-2 row-start-3',
}

/** Where the text of each node sits, so that no line crosses it: above the top node, beside the centre, below the others. */
const BELOW = 'start-1/2 top-full mt-1 -translate-x-1/2 items-center text-center rtl:translate-x-1/2'
const LABELS: Record<EnergyFlowPosition, string> = {
  top:    'bottom-full start-1/2 mb-1 -translate-x-1/2 items-center text-center rtl:translate-x-1/2',
  start:  BELOW,
  center: 'bottom-full start-full items-start text-start',
  end:    BELOW,
  bottom: BELOW,
}

/**
 * A view of where the energy goes now: up to five nodes (for example solar at the top, the grid at the start, the
 * home in the centre, a battery at the end and a car at the bottom) and lines between them. The dashes of an
 * active line move from its source to its target; with reduced motion they stand still. A hidden list says each
 * flow in words for screen readers.
 *
 * @param props - The label, the nodes and the flows.
 * @returns The view.
 */
export function EnergyFlow ({ label, nodes, flows, className }: EnergyFlowProps) {
  const byId = new Map(nodes.map((node) => [node.id, node]))
  const links: { flow: EnergyFlowLink, from: EnergyFlowNode, to: EnergyFlowNode }[] = []
  for (const flow of flows) {
    const from = byId.get(flow.from)
    const to = byId.get(flow.to)
    if (from && to) links.push({ flow, from, to })
  }

  return (
    <div data-slot='energy-flow' role='group' aria-label={label} className={cn('relative mx-auto grid aspect-square w-full max-w-sm grid-cols-3 grid-rows-3', className)}>
      <svg viewBox='0 0 300 300' aria-hidden='true' className='pointer-events-none absolute inset-0 size-full rtl:-scale-x-100'>
        {links.map(({ flow, from, to }) => {
          const active = flow.active ?? true

          return (
            <line
              key={`${flow.from}-${flow.to}`}
              data-active={active || undefined}
              x1={CENTRES[from.position].x}
              y1={CENTRES[from.position].y}
              x2={CENTRES[to.position].x}
              y2={CENTRES[to.position].y}
              stroke={active ? (from.hue ? `var(--color-${from.hue}-500)` : 'var(--brand)') : 'var(--border)'}
              strokeWidth='2.5'
              strokeLinecap='round'
              strokeDasharray={active ? '4 12' : undefined}
              className={active ? 'animate-flow-dash motion-reduce:animate-none' : undefined}
            />
          )
        })}
      </svg>
      {nodes.map((node) => (
        <div key={node.id} data-slot='energy-flow-node' data-position={node.position} className={cn('relative grid place-items-center', CELLS[node.position])}>
          <div className='relative'>
            <span
              aria-hidden='true'
              className='grid size-14 place-items-center rounded-full border-2 bg-card text-card-foreground shadow-xs [&_svg]:size-6'
              style={{ borderColor: node.hue ? `var(--color-${node.hue}-500)` : 'var(--brand)' }}
            >
              {node.icon}
            </span>
            <span className={cn('absolute flex w-28 flex-col leading-tight', LABELS[node.position])}>
              {node.value !== undefined && <span className='text-sm font-semibold tabular-nums'>{node.value}</span>}
              <span className='text-xs text-muted-foreground'>{node.label}</span>
            </span>
          </div>
        </div>
      ))}
      <ul className='sr-only'>
        {links.map(({ flow, from, to }) => (
          <li key={`${flow.from}-${flow.to}`}>
            {from.label} to {to.label}: {flow.active ?? true ? (flow.value ?? 'flows') : 'no flow'}
          </li>
        ))}
      </ul>
    </div>
  )
}
