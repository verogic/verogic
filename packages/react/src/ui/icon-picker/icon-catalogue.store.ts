import type * as Catalogue from '@verogic/icons/catalogue'

/** The `@verogic/icons/catalogue` entry: every icon, and the icon search. */
export type IconCatalogue = typeof Catalogue

let catalogue: IconCatalogue | null = null
let loading: Promise<IconCatalogue> | null = null
const listeners = new Set<() => void>()

/**
 * Gives the catalogue when it has loaded.
 *
 * @returns The catalogue, or `null` while it is not loaded.
 */
export function iconCatalogue (): IconCatalogue | null {
  return catalogue
}

/**
 * Loads the catalogue once, in its own file, so an app does not download every icon before it needs one.
 *
 * @returns The catalogue.
 */
export async function loadIconCatalogue (): Promise<IconCatalogue> {
  loading ??= (async () => {
    const loaded = await import('@verogic/icons/catalogue')
    catalogue = loaded
    for (const listener of listeners) listener()

    return loaded
  })()

  return loading
}

/**
 * Listens for the catalogue to load.
 *
 * @param listener - Called when the catalogue has loaded.
 * @returns A function that stops the listener.
 */
export function onIconCatalogue (listener: () => void): () => void {
  listeners.add(listener)

  return () => { listeners.delete(listener) }
}
