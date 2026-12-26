import { Pause, Play, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '../class-names'
import { formatTimecode } from '../timecode'
import { Button, Progress, Slider } from '../ui'

/** The names of the buttons of {@link MediaControls}, for another language. */
export interface MediaControlsLabels {
  previous: string
  play:     string
  pause:    string
  next:     string
  mute:     string
  unmute:   string
  volume:   string
  progress: string
}

const DEFAULT_LABELS: MediaControlsLabels = { previous: 'Previous', play: 'Play', pause: 'Pause', next: 'Next', mute: 'Mute', unmute: 'Unmute', volume: 'Volume', progress: 'Progress' }

/** Props of {@link MediaControls}. */
export interface MediaControlsProps {
  /** The name of the player for assistive technology, such as "Kitchen speaker". */
  label:           string
  /** What plays, such as a song or a programme. */
  title?:          ReactNode
  /** A second line, such as the artist, the app or the channel. */
  subtitle?:       ReactNode
  /** A picture of what plays, such as an `img` of the cover. It is shown at 48 px. */
  artwork?:        ReactNode
  /** True while it plays. */
  playing:         boolean
  /** Called when the person presses play or pause. */
  onPlayPause:     () => void
  /** Called for the previous item. Without it, the button is not shown. */
  onPrevious?:     () => void
  /** Called for the next item. Without it, the button is not shown. */
  onNext?:         () => void
  /** The volume, from 0 to 100. Without it, the volume row is not shown. */
  volume?:         number
  /** Called with the volume while the thumb moves. */
  onVolumeChange?: (volume: number) => void
  /** Called with the volume when the person lets the thumb go. Send it to a device here. */
  onVolumeCommit?: (volume: number) => void
  /** True while the sound is off. */
  muted?:          boolean
  /** Called when the person presses the mute button. Without it, the button is not shown. */
  onMutedChange?:  (muted: boolean) => void
  /** How far it is, in seconds. With `duration`, a progress bar shows under the title. */
  position?:       number
  /** The length of what plays, in seconds. */
  duration?:       number
  /** Turns every control off, for a player that does not answer. */
  disabled?:       boolean
  /** More controls under the volume, such as a `Select` for the app or the channel of a TV. */
  children?:       ReactNode
  /** The names of the buttons. Default English. */
  labels?:         Partial<MediaControlsLabels>
  className?:      string
}

/**
 * The controls of a media player, such as a speaker or a TV: what plays, the transport buttons (previous, play or
 * pause, next), a progress bar and the volume with a mute button. A part without its handler or value is not
 * shown, so the same component fits a speaker that only plays and a player with every function. Put a `Select` for
 * the source, the app or the channel in the children.
 *
 * @param props - The label, what plays, the play state and handlers, the volume, the position, and extra controls.
 * @returns The controls.
 */
export function MediaControls ({ label, title, subtitle, artwork, playing, onPlayPause, onPrevious, onNext, volume, onVolumeChange, onVolumeCommit, muted = false, onMutedChange, position, duration, disabled = false, children, labels, className }: MediaControlsProps) {
  const text = { ...DEFAULT_LABELS, ...labels }
  const hasProgress = position !== undefined && duration !== undefined && duration > 0

  return (
    <div data-slot='media-controls' role='group' aria-label={label} className={cn('flex flex-col gap-3', className)}>
      {(title !== undefined || artwork !== undefined) && (
        <div className='flex items-center gap-3'>
          {artwork !== undefined && <span className='grid size-12 shrink-0 place-items-center overflow-hidden rounded-md bg-muted [&_img]:size-full [&_img]:object-cover'>{artwork}</span>}
          <span className='flex min-w-0 flex-col'>
            <span data-slot='media-controls-title' className='truncate text-sm font-medium'>{title}</span>
            {subtitle !== undefined && <span className='truncate text-[0.8125rem] text-muted-foreground'>{subtitle}</span>}
          </span>
        </div>
      )}
      {hasProgress && (
        <div className='flex items-center gap-2 text-xs text-muted-foreground tabular-nums'>
          <span>{formatTimecode(position)}</span>
          <Progress value={position} max={duration} aria-label={text.progress} />
          <span>{formatTimecode(duration)}</span>
        </div>
      )}
      <div className='flex items-center justify-center gap-2'>
        {onPrevious && <Button variant='ghost' size='icon' aria-label={text.previous} disabled={disabled} onClick={onPrevious}><SkipBack /></Button>}
        <Button size='icon' className='rounded-full' aria-label={playing ? text.pause : text.play} aria-pressed={playing} disabled={disabled} onClick={onPlayPause}>
          {playing ? <Pause /> : <Play />}
        </Button>
        {onNext && <Button variant='ghost' size='icon' aria-label={text.next} disabled={disabled} onClick={onNext}><SkipForward /></Button>}
      </div>
      {volume !== undefined && (
        <div className='flex items-center gap-2'>
          {onMutedChange
            ? (
                <Button variant='ghost' size='icon-sm' aria-label={muted ? text.unmute : text.mute} aria-pressed={muted} disabled={disabled} onClick={() => { onMutedChange(!muted) }}>
                  {muted ? <VolumeX /> : <Volume2 />}
                </Button>
              )
            : <Volume2 aria-hidden='true' className='size-4 shrink-0 text-muted-foreground' />}
          <Slider
            aria-label={text.volume}
            value={[muted ? 0 : volume]}
            min={0}
            max={100}
            disabled={disabled}
            formatValue={(value) => `${String(Math.round(value))} %`}
            onValueChange={([next = 0]) => onVolumeChange?.(next)}
            onValueCommit={([next = 0]) => onVolumeCommit?.(next)}
          />
        </div>
      )}
      {children}
    </div>
  )
}
