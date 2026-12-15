import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { IconPicker } from './icon-picker.component'

// The dialog loads the whole icon catalogue, which takes seconds on a slow CI runner.
jest.setTimeout(30_000)

describe('IconPicker', () => {
  it('names the trigger with its label', () => {
    render(<IconPicker value='settings' onValueChange={jest.fn()} />)

    expect(screen.getByRole('button', { name: 'Change icon' })).toBeInTheDocument()
  })

  it('opens the dialog with the search field focused', async () => {
    const user = userEvent.setup()
    render(<IconPicker value='settings' onValueChange={jest.fn()} />)

    await user.click(screen.getByRole('button', { name: 'Change icon' }))

    expect(screen.getByRole('dialog', { name: 'Choose an icon' })).toBeInTheDocument()
    await waitFor(() => { expect(screen.getByRole('searchbox', { name: 'Search icons' })).toHaveFocus() })
  })

  it('filters the icons as the person types, by terms as well as names', async () => {
    const user = userEvent.setup()
    render(<IconPicker onValueChange={jest.fn()} />)
    await user.click(screen.getByRole('button', { name: 'Change icon' }))

    await user.type(await screen.findByRole('searchbox', { name: 'Search icons' }, { timeout: 10_000 }), 'bin')

    await waitFor(() => { expect(screen.getByRole('button', { name: 'trash' })).toBeInTheDocument() })
    expect(screen.queryByRole('button', { name: 'settings' })).not.toBeInTheDocument()
  })

  it('picks a clicked icon and closes', async () => {
    const user = userEvent.setup()
    const onValueChange = jest.fn()
    render(<IconPicker onValueChange={onValueChange} />)
    await user.click(screen.getByRole('button', { name: 'Change icon' }))
    await user.type(await screen.findByRole('searchbox', { name: 'Search icons' }, { timeout: 10_000 }), 'gear')

    await user.click(await screen.findByRole('button', { name: 'settings' }))

    expect(onValueChange).toHaveBeenCalledWith('settings')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('picks the first match with Enter', async () => {
    const user = userEvent.setup()
    const onValueChange = jest.fn()
    render(<IconPicker onValueChange={onValueChange} />)
    await user.click(screen.getByRole('button', { name: 'Change icon' }))

    await user.type(await screen.findByRole('searchbox', { name: 'Search icons' }, { timeout: 10_000 }), 'settings{Enter}')

    expect(onValueChange).toHaveBeenCalledWith('settings')
  })

  it('marks the chosen icon as pressed', async () => {
    const user = userEvent.setup()
    render(<IconPicker value='trash' onValueChange={jest.fn()} />)
    await user.click(screen.getByRole('button', { name: 'Change icon' }))
    await user.type(await screen.findByRole('searchbox', { name: 'Search icons' }, { timeout: 10_000 }), 'trash')

    expect(await screen.findByRole('button', { name: 'trash' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('says when nothing matches', async () => {
    const user = userEvent.setup()
    render(<IconPicker onValueChange={jest.fn()} />)
    await user.click(screen.getByRole('button', { name: 'Change icon' }))

    await user.type(await screen.findByRole('searchbox', { name: 'Search icons' }, { timeout: 10_000 }), 'qqqqzz')

    expect(await screen.findByText('No icon matches "qqqqzz".')).toBeInTheDocument()
  })
})
