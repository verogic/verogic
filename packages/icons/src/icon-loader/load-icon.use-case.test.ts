import { isIconName, loadedIcon, loadIcon } from './load-icon.use-case.ts'

describe('loadIcon', () => {
  it('knows the icon names without loading an icon', () => {
    expect(isIconName('toilet')).toBe(true)
    expect(isIconName('no-such-icon')).toBe(false)
    expect(loadedIcon('toilet')).toBeUndefined()
  })

  it('loads an icon, then gives it at once', async () => {
    const icon = await loadIcon('toilet')

    expect(icon?.displayName).toBe('ToiletIcon')
    expect(loadedIcon('toilet')).toBe(icon)
    await expect(loadIcon('toilet')).resolves.toBe(icon)
  })

  it('gives undefined for an unknown name', async () => {
    await expect(loadIcon('no-such-icon')).resolves.toBeUndefined()
    await expect(loadIcon('constructor')).resolves.toBeUndefined()
  })
})
