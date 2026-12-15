import { act, render, screen, waitFor } from '@testing-library/react'
import type { ComponentType, ReactNode } from 'react'
import { AppShellBody } from './app-shell.component'
import { SplitView } from './split-view.component'

type LayoutChanged = (layout: Record<string, number>, meta: { isUserInteraction: boolean }) => void

/**
 * A stand-in for react-resizable-panels, on when `standIn.listWidth` is set. jsdom lays nothing out, so the library
 * cannot measure a resize there. The stand-in keeps the group's `onLayoutChanged` and gives the list panel a width.
 */
const standIn: { listWidth?: number, changed?: LayoutChanged } = {}

jest.mock('react-resizable-panels', () => {
  const actual = jest.requireActual<Record<string, ComponentType<Record<string, unknown>>>>('react-resizable-panels')
  const pass = (name: string) => function PassThrough (props: Record<string, unknown>) {
    const Real = actual[name] as ComponentType<Record<string, unknown>>

    return <Real {...props} />
  }

  return {
    ...actual,
    Group: (props: { children: ReactNode, onLayoutChanged: LayoutChanged }) => {
      if (standIn.listWidth === undefined) return pass('Group')(props)
      standIn.changed = props.onLayoutChanged

      return <div>{props.children}</div>
    },
    Panel: (props: { children: ReactNode, panelRef?: { current: unknown } }) => {
      const width = standIn.listWidth
      if (width === undefined) return pass('Panel')(props)
      if (props.panelRef) props.panelRef.current = { getSize: () => ({ inPixels: width, asPercentage: 40 }) }

      return <div>{props.children}</div>
    },
    Separator: (props: Record<string, unknown>) => (standIn.listWidth === undefined ? pass('Separator')(props) : <div role='separator' />),
  }
})

/** Waits until the browser paints the next frame. */
async function nextFrame () {
  await act(async () => await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined))))
}

describe('SplitView', () => {
  afterEach(() => {
    standIn.listWidth = undefined
    standIn.changed = undefined
  })

  it('shows the list and the detail as two named regions with a handle between them', () => {
    render(<SplitView listLabel='Situations' detailLabel='Situation' list={<p>Open matters</p>} detail={<p>The goal</p>} />)

    expect(screen.getByRole('region', { name: 'Situations' })).toHaveTextContent('Open matters')
    expect(screen.getByRole('region', { name: 'Situation' })).toHaveTextContent('The goal')
    expect(screen.getByRole('separator')).toBeInTheDocument()
  })

  it('is a direct child of the body, so the body stops its own scroll and padding', () => {
    const { container } = render(<AppShellBody><SplitView listLabel='List' detailLabel='Detail' list='a' detail='b' /></AppShellBody>)

    const body = container.querySelector('[data-slot=app-shell-body]')
    expect(body?.firstElementChild).toHaveAttribute('data-slot', 'split-view')
    expect(body?.className).toContain('has-[>[data-slot=split-view]]:overflow-hidden')
    expect(body?.className).toContain('has-[>[data-slot=split-view]]:p-0')
  })

  it('reports the new list width in whole pixels after the user resizes it', async () => {
    standIn.listWidth = 400.4
    const onListSizeChange = jest.fn()

    render(<SplitView listLabel='List' detailLabel='Detail' list='a' detail='b' onListSizeChange={onListSizeChange} />)
    act(() => standIn.changed?.({ list: 40, detail: 60 }, { isUserInteraction: true }))

    await waitFor(() => expect(onListSizeChange).toHaveBeenCalledWith(400))
  })

  it('does not report a width when the view opens or the window changes size, or when the width is the same', async () => {
    standIn.listWidth = 352
    const onListSizeChange = jest.fn()

    render(<SplitView listLabel='List' detailLabel='Detail' list='a' detail='b' onListSizeChange={onListSizeChange} />)
    act(() => standIn.changed?.({ list: 35, detail: 65 }, { isUserInteraction: false }))
    await nextFrame()
    expect(onListSizeChange).not.toHaveBeenCalled()

    act(() => standIn.changed?.({ list: 35, detail: 65 }, { isUserInteraction: true }))
    await nextFrame()
    act(() => standIn.changed?.({ list: 35, detail: 65 }, { isUserInteraction: true }))
    await nextFrame()
    expect(onListSizeChange).toHaveBeenCalledTimes(1)
  })

  it('gives each pane its whole height and no padding when it is flush', () => {
    render(<SplitView flush listLabel='Voices' detailLabel='Voice' list={<p>Emma</p>} detail={<p>Blend</p>} />)

    const list = screen.getByRole('region', { name: 'Voices' })
    expect(list).toHaveClass('flex-1', 'min-h-0')
    expect(list.parentElement).not.toHaveClass('p-6')
    expect(list.parentElement).toHaveStyle({ overflow: 'hidden' })
  })
})
