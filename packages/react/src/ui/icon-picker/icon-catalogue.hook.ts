import { useEffect, useSyncExternalStore } from 'react'
import { iconCatalogue, type IconCatalogue, loadIconCatalogue, onIconCatalogue } from './icon-catalogue.store'

const NOT_LOADED = (): null => null

/**
 * Gives the icon catalogue, and starts to load it on first use.
 *
 * @returns The catalogue, or `null` while it loads.
 */
export function useIconCatalogue (): IconCatalogue | null {
  useEffect(() => { void loadIconCatalogue() }, [])

  return useSyncExternalStore(onIconCatalogue, iconCatalogue, NOT_LOADED)
}
