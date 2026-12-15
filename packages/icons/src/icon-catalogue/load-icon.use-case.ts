import type { IconComponent } from '../icon/index.ts'
import { ICONS } from './icon-catalogue.content.ts'
import { isIconName } from './icon-name.validator.ts'

/**
 * Gives an icon by name. The catalogue holds every icon, so each icon is ready at once.
 *
 * @param name - The icon name.
 * @returns The icon component, or `undefined` when no icon has this name.
 */
export function loadedIcon (name: string): IconComponent | undefined {
  return isIconName(name) ? ICONS[name] : undefined
}

/**
 * Gives an icon by name, with the same shape as `loadIcon` of `@verogic/icons/loader`.
 *
 * @param name - The icon name.
 * @returns The icon component, or `undefined` when no icon has this name.
 */
export async function loadIcon (name: string): Promise<IconComponent | undefined> {
  return loadedIcon(name)
}
