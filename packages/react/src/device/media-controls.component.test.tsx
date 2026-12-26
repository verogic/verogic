import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MediaControls } from './media-controls.component'

describe('MediaControls', () => {
  it('shows only play when it has no other handler or value', () => {
    render(<MediaControls label='Kitchen speaker' playing={false} onPlayPause={() => {}} />)

    expect(screen.getByRole('group', { name: 'Kitchen speaker' })).toBeInTheDocument()
    expect(screen.getAllByRole('button').map((button) => button.getAttribute('aria-label'))).toEqual(['Play'])
    expect(screen.queryByRole('slider')).not.toBeInTheDocument()
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
  })

  it('calls the transport handlers and names the play button by the state', async () => {
    const calls: string[] = []
    const record = (name: string) => (): void => { calls.push(name) }
    render(<MediaControls label='TV' title='News' subtitle='Channel 1' playing onPlayPause={record('toggle')} onPrevious={record('previous')} onNext={record('next')} />)
    await userEvent.click(screen.getByRole('button', { name: 'Previous' }))
    await userEvent.click(screen.getByRole('button', { name: 'Pause' }))
    await userEvent.click(screen.getByRole('button', { name: 'Next' }))

    expect(calls).toEqual(['previous', 'toggle', 'next'])
    expect(screen.getByText('News')).toBeInTheDocument()
    expect(screen.getByText('Channel 1')).toBeInTheDocument()
  })

  it('changes the volume and the mute state', async () => {
    const onVolumeChange = jest.fn()
    const onMutedChange = jest.fn()
    render(<MediaControls label='Speaker' playing={false} onPlayPause={() => {}} volume={40} onVolumeChange={onVolumeChange} onMutedChange={onMutedChange} />)
    const slider = screen.getByRole('slider', { name: 'Volume' })

    expect(slider).toHaveAttribute('aria-valuenow', '40')
    expect(slider).toHaveAttribute('aria-valuetext', '40 %')

    slider.focus()
    await userEvent.keyboard('{ArrowRight}')
    await userEvent.click(screen.getByRole('button', { name: 'Mute' }))

    expect(onVolumeChange).toHaveBeenCalledWith(41)
    expect(onMutedChange).toHaveBeenCalledWith(true)
  })

  it('shows volume zero and an unmute button while muted', () => {
    render(<MediaControls label='Speaker' playing={false} onPlayPause={() => {}} volume={40} muted onMutedChange={() => {}} />)

    expect(screen.getByRole('slider', { name: 'Volume' })).toHaveAttribute('aria-valuenow', '0')
    expect(screen.getByRole('button', { name: 'Unmute' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('shows the progress with both times', () => {
    render(<MediaControls label='Speaker' playing onPlayPause={() => {}} position={75} duration={200} />)

    expect(screen.getByRole('progressbar', { name: 'Progress' })).toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Speaker' })).toHaveTextContent('01:1503:20')
  })

  it('turns every control off when disabled, and takes other button names and extra controls', () => {
    render(
      <MediaControls label='TV' playing={false} onPlayPause={() => {}} onNext={() => {}} volume={10} disabled labels={{ play: 'Reproduzir', next: 'Seguinte' }}>
        <span>Source</span>
      </MediaControls>,
    )

    expect(screen.getByRole('button', { name: 'Reproduzir' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Seguinte' })).toBeDisabled()
    expect(screen.getByText('Source')).toBeInTheDocument()
  })
})
