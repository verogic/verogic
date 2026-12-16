import { CircleCheck, Info, Megaphone, TriangleAlert, X } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { Button } from '../button'
import { cn } from '../../class-names'

const tones = {
  info:    { box: 'bg-info-soft', icon: 'text-info', Icon: Info },
  success: { box: 'bg-success-soft', icon: 'text-success', Icon: CircleCheck },
  warning: { box: 'bg-warning-soft', icon: 'text-warning', Icon: TriangleAlert },
  danger:  { box: 'bg-destructive-soft', icon: 'text-destructive', Icon: TriangleAlert },
  brand:   { box: 'bg-brand-soft', icon: 'text-brand-text', Icon: Megaphone },
} as const

/** Props of {@link Banner}. */
export interface BannerProps extends ComponentProps<'div'> {
  /** The tone. It sets the colour and the icon. Default `info`. */
  tone?:         keyof typeof tones
  /** Replaces the tone's icon. */
  icon?:         ReactNode
  /** An action after the text, such as a link or a small button. */
  action?:       ReactNode
  /** Shows a close button that calls this. Remove the banner in it. */
  onDismiss?:    () => void
  /** The accessible name of the close button. Default "Dismiss". */
  dismissLabel?: string
}

/**
 * A message strip across the full width of the page or app, for system notices such as planned maintenance or an
 * expired plan. Put it above the page header. Danger and warning banners are announced at once (`role="alert"`);
 * the other tones are polite (`role="status"`). For a message inside the content, use an `Alert`. To animate a
 * dismissed banner, wrap it in `<Presence present={shown} animation='expand'>`: it collapses out like the other
 * verogic rows. When the text has less than 12rem beside the action (a narrow screen, a large text size), the action
 * moves under the text, at the end.
 *
 * @param props - `tone`, `icon`, the text as children, `action`, `onDismiss`, `dismissLabel` and any `div` props.
 * @returns The banner.
 */
export function Banner ({ tone = 'info', icon, action, onDismiss, dismissLabel = 'Dismiss', children, className, ...props }: BannerProps) {
  const { box, icon: iconClass, Icon } = tones[tone]

  return (
    <div
      data-slot='banner'
      role={tone === 'danger' || tone === 'warning' ? 'alert' : 'status'}
      className={cn('flex w-full flex-wrap items-center gap-x-3 gap-y-2 border-b px-4 py-2 text-sm text-foreground', box, className)}
      {...props}
    >
      <span aria-hidden='true' className={cn('flex shrink-0 [&_svg]:size-4', iconClass)}>{icon ?? <Icon />}</span>
      <div className='min-w-0 flex-[1_1_12rem]'>{children}</div>
      {action && <div className='ms-auto max-w-full shrink-0'>{action}</div>}
      {onDismiss && (
        <Button variant='ghost' size='icon-sm' aria-label={dismissLabel} className='-me-2 shrink-0' onClick={onDismiss}>
          <X aria-hidden='true' />
        </Button>
      )}
    </div>
  )
}
