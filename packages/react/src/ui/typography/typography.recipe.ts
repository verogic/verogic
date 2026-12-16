import { cva, type VariantProps } from 'class-variance-authority'

/**
 * The Heading recipe. Each size uses a `type-*` utility of the token sheet, so headings match the type scale in every
 * product. The size is apart from the level: the level gives the document outline, the size gives the look.
 */
export const headingVariants = cva('m-0 text-balance text-foreground', {
  variants: {
    size: {
      display: 'type-display',
      h1:      'type-h1',
      h2:      'type-h2',
      h3:      'type-h3',
      h4:      'type-h4',
    },
  },
  defaultVariants: { size: 'h2' },
})

/** The variant options of {@link headingVariants}. */
export type HeadingVariants = VariantProps<typeof headingVariants>

/** A heading size. */
export type HeadingSize = NonNullable<HeadingVariants['size']>

/**
 * The Text recipe: body copy in the sizes, tones and weights of the system. The default tone adds no colour, so the
 * text takes the colour of its parent.
 */
export const textVariants = cva('m-0', {
  variants: {
    size: {
      xs:   'text-xs',
      sm:   'text-[0.8125rem]',
      md:   'text-sm',
      lg:   'text-base',
      lead: 'type-lead',
    },
    tone: {
      default: '',
      muted:   'text-muted-foreground',
      brand:   'text-brand-text',
      success: 'text-success',
      warning: 'text-warning',
      danger:  'text-destructive',
      info:    'text-info',
    },
    weight: {
      regular:  'font-normal',
      medium:   'font-medium',
      semibold: 'font-semibold',
      bold:     'font-bold',
    },
    truncate: {
      true:  'truncate',
      false: '',
    },
  },
  defaultVariants: { size: 'md', tone: 'default', truncate: false },
})

/** The variant options of {@link textVariants}. */
export type TextVariants = VariantProps<typeof textVariants>

/** The line counts that `lineClamp` accepts. Each one is a static class, so Tailwind finds it. */
export const LINE_CLAMP_CLASS = {
  1: 'line-clamp-1',
  2: 'line-clamp-2',
  3: 'line-clamp-3',
  4: 'line-clamp-4',
  5: 'line-clamp-5',
  6: 'line-clamp-6',
} as const

/** A line count for `lineClamp`. */
export type LineClamp = keyof typeof LINE_CLAMP_CLASS
