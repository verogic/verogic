import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState, type CSSProperties, type ReactElement } from 'react'
import type { IconTone } from '@verogic/icons'
import { DynamicIcon, ICON_CATEGORIES, ICON_NAMES, ICONS, type IconName, searchIcons } from '@verogic/icons/catalogue'

const meta = {
  title:      'Foundations/Icons',
  component:  DynamicIcon,
  parameters: { layout: 'padded' },
  args:       { name: ICON_NAMES[0] ?? '', size: 48, tone: 'brand' },
  argTypes:   {
    name:  { control: 'select', options: ICON_NAMES },
    size:  { control: { type: 'range', min: 12, max: 128, step: 4 } },
    tone:  { control: 'inline-radio', options: ['brand', 'current'] },
    title: { control: 'text' },
  },
} satisfies Meta<typeof DynamicIcon>

export default meta
type Story = StoryObj<typeof meta>

const ALL = 'all'
const CATEGORIES = Object.keys(ICON_CATEGORIES)

/** Every icon with a search box, a category filter and size and tone controls. A click copies the import line. */
function Gallery (): ReactElement {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState(ALL)
  const [size, setSize] = useState(24)
  const [tone, setTone] = useState<IconTone>('brand')
  const [copied, setCopied] = useState('')
  const names: readonly IconName[] = category === ALL ? ICON_NAMES : (ICON_CATEGORIES[category] ?? [])
  const shown = searchIcons(query, names)

  const copy = (name: IconName): void => {
    const line = `import { ${ICONS[name].displayName ?? ''} } from '@verogic/icons'`
    void navigator.clipboard.writeText(line).then(() => {
      setCopied(line)
    })
  }

  return (
    <div className='flex flex-col gap-4'>
      <div className='flex flex-wrap items-center gap-3 text-sm'>
        <input
          type='search'
          aria-label='Search icons'
          placeholder='Search icons'
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
          }}
          className='h-9 w-64 rounded-md border border-border bg-background px-3'
        />
        <select
          aria-label='Category'
          value={category}
          onChange={(event) => {
            setCategory(event.target.value)
          }}
          className='h-9 rounded-md border border-border bg-background px-2'
        >
          <option value={ALL}>All categories</option>
          {CATEGORIES.map((name) => <option key={name} value={name}>{name}</option>)}
        </select>
        <label className='flex items-center gap-2'>
          Size
          <input
            type='range'
            min={16}
            max={64}
            step={8}
            value={size}
            onChange={(event) => {
              setSize(Number(event.target.value))
            }}
          />
          {size}
        </label>
        <select
          aria-label='Tone'
          value={tone}
          onChange={(event) => {
            setTone(event.target.value as IconTone)
          }}
          className='h-9 rounded-md border border-border bg-background px-2'
        >
          <option value='brand'>brand</option>
          <option value='current'>current</option>
        </select>
        <span className='text-muted-foreground'>{shown.length} of {ICON_NAMES.length} icons</span>
      </div>
      <p className='text-xs text-muted-foreground' aria-live='polite'>{copied === '' ? 'Click an icon to copy its import.' : `Copied: ${copied}`}</p>
      <div className='grid grid-cols-[repeat(auto-fill,minmax(112px,1fr))] gap-2'>
        {shown.map((name) => (
          <button
            key={name}
            type='button'
            title={`Copy the import of ${name}`}
            onClick={() => {
              copy(name)
            }}
            className='flex flex-col items-center gap-2 rounded-lg border border-border bg-card p-3 text-xs hover:bg-accent'
          >
            <DynamicIcon name={name} size={size} tone={tone} />
            <span className='break-all text-muted-foreground'>{name}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

/** The gallery of every icon. Search, filter by category, set the size and the tone, and click an icon to copy its import. */
export const AllIcons: Story = {
  render: () => <Gallery />,
}

/** One icon, driven by the controls: name, size, tone and title. */
export const Playground: Story = {}

const SAMPLE = ICON_NAMES.slice(0, 8)

/** The two tones: `brand` uses the theme colours, `current` uses the text colour with an 18 % secondary layer. */
export const Tones: Story = {
  render: () => (
    <div className='flex flex-col gap-3'>
      <div className='flex gap-3'>{SAMPLE.map((name) => <DynamicIcon key={name} name={name} size={32} />)}</div>
      <div className='flex gap-3 text-foreground'>{SAMPLE.map((name) => <DynamicIcon key={name} name={name} size={32} tone='current' />)}</div>
      <div className='flex gap-3 text-destructive'>{SAMPLE.map((name) => <DynamicIcon key={name} name={name} size={32} tone='current' />)}</div>
    </div>
  ),
}

/** The size takes a number of pixels or a CSS length. The icons keep their weight from 16 px. */
export const Sizes: Story = {
  render: () => (
    <div className='flex items-end gap-4'>
      {[16, 20, 24, 32, 48, 64].map((size) => <DynamicIcon key={size} name={SAMPLE[0] ?? ''} size={size} />)}
      <span className='text-2xl'>1.5em <DynamicIcon name={SAMPLE[0] ?? ''} size='1.5em' /></span>
    </div>
  ),
}

/** `--icon-primary` and `--icon-secondary` override the theme colours for one part of the page. */
export const Theming: Story = {
  render: () => (
    <div className='flex gap-3' style={{ '--icon-primary': '#d9480f', '--icon-secondary': '#ffe8cc' } as CSSProperties}>
      {SAMPLE.map((name) => <DynamicIcon key={name} name={name} size={32} />)}
    </div>
  ),
}

/** With a title the icon is an image with an accessible name. Without it the icon is hidden from assistive technology. */
export const Accessibility: Story = {
  args: { title: 'Settings' },
}
