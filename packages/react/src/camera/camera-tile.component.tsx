import { VideoOff } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '../class-names'
import { Badge, type BadgeProps, Spinner } from '../ui'

/** What a camera does now. */
export type CameraState = 'live' | 'recording' | 'loading' | 'offline'

/** The words of a {@link CameraTile}, for another language. */
export interface CameraTileLabels {
  live:      string
  recording: string
  loading:   string
  offline:   string
  /** The name of the button that opens the camera, before the camera's name. */
  open:      string
}

const DEFAULT_LABELS: CameraTileLabels = { live: 'Live', recording: 'Recording', loading: 'Connecting', offline: 'Offline', open: 'Open' }

const badges: Record<CameraState, { variant: BadgeProps['variant'], dot: boolean }> = {
  live:      { variant: 'success', dot: true },
  recording: { variant: 'danger', dot: true },
  loading:   { variant: 'secondary', dot: false },
  offline:   { variant: 'secondary', dot: false },
}

/** Props of {@link CameraTile}. */
export interface CameraTileProps {
  /** The name of the camera, such as "Front door". */
  name:       string
  /** What the camera does now. Default `live`. */
  state?:     CameraState
  /** The picture: a `video` or an `img` element. It fills the tile. It is not shown while `loading` or `offline`. */
  children?:  ReactNode
  /** The time of the picture, already formatted, such as "14:02:31". */
  time?:      ReactNode
  /** What an offline tile says under the icon, such as "No signal since 13:40". */
  message?:   ReactNode
  /** Buttons at the bottom end of the tile, over the picture, such as sound or full screen. */
  actions?:   ReactNode
  /** Called when the person picks the tile, to open the camera. The picture is then one button. */
  onSelect?:  () => void
  /** Draws the brand ring of the camera that is open. */
  selected?:  boolean
  /** The shape of the tile: `video` is 16:9 (default), `classic` is 4:3. */
  aspect?:    'video' | 'classic'
  /** The words of the tile. Default English. */
  labels?:    Partial<CameraTileLabels>
  className?: string
}

/**
 * The live view of one camera: the picture, a state badge with a word (live, recording, connecting or offline),
 * the name and the time on a dark band, and overlay buttons. While the camera connects it shows a spinner; when it
 * is offline it shows an icon and a message in place of the picture. The tile is dark in both themes, like a
 * screen. The app gives the `video` element and its stream.
 *
 * @param props - Name, state, the picture, time, message, actions, select handler, selection, shape and words.
 * @returns The tile.
 */
export function CameraTile ({ name, state = 'live', children, time, message, actions, onSelect, selected = false, aspect = 'video', labels, className }: CameraTileProps) {
  const text = { ...DEFAULT_LABELS, ...labels }
  const badge = badges[state]

  return (
    <figure
      data-slot='camera-tile'
      data-state={state}
      data-selected={selected || undefined}
      className={cn(
        'dark relative m-0 overflow-hidden rounded-xl border bg-background text-foreground',
        aspect === 'video' ? 'aspect-video' : 'aspect-4/3',
        selected && 'ring-2 ring-brand ring-offset-2 ring-offset-background',
        className,
      )}
    >
      {state === 'loading' && <div className='absolute inset-0 grid place-items-center'><Spinner label={text.loading} className='size-6' /></div>}
      {state === 'offline' && (
        <div className='absolute inset-0 flex flex-col items-center justify-center gap-2 px-4 text-center text-[0.8125rem] text-muted-foreground'>
          <VideoOff aria-hidden='true' className='size-7' />
          {message}
        </div>
      )}
      {(state === 'live' || state === 'recording') && <div data-slot='camera-tile-picture' className='absolute inset-0 [&>img]:size-full [&>img]:object-cover [&>video]:size-full [&>video]:object-cover'>{children}</div>}
      {onSelect && (
        <button
          type='button'
          aria-label={`${text.open} ${name}`}
          onClick={onSelect}
          className='absolute inset-0 cursor-pointer border-0 bg-transparent outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset'
        />
      )}
      <Badge variant={badge.variant} dot={badge.dot} className='pointer-events-none absolute start-2 top-2'>{text[state]}</Badge>
      <figcaption className='pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-linear-to-t from-background/85 to-transparent px-3 pt-6 pb-2'>
        <span className='flex min-w-0 flex-col'>
          <span className='truncate text-sm font-medium'>{name}</span>
          {time !== undefined && <span className='text-xs text-muted-foreground tabular-nums'>{time}</span>}
        </span>
        {actions && <span className='pointer-events-auto flex shrink-0 items-center gap-1'>{actions}</span>}
      </figcaption>
    </figure>
  )
}
