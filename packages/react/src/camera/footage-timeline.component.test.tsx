import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FootageTimeline } from './footage-timeline.component'

const at = (hour: number, minute = 0, second = 0): Date => new Date(2026, 11, 26, hour, minute, second)
const base = {
  from:   at(8),
  to:     at(10),
  spans:  [{ start: at(8), end: at(8, 30) }, { start: at(9), end: at(9, 30), protected: true }],
  events: [{ time: at(8, 15), label: 'Motion' }, { time: at(9, 12), label: 'Doorbell', tone: 'alert' as const }, { time: at(11), label: 'Late' }],
}

describe('FootageTimeline', () => {
  it('is a slider that says the moment as a clock time', () => {
    render(<FootageTimeline {...base} position={at(9, 5, 7)} onPositionChange={() => {}} />)
    const slider = screen.getByRole('slider', { name: 'Footage' })

    expect(slider).toHaveAttribute('aria-valuemin', '0')
    expect(slider).toHaveAttribute('aria-valuemax', '7200')
    expect(slider).toHaveAttribute('aria-valuenow', '3907')
    expect(slider).toHaveAttribute('aria-valuetext', '09:05:07')
  })

  it('places the spans and the playhead, and marks protected footage', () => {
    const { container } = render(<FootageTimeline {...base} position={at(9)} onPositionChange={() => {}} />)
    const spans = container.querySelectorAll('[data-slot=footage-span]')

    expect(spans[0]).toHaveStyle({ left: '0%', width: '25%' })
    expect(spans[1]).toHaveStyle({ left: '50%', width: '25%' })
    expect(spans[1]).toHaveAttribute('data-protected', 'true')
    expect(container.querySelector('[data-slot=footage-playhead]')).toHaveStyle({ left: '50%' })
  })

  it('moves with the keys and stays inside the window', async () => {
    const onPositionChange = jest.fn()
    render(<FootageTimeline {...base} position={at(9)} step={30} onPositionChange={onPositionChange} />)
    screen.getByRole('slider').focus()
    await userEvent.keyboard('{ArrowRight}{ArrowLeft}{PageUp}{Home}{End}')

    expect(onPositionChange.mock.calls.map(([date]) => date)).toEqual([at(9, 0, 30), at(8, 59, 30), at(9, 5), at(8), at(10)])
  })

  it('moves to an event from its mark, and leaves out an event outside the window', async () => {
    const onPositionChange = jest.fn()
    const onEventSelect = jest.fn()
    render(<FootageTimeline {...base} position={at(8)} onPositionChange={onPositionChange} onEventSelect={onEventSelect} />)

    expect(screen.getAllByRole('button').map((button) => button.getAttribute('aria-label'))).toEqual(['Motion, 08:15', 'Doorbell, 09:12'])

    await userEvent.click(screen.getByRole('button', { name: 'Doorbell, 09:12' }))

    expect(onPositionChange).toHaveBeenCalledWith(at(9, 12))
    expect(onEventSelect).toHaveBeenCalledWith(base.events[1])
  })

  it('follows a drag on the track and commits when it ends', () => {
    const onPositionChange = jest.fn()
    const onPositionCommit = jest.fn()
    render(<FootageTimeline {...base} position={at(8)} onPositionChange={onPositionChange} onPositionCommit={onPositionCommit} />)
    const slider = screen.getByRole('slider')
    // The track measures itself, and the slider fills it.
    slider.parentElement!.getBoundingClientRect = () => ({ left: 100, width: 400, top: 0, height: 32, right: 500, bottom: 32, x: 100, y: 0, toJSON: () => ({}) })
    // jsdom's pointer events carry no position, so a mouse event with the pointer event's name stands in.
    const pointer = (type: string, clientX: number): boolean => fireEvent(slider, new MouseEvent(type, { bubbles: true, clientX }))
    pointer('pointermove', 300)

    expect(onPositionChange).not.toHaveBeenCalled()

    pointer('pointerdown', 200)
    pointer('pointermove', 300)
    pointer('pointerup', 900)

    expect(onPositionChange.mock.calls.map(([date]) => date)).toEqual([at(8, 30), at(9)])
    expect(onPositionCommit).toHaveBeenCalledWith(at(10))
  })

  it('labels the ruler with clock times, or with the given format', () => {
    const { container, rerender } = render(<FootageTimeline {...base} position={at(8)} tickCount={3} onPositionChange={() => {}} />)

    expect(container.querySelector('[data-slot=footage-timeline]')!.lastElementChild).toHaveTextContent('08:0009:0010:00')

    rerender(<FootageTimeline {...base} position={at(8)} tickCount={2} formatTime={(time) => `h${String(time.getHours())}`} onPositionChange={() => {}} />)

    expect(container.querySelector('[data-slot=footage-timeline]')!.lastElementChild).toHaveTextContent('h8h10')
  })

  it('puts the motion and the sound in lanes of their own, and explains the colours', () => {
    const moments = [{ start: at(8, 30), end: at(9), kind: 'motion' as const }, { start: at(9), end: at(9, 30), kind: 'sound' as const }, { start: at(11), end: at(12), kind: 'sound' as const }]
    const { container } = render(<FootageTimeline {...base} moments={moments} legend={{ motion: 'Movement', sound: 'Sound' }} position={at(8)} onPositionChange={() => {}} />)
    const marks = container.querySelectorAll('[data-slot=footage-moment]')

    expect([...marks].map((mark) => (mark as HTMLElement).dataset.kind)).toEqual(['motion', 'sound'])
    expect(marks[0]).toHaveStyle({ left: '25%', width: '25%' })
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual(['Movement', 'Sound'])
  })

  it('moves the ends of a selection with the keys and with a drag, and keeps them apart', async () => {
    const onSelectionChange = jest.fn()
    const onSelectionCommit = jest.fn()
    const onPositionChange = jest.fn()
    render(<FootageTimeline {...base} selection={{ start: at(9), end: at(9, 0, 2) }} onSelectionChange={onSelectionChange} onSelectionCommit={onSelectionCommit} position={at(8)} onPositionChange={onPositionChange} />)
    const first = screen.getByRole('slider', { name: 'Start of the clip' })
    const last = screen.getByRole('slider', { name: 'End of the clip' })

    expect(last).toHaveAttribute('aria-valuetext', '09:00:02')

    first.focus()
    await userEvent.keyboard('{ArrowLeft}{PageUp}')

    expect(onSelectionChange.mock.calls.map(([range]) => range)).toEqual([{ start: at(8, 59, 59), end: at(9, 0, 2) }, { start: at(9, 0, 1), end: at(9, 0, 2) }])

    last.parentElement!.getBoundingClientRect = () => ({ left: 100, width: 400, top: 0, height: 56, right: 500, bottom: 56, x: 100, y: 0, toJSON: () => ({}) })
    for (const type of ['pointerdown', 'pointermove', 'pointerup']) fireEvent(last, new MouseEvent(type, { bubbles: true, clientX: 400 }))

    expect(onSelectionChange).toHaveBeenLastCalledWith({ start: at(9), end: at(9, 30) })
    expect(onSelectionCommit).toHaveBeenCalledTimes(1)
    expect(onPositionChange).not.toHaveBeenCalled()
  })
})
