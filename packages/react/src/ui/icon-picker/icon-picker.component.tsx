import type { IconName } from '@verogic/icons/catalogue'
import { ImagePlus, Pencil, Search } from 'lucide-react'
import { type KeyboardEvent, type ReactElement, useDeferredValue, useRef, useState } from 'react'
import { cn } from '../../class-names'
import { Input } from '../field'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../overlay'
import { useIconCatalogue } from './icon-catalogue.hook'

/** Props of {@link IconPicker}. */
export interface IconPickerProps {
  /** The chosen icon name. A stored name that is not an icon shows the empty state. */
  value?:        IconName | (string & Record<never, never>)
  /** Called with the icon that the person picks. */
  onValueChange: (name: IconName) => void
  /** The accessible name of the trigger, and the text that shows on hover. Default "Change icon". */
  label?:        string
  /** The title of the dialog. Default "Choose an icon". */
  title?:        string
  /** The size of the icon in the trigger, in pixels. Default 32. */
  size?:         number
  /** The colour scheme of the icons: `brand` (default) or `current`. */
  tone?:         'brand' | 'current'
  /** Blocks the trigger. */
  disabled?:     boolean
  className?:    string
}

/**
 * An icon that the person can change. On hover or keyboard focus it shows a pencil and the label "Change icon".
 * A click opens a dialog with the search field focused. The grid filters as the person types, with
 * `searchIcons` from `@verogic/icons/catalogue`, so "bin" finds the trash icons. Enter picks the first match.
 *
 * The picker loads every icon of `@verogic/icons`, in its own file, when it first shows. Until then the trigger
 * keeps its size and the dialog says that the icons load. Use it where the icon is data, such as a project icon.
 *
 * @param props - `value`, `onValueChange`, `label`, `title`, `size`, `tone`, `disabled` and a `className`.
 * @returns The trigger and its dialog.
 */
export function IconPicker ({
  value,
  onValueChange,
  label = 'Change icon',
  title = 'Choose an icon',
  size = 32,
  tone = 'brand',
  disabled = false,
  className,
}: IconPickerProps): ReactElement {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const deferred = useDeferredValue(query)
  const searchRef = useRef<HTMLInputElement>(null)
  const catalogue = useIconCatalogue()
  const shown = catalogue === null ? [] : catalogue.searchIcons(deferred)
  const chosen = catalogue !== null && value !== undefined && catalogue.isIconName(value) ? value : undefined
  const waiting = catalogue === null && value !== undefined && value !== ''

  const changeOpen = (next: boolean): void => {
    setOpen(next)
    if (!next) setQuery('')
  }

  const pick = (name: IconName): void => {
    onValueChange(name)
    changeOpen(false)
  }

  const pickFirst = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (catalogue === null || event.key !== 'Enter') return
    const first = catalogue.searchIcons(query)[0]
    if (first === undefined) return
    event.preventDefault()
    pick(first)
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogTrigger
        data-slot='icon-picker'
        disabled={disabled}
        aria-label={label}
        className={cn(
          'group relative inline-flex cursor-pointer items-center justify-center rounded-lg border bg-card p-3 text-foreground outline-none',
          'focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
          className,
        )}
      >
        {chosen === undefined || catalogue === null
          ? (waiting
              ? <span aria-hidden='true' style={{ width: size, height: size }} />
              : <ImagePlus aria-hidden='true' className='text-muted-foreground' style={{ width: size, height: size }} />)
          : <catalogue.DynamicIcon name={chosen} size={size} tone={tone} />}
        <span
          aria-hidden='true'
          className={cn(
            'pointer-events-none absolute inset-0 flex items-center justify-center rounded-lg bg-background/80 opacity-0 transition-opacity',
            'group-hover:opacity-100 group-focus-visible:opacity-100 group-disabled:hidden motion-reduce:transition-none',
          )}
        >
          <Pencil className='size-4' />
        </span>
        <span
          aria-hidden='true'
          className={cn(
            'pointer-events-none absolute top-full start-1/2 z-10 mt-1 -translate-x-1/2 whitespace-nowrap rounded-md bg-popover px-2 py-0.5 text-xs text-popover-foreground shadow-md opacity-0 transition-opacity rtl:translate-x-1/2',
            'group-hover:opacity-100 group-focus-visible:opacity-100 group-disabled:hidden motion-reduce:transition-none',
          )}
        >
          {label}
        </span>
      </DialogTrigger>
      <DialogContent
        className='max-w-2xl'
        onOpenAutoFocus={(event) => {
          event.preventDefault()
          searchRef.current?.focus()
        }}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>Type to filter. Enter picks the first icon.</DialogDescription>
        </DialogHeader>
        <Input
          ref={searchRef}
          type='search'
          aria-label='Search icons'
          placeholder='Search icons, for example "delete" or "gear"'
          startIcon={<Search />}
          value={query}
          onChange={(event) => { setQuery(event.target.value) }}
          onKeyDown={pickFirst}
        />
        <p className='m-0 text-xs text-muted-foreground' aria-live='polite'>
          {catalogue === null ? 'Loading the icons.' : (shown.length === 0 ? `No icon matches "${deferred}".` : `${String(shown.length)} icons`)}
        </p>
        <div role='list' aria-label='Icons' className='grid max-h-[50vh] grid-cols-[repeat(auto-fill,minmax(44px,1fr))] gap-1 overflow-y-auto'>
          {shown.map((name) => (
            <div role='listitem' key={name}>
              <button
                type='button'
                title={name}
                aria-label={name}
                aria-pressed={name === chosen}
                onClick={() => { pick(name) }}
                className={cn(
                  'flex aspect-square w-full cursor-pointer items-center justify-center rounded-md outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring',
                  name === chosen && 'bg-brand-soft',
                )}
              >
                {catalogue === null ? null : <catalogue.DynamicIcon name={name} size={20} tone={tone} />}
              </button>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}
