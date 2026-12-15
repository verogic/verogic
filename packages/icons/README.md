# @verogic/icons

verogic duotone icons for React. Each icon is one component. Bundlers keep only the icons that you import.

## Install

```sh
npm install @verogic/icons
```

The package needs React 19 (a peer dependency). It needs no stylesheet.

## Use

```tsx
import { ArrowRightIcon, SettingsIcon } from '@verogic/icons'

<ArrowRightIcon />
<SettingsIcon size={16} tone='current' title='Settings' />
```

Every icon takes these props, and all other SVG props (`className`, `onClick`, `ref`, `style` and more):

| Prop | Type | Default | Use |
|---|---|---|---|
| `size` | number or CSS length | `24` | The width and height: `16`, `'1.5em'`, `'100%'`. |
| `tone` | `'brand'` or `'current'` | `'brand'` | The colour scheme. See [Tones](#tones). |
| `title` | string | none | The accessible name. See [Accessibility](#accessibility). |

The component name is the icon name in PascalCase with an `Icon` suffix: `arrow-right` gives `ArrowRightIcon`.

`Icon` is the base component. It draws a list of shapes. `createIcon(name, nodes)` makes a component from a
name and a list of shapes. Use them for an icon that is not in the package.

## Tones

Each icon has two layers: a primary layer for the marks that name the icon, and a secondary layer for bodies
and backgrounds.

- `brand` paints the primary layer in the theme colour `--brand`. The secondary layer mixes 30 % of `--brand`
  into `--brand-soft`, so it shows on light and dark backgrounds. Without these variables, the primary layer
  uses the text colour and the secondary layer uses 30 % of it.
- `current` paints the primary layer in the text colour and the secondary layer in 18 % of the text colour.
  Use it in buttons, menus and text, where the icon must follow the text colour.

## Theming

Set `--icon-primary` and `--icon-secondary` to override the colours of the `brand` tone. They apply to every
icon inside the element:

```css
.warning-panel {
  --icon-primary: #d9480f;
  --icon-secondary: #ffe8cc;
}
```

The colours are inline SVG attributes with CSS variable fallbacks. Thus an icon works with no stylesheet,
and a stylesheet can change all icons with two variables.

## Accessibility

- Without `title`, the icon has `aria-hidden="true"`. Use this form when text beside the icon gives the meaning.
- With `title`, the icon has `role="img"` and a `<title>`, which gives its accessible name. Use this form when
  the icon is alone, for example in an icon button without text.

## The catalogue entry

`@verogic/icons/catalogue` holds every icon in one module. Use it for pickers and galleries, where the icon
name is data, for example the pargic project-icon picker. It adds every icon to the bundle, so do not use it
for icons that you know at build time.

```tsx
import { DynamicIcon, ICON_CATEGORIES, ICONS, isIconName } from '@verogic/icons/catalogue'

<DynamicIcon name={project.icon} size={20} />
```

| Export | Is |
|---|---|
| `DynamicIcon` | Draws the icon with the `name` prop. It draws nothing when no icon has that name. |
| `ICONS` | Every icon component, by icon name. |
| `ICON_CATEGORIES` | The icon names of each category, for example `arrows` or `files`. |
| `ICON_NAMES` | Every icon name. `IconName` is the type of one name. |
| `isIconName` | Tells if a string is an icon name, for example a stored value. |
| `searchIcons` | Finds icons by a search text, best match first. See [Search](#search). |
| `iconSearchTerms` | The words and terms that find one icon. |
| `WORD_TERMS` | The search terms of each name word, for example `trash` gives `bin`, `delete` and `remove`. |
| `loadedIcon`, `loadIcon` | Give the icon component of a name, in the `IconLibrary` shape of the loader entry. |

## The loader entry

`@verogic/icons/loader` loads one icon at a time. Each icon is its own small module, so a bundler puts each
icon in its own file, and an app downloads only the icons that it shows. Use it where the icon names are data
but a screen shows few of them, for example the icons that a person chose for a list.

```ts
import { isIconName, loadedIcon, loadIcon } from '@verogic/icons/loader'

const Icon = loadedIcon(name) ?? await loadIcon(name)
```

| Export | Is |
|---|---|
| `isIconName` | Tells if a string is an icon name. It loads no icon. |
| `loadIcon` | Loads one icon. It gives `undefined` when no icon has that name. |
| `loadedIcon` | Gives an icon that `loadIcon` loaded, at once, for example during a render. |

The build of an app that imports the loader has one file for each icon, about 1500 small files. A web app
that caches its files for offline use must not precache them all: cache them when they load. An app that
does not import the loader, such as a desktop app, gets none of these files.

The catalogue entry and the loader entry both match the `IconLibrary` type of the main entry, so an app can
choose its entry in one place:

```ts
import type { IconLibrary } from '@verogic/icons'

const library: IconLibrary = await import('@verogic/icons/loader')   // or '@verogic/icons/catalogue'
```

## Search

`searchIcons(query)` does not need the exact icon name. Every word of the query must match a word of the
icon name, one of its terms or its category, by the whole word, its start or a part of three letters or more.
A word of four letters or more may have one typing error. Exact names come first, then name words, then terms.

```ts
searchIcons('bin')       // ['trash', 'trash-x', ..., 'recycle', ...]
searchIcons('gear')      // ['cog', 'settings', ...]
searchIcons('sertings')  // ['settings', ...]
```

To make a search find an icon by a new word, add the word to the name word's list in
`src/icon-search/icon-terms.content.ts`.

## Add an icon

1. Draw the icon in `svg/<category>/<name>.svg`. The name is kebab-case and unique across all categories.
2. Follow [STYLE.md](STYLE.md): the root element, the four layer classes (`p`, `pk`, `s`, `sk`), the weights
   and the shape rules.
3. Run `npm run icons`. The command checks every source against STYLE.md and writes the generated modules.
   When a source breaks a rule, the command lists every problem and writes nothing.
4. Review the contact sheet at 16, 24 and 48 px, in both tones and in the dark theme:
   `node tools/contact-sheet.mjs sheet.png svg/<category>`.

`npm run build` runs `npm run icons` first.

## Package layout

| Path | Holds |
|---|---|
| `svg/` | The icon sources, one folder per category. |
| `tools/build-icons.mjs` | The generator. It imports the validator from `src/glyph-source` (Node 24 strips the types). |
| `src/glyph-source/` | The source checks of STYLE.md, and the component name of an icon. |
| `src/icon/` | `Icon`, `createIcon` and the tone colours. |
| `src/glyphs/` | Generated: one component per icon, in `glyph-icons.component.tsx`. |
| `src/icon-catalogue/` | `DynamicIcon` and the generated catalogue, `icon-catalogue.content.ts`. |
| `src/icon-search/` | `searchIcons` and the hand-written search terms, `icon-terms.content.ts`. |
| `src/icon-loader/` | `loadIcon`, the generated loaders, `icon-loaders.content.ts`, and one generated module per icon in `glyph-files/`. |

Do not edit the generated files. Run `npm run icons` instead.

## Exception to the slice rules

- Path: `src/catalogue.ts`.
- Rule waived: only `index.ts` and `main.ts` sit at the root of `src` (`vertical-slices/file-role`).
- Constraint: the file is the second package entry, `@verogic/icons/catalogue`. The package export map and
  the Storybook alias name this path. It only re-exports the `icon-catalogue` and `icon-search` slices.
- Owner: the verogic design system. Permanent while the package has two entries.

- Path: `src/loader.ts`.
- Rule waived: only `index.ts` and `main.ts` sit at the root of `src` (`vertical-slices/file-role`).
- Constraint: the file is the third package entry, `@verogic/icons/loader`. The package export map names this
  path. It only re-exports the `icon-loader` slice.
- Owner: the verogic design system. Permanent while the package has the loader entry.

- Path: `src/icon-loader/icon-loaders.content.ts`, generated.
- Rule waived: a slice is reached through its index (`vertical-slices/no-deep-import`).
- Constraint: the file imports each module of `glyph-files/` on its own. An index would join the modules again,
  and a bundler could not split them into one file per icon.
- Owner: the verogic design system. Permanent while the loader splits the icons.

## License

MIT. See [LICENSE](LICENSE).
