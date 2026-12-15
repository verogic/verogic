import type { ComponentPropsWithRef, ReactElement } from 'react'
import type { GlyphLayer, GlyphTag } from '../glyph-source/index.ts'

/** The colour scheme of an icon: `brand` uses the theme colours, `current` uses the text colour. */
export type IconTone = 'brand' | 'current'

/** One shape of an icon: the element, its layer and its React attributes. */
export type GlyphNode = readonly [tag: GlyphTag, layer: GlyphLayer, attributes: Readonly<Record<string, string | number>>]

/** The props of every icon component. */
export interface IconProps extends Omit<ComponentPropsWithRef<'svg'>, 'children'> {
  /** The width and height: a number of pixels or a CSS length. Default 24. */
  size?:  number | string
  /** The colour scheme. Default `brand`. */
  tone?:  IconTone
  /** The accessible name. With a title the icon is an image, without it the icon is hidden from assistive technology. */
  title?: string
}

/** The props of the base {@link Icon} component: the icon props and the shapes to draw. */
export interface GlyphIconProps extends IconProps {
  /** The shapes of the icon, in drawing order. */
  nodes: readonly GlyphNode[]
}

/** A component that draws one icon. */
export interface IconComponent {
  (props: IconProps): ReactElement
  /** The component name, for example `ArrowRightIcon`. */
  displayName?: string
}

/**
 * Finds icons by name at run time. The `@verogic/icons/catalogue` entry and the `@verogic/icons/loader` entry
 * both have this shape, so an app can choose one entry and keep the same code.
 */
export interface IconLibrary {
  /**
   * Tells if a string is the name of an icon.
   *
   * @param name - The string to check.
   * @returns `true` when the library has an icon with this name.
   */
  isIconName: (name: string) => boolean
  /**
   * Gives an icon that is ready to draw now.
   *
   * @param name - The icon name.
   * @returns The icon component, or `undefined` when the icon is not loaded or no icon has this name.
   */
  loadedIcon: (name: string) => IconComponent | undefined
  /**
   * Loads an icon.
   *
   * @param name - The icon name.
   * @returns The icon component, or `undefined` when no icon has this name.
   */
  loadIcon:   (name: string) => Promise<IconComponent | undefined>
}
