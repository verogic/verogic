import type { Meta, StoryObj } from '@storybook/react-vite'
import type { IconName } from '@verogic/icons/catalogue'
import { IconPicker } from '@verogic/react'
import { type ReactElement, useState } from 'react'

const meta = {
  title:      'Primitives/IconPicker',
  parameters: {
    docs: {
      description: {
        component: 'An icon the person can change. Hover or focus shows a pencil and "Change icon". A click opens a dialog with the search field focused, and the grid filters as the person types. The search uses the icon terms, so "bin" finds the trash icons and "gear" finds settings. Enter picks the first match.',
      },
    },
  },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

/** Keeps the chosen icon in state and shows its name. */
function Example ({ initial, size }: { initial?: IconName, size?: number }): ReactElement {
  const [icon, setIcon] = useState<IconName | undefined>(initial)

  return (
    <div className='flex items-center gap-4 pb-8'>
      <IconPicker value={icon} onValueChange={setIcon} size={size} />
      <span className='text-sm text-muted-foreground'>{icon ?? 'No icon yet'}</span>
    </div>
  )
}

/** A project icon. Hover it, click it, type "bin" or "gear", and pick an icon. */
export const Default: Story = {
  render: () => <Example initial='rocket' />,
}

/** No icon chosen yet: the trigger shows an add-image mark. */
export const Empty: Story = {
  render: () => <Example />,
}

/** A smaller trigger, for a row in a list. */
export const Small: Story = {
  render: () => <Example initial='folder' size={20} />,
}
