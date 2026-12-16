import { Avatar as AvatarPrimitive } from 'radix-ui'
import { Children, type ComponentProps, createContext, use } from 'react'
import { cn } from '../../class-names'

/** The size of an {@link Avatar}: 24, 32 or 40 px. */
export type AvatarSize = 'sm' | 'md' | 'lg'

const SIZE: Record<AvatarSize, string> = {
  sm: 'size-6 text-[0.625rem]',
  md: 'size-8 text-xs',
  lg: 'size-10 text-sm',
}

const SizeContext = createContext<AvatarSize>('md')

/** Props of {@link Avatar}. */
export interface AvatarProps extends ComponentProps<typeof AvatarPrimitive.Root> {
  /** The size. Default `md`, or the size of the {@link AvatarGroup} around it. */
  size?: AvatarSize
}

/**
 * The shadcn/ui Avatar root: a circle of 24, 32 or 40 px. Photos crop to the circle.
 *
 * @param props - `size` and Radix Avatar root props.
 * @returns The avatar.
 */
export function Avatar ({ size, className, ...props }: AvatarProps) {
  const groupSize = use(SizeContext)

  return <AvatarPrimitive.Root data-slot='avatar' data-size={size ?? groupSize} className={cn('relative flex shrink-0 overflow-hidden rounded-full', SIZE[size ?? groupSize], className)} {...props} />
}

/**
 * The photo of an {@link Avatar}. It shows only once it has loaded.
 *
 * @param props - Radix Avatar image props.
 * @returns The image.
 */
export function AvatarImage ({ className, ...props }: ComponentProps<typeof AvatarPrimitive.Image>) {
  return <AvatarPrimitive.Image data-slot='avatar-image' className={cn('aspect-square size-full object-cover', className)} {...props} />
}

/**
 * The fallback of an {@link Avatar}: initials on the brand-soft colour. The text size follows the avatar size.
 *
 * @param props - Radix Avatar fallback props.
 * @returns The fallback.
 */
export function AvatarFallback ({ className, ...props }: ComponentProps<typeof AvatarPrimitive.Fallback>) {
  return (
    <AvatarPrimitive.Fallback
      data-slot='avatar-fallback'
      className={cn('flex size-full items-center justify-center rounded-full bg-brand-soft font-semibold text-brand-text', className)}
      {...props}
    />
  )
}

/** Props of {@link AvatarGroup}. */
export interface AvatarGroupProps extends ComponentProps<'div'> {
  /** The most avatars to show. The rest become one "+N" avatar. */
  max?:       number
  /** The size of every avatar in the group. Default `md`. */
  size?:      AvatarSize
  /** The accessible name of the group, such as "Members". */
  label:      string
  /** The accessible name of the "+N" avatar. Default `N more`. */
  moreLabel?: (count: number) => string
}

const groupClassName = [
  // Layout: each avatar after the first overlaps the one before it.
  'flex items-center [&>*:not(:first-child)]:-ms-2',
  // Colour: a ring in the page colour separates the circles.
  '[&>*]:ring-2 [&>*]:ring-background',
]

/**
 * A stack of overlapping avatars, such as the people on a record. With `max`, the avatars over the limit become
 * one "+N" avatar.
 *
 * @param props - `max`, `size`, `label`, `moreLabel`, the {@link Avatar} elements as children, and any `div` props.
 * @returns The group.
 */
export function AvatarGroup ({ max, size = 'md', label, moreLabel = (count) => `${String(count)} more`, className, children, ...props }: AvatarGroupProps) {
  // eslint-disable-next-line @eslint-react/no-children-to-array -- the group must count its avatars to show the rest as one.
  const avatars = Children.toArray(children)
  const shown = max === undefined ? avatars : avatars.slice(0, max)
  const rest = avatars.length - shown.length

  return (
    <SizeContext value={size}>
      <div role='group' aria-label={label} data-slot='avatar-group' className={cn(groupClassName, className)} {...props}>
        {shown}
        {rest > 0 && (
          <Avatar role='img' aria-label={moreLabel(rest)}>
            <AvatarFallback aria-hidden='true' className='bg-muted text-muted-foreground'>+{rest}</AvatarFallback>
          </Avatar>
        )}
      </div>
    </SizeContext>
  )
}
