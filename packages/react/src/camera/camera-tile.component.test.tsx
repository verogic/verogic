import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CameraTile } from './camera-tile.component'

describe('CameraTile', () => {
  it('shows the picture, the name, the time and a live badge', () => {
    render(<CameraTile name='Front door' time='14:02:31'><img src='door.jpg' alt='' data-testid='picture' /></CameraTile>)
    const tile = screen.getByRole('figure')

    expect(tile).toHaveAttribute('data-state', 'live')
    expect(tile).toHaveTextContent('Live')
    expect(tile).toHaveTextContent('Front door14:02:31')
    expect(screen.getByTestId('picture')).toBeInTheDocument()
  })

  it('says with a word that it records', () => {
    render(<CameraTile name='Garden' state='recording'><img src='garden.jpg' alt='' /></CameraTile>)

    expect(screen.getByRole('figure')).toHaveTextContent('Recording')
  })

  it('shows a spinner and no picture while it connects', () => {
    render(<CameraTile name='Garden' state='loading'><img src='x.jpg' alt='' data-testid='picture' /></CameraTile>)

    expect(screen.getByRole('status', { name: 'Connecting' })).toBeInTheDocument()
    expect(screen.queryByTestId('picture')).not.toBeInTheDocument()
  })

  it('shows the message and no picture when it is offline', () => {
    render(<CameraTile name='Garage' state='offline' message='No signal since 13:40'><img src='x.jpg' alt='' data-testid='picture' /></CameraTile>)

    expect(screen.getByRole('figure')).toHaveTextContent('Offline')
    expect(screen.getByText('No signal since 13:40')).toBeInTheDocument()
    expect(screen.queryByTestId('picture')).not.toBeInTheDocument()
  })

  it('opens the camera from the picture, apart from the overlay buttons', async () => {
    const onSelect = jest.fn()
    const onSound = jest.fn()
    render(<CameraTile name='Front door' onSelect={onSelect} selected actions={<button type='button' onClick={onSound}>Sound</button>} />)
    await userEvent.click(screen.getByRole('button', { name: 'Sound' }))

    expect(onSelect).not.toHaveBeenCalled()
    expect(onSound).toHaveBeenCalledTimes(1)

    await userEvent.click(screen.getByRole('button', { name: 'Open Front door' }))

    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('figure')).toHaveAttribute('data-selected', 'true')
  })

  it('takes other words', () => {
    render(<CameraTile name='Porta' state='offline' onSelect={() => {}} labels={{ offline: 'Sem sinal', open: 'Abrir' }} />)

    expect(screen.getByRole('figure')).toHaveTextContent('Sem sinal')
    expect(screen.getByRole('button', { name: 'Abrir Porta' })).toBeInTheDocument()
  })
})
