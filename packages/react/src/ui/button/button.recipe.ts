import { cva, type VariantProps } from 'class-variance-authority'

/**
 * The Button recipe. Sizes read the surface density (`--control-h`, `--control-px`, `--control-fs`), so the same
 * button is 44 px on the web, 36 px in an app, 28 px on desktop and 48 px on mobile. `xs` and `icon-xs` are for dense
 * panels and toolbars: 10 px below the control height, and never below 20 px. A label wider than the space it has
 * (a narrow screen, a large text size) wraps onto more lines and the button grows taller, so it never widens the page.
 *
 * Hover, focus and press show a state layer instead of a ring: a tint of the label colour (8 %, 12 %, 16 %) that grows
 * in over the button. Keyboard focus adds a mark where the tint alone is weak: a thin outline on borderless buttons,
 * a darker border on outline buttons, a ring around filled ones and a soft brand tint behind a link.
 */
export const buttonVariants = cva(
  [
    'inline-flex max-w-full shrink-0 cursor-pointer items-center justify-center gap-2 text-center leading-tight [overflow-wrap:anywhere] rounded-md border border-transparent font-medium no-underline',
    'relative isolate transition-[background-color,border-color,box-shadow,color] duration-150 ease-out outline-none motion-reduce:transition-none',
    'before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:bg-current before:opacity-0 before:scale-90',
    'before:transition-[opacity,scale] before:duration-150 before:ease-out motion-reduce:before:transition-none',
    'hover:before:scale-100 hover:before:opacity-8 focus-visible:before:scale-100 focus-visible:before:opacity-12 active:before:opacity-16',
    'disabled:pointer-events-none disabled:opacity-50 aria-busy:cursor-progress',
    '[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
  ],
  {
    variants: {
      variant: {
        default:     'bg-primary text-primary-foreground shadow-xs focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        secondary:   'bg-secondary text-secondary-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        outline:     'border-input bg-background text-foreground shadow-xs focus-visible:border-foreground/70',
        ghost:       'bg-transparent text-foreground focus-visible:border-foreground/50',
        destructive: 'bg-destructive text-destructive-foreground shadow-xs focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        link:        'bg-transparent text-brand-text underline underline-offset-3 before:hidden focus-visible:rounded-sm focus-visible:bg-brand-soft focus-visible:decoration-2',
      },
      size: {
        'default': 'min-h-(--control-h) px-(--control-px) py-1 text-(length:--control-fs)',
        'xs':      'h-[max(20px,calc(var(--control-h)-10px))] gap-1 rounded-sm px-[max(6px,calc(var(--control-px)-6px))] text-xs [&_svg]:size-3.5',
        'sm':      'min-h-[calc(var(--control-h)-6px)] px-[calc(var(--control-px)-4px)] py-1 text-[0.8125rem]',
        'lg':      'min-h-[calc(var(--control-h)+8px)] px-[calc(var(--control-px)+6px)] py-1 text-base',
        'icon':    'size-(--control-h)',
        'icon-sm': 'size-[calc(var(--control-h)-6px)]',
        'icon-xs': 'size-[max(20px,calc(var(--control-h)-10px))] rounded-sm [&_svg]:size-3.5',
      },
    },
    compoundVariants: [{ variant: 'link', class: 'h-auto min-h-0 px-0 py-0' }],
    defaultVariants:  { variant: 'default', size: 'default' },
  },
)

/** The variant and size options of {@link buttonVariants}. */
export type ButtonVariants = VariantProps<typeof buttonVariants>
