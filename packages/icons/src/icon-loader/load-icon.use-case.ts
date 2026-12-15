import type { IconName } from '../icon-catalogue/index.ts'
import type { IconComponent } from '../icon/index.ts'
import { ICON_LOADERS } from './icon-loaders.content.ts'

const loaded = new Map<string, IconComponent>()

/**
 * Tells if a string is the name of an icon, without loading any icon.
 *
 * @param name - The string to check.
 * @returns `true` when an icon has this name.
 */
export function isIconName (name: string): name is IconName {
  return Object.hasOwn(ICON_LOADERS, name)
}

/**
 * Gives an icon that an earlier {@link loadIcon} call loaded.
 *
 * @param name - The icon name.
 * @returns The icon component, or `undefined` when it is not loaded yet or no icon has this name.
 */
export function loadedIcon (name: string): IconComponent | undefined {
  return loaded.get(name)
}

/**
 * Loads one icon, in its own small file. Later calls with the same name give the same component at once.
 *
 * @param name - The icon name.
 * @returns The icon component, or `undefined` when no icon has this name.
 */
export async function loadIcon (name: string): Promise<IconComponent | undefined> {
  const cached = loaded.get(name)
  if (cached !== undefined) return cached
  const load = ICON_LOADERS[name]
  if (load === undefined || !isIconName(name)) return undefined
  const { icon } = await load()
  loaded.set(name, icon)

  return icon
}
