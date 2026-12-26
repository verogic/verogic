# Use the verogic components in a product

This guide sets up a product (pargic, daygic, ingic, loregic, loomgic, ennegic, heagic, voigic or the website) to use the verogic design
system. The last part replaces Chakra UI in an app that uses it today, such as the pargic Studio and portal.

The package is `@verogic/react`, public on the npm registry. It needs no token or registry setting.

## 1. Install

```sh
npm install @verogic/react
```

The package needs React 19 and React DOM 19 as peers.

**Before the first release**, link the sibling checkout and build it once:

```jsonc
// package.json of the product
"@verogic/react": "file:../verogic/packages/react"
```

```sh
cd ../verogic && npm install && smith build -p react
```

Run `smith build -p react` in the verogic repo again after each change you want the product to see.

## 2. Add the styles

### With Tailwind CSS v4 (recommended)

Install Tailwind and its Vite plugin, then add the plugin to `vite.config.ts`:

```sh
npm install -D tailwindcss @tailwindcss/vite
```

```ts
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({ plugins: [react(), tailwindcss()] })
```

Create the app stylesheet and import it once in `main.tsx`:

```css
/* src/app.css */
@import "tailwindcss";
@import "@verogic/react/tokens.css";
@import "@verogic/react/fonts.css";

/* Tailwind generates only the classes it finds. This line makes it read the component library too. */
@source "../node_modules/@verogic/react";
```

```ts
// src/main.tsx
import './app.css'
```

Now the product's own code can use the same classes: `bg-background`, `text-muted-foreground`, `bg-brand`,
`text-brand-text`, `border-border`, the family palette (`bg-orange-500`, `text-pink-700`), `font-display`,
`type-h1` and `dark:` variants.

### Without Tailwind

```ts
import '@verogic/react/styles.css'
import '@verogic/react/fonts.css'
```

The compiled stylesheet holds every class the components use, but no more. Product code then styles itself with
the CSS variables (`var(--background)`, `var(--brand)`).

## 3. Set the product, theme and density

Set the switches on `<html>`, so menus, dialogs and toasts (which render in a portal under `<body>`) follow them.

```html
<!-- index.html of daygic -->
<html lang="en" data-product="daygic" class="d-mob">
```

| Product | Surface | `<html>` |
|---|---|---|
| Website | web | `data-product="verogic" class="d-web"` |
| pargic portal and Studio | app | `data-product="pargic" class="d-app"` |
| loomgic studio (Tauri) | desktop | `data-product="loomgic" class="d-desk dark"` |
| daygic and ingic apps | mobile | `data-product="daygic" class="d-mob"` |

Toggle the dark theme with the `dark` class:

```ts
document.documentElement.classList.toggle('dark', prefersDark)
```

For one region with other settings, such as a light card in a dark page or a product card in another accent, wrap
it in `ThemeRoot`:

```tsx
import { ThemeRoot } from '@verogic/react'

<ThemeRoot product='ingic' scheme='light' density='app'>…</ThemeRoot>
```

## 4. Use the components

```tsx
import { Button, Field, Input, PageHeader, StatusBadge } from '@verogic/react'

export function RecipeHeader () {
  return (
    <PageHeader
      title='Supplier invoices'
      description='Every run of this recipe.'
      actions={<Button>Run now</Button>}
    />
  )
}
```

Browse every component, its props and full example screens in the Storybook at
<https://verogic.github.io/verogic/>, or run it locally with `smith dev -p storybook` in
the verogic repo. Each story has the code that renders it.

### Fields with the label beside the control

`Field` puts the label above the control. For a short control (a number input, a select, a time input, a switch),
`orientation='horizontal'` puts the label at the start and the control at the end of one line. The label wraps;
the control keeps its natural width. Give a text input a width with its own `className`. The hint and the error go
under both. The ARIA wiring is the same in both orientations.

```tsx
<Field orientation='horizontal' label='Servings' hint='For the whole week.'>
  <NumberInput defaultValue={2} min={1} />
</Field>
<Field orientation='horizontal' label='Name'><Input className='w-36' /></Field>
```

### Glass bars

`BottomNav` takes `translucent`, and `AppShell` takes `translucentTopBar`. The bar becomes glass: the background
token at 70 %, blurred by 10 px and saturated behind, like the iOS bars. Where the browser has no `backdrop-filter`,
the bar is solid. At 70 % the muted and brand labels keep WCAG AA contrast over mid-tone content. Set
`--glass-bar-opacity` and `--glass-bar-blur` on the bar or a parent to change them. At 88 % the labels keep AA over any
content, in light and dark.

The content must scroll under the bar:

- `AppShell` does it for you. It floats the bar over the page and adds the bar's height (56 px) to the page's top
  padding. The page needs no padding of its own. With `AppShellBody`, the header and body start under the bar.
- `BottomNav` does not position itself. Fix it to the bottom, and pad the end of the scrolling content by its height
  and the safe area:

```tsx
<main className='pb-[calc(4rem+env(safe-area-inset-bottom))]'>…</main>
<BottomNav items={tabs} translucent className='fixed inset-x-0 bottom-0' />
```

### Liquid glass

`BottomNav` takes `lens`, and `MobileMenu` takes `lens` (`SiteHeader` passes it as `menuLens`). The tab bar becomes a
floating pill, and the menu a floating panel, of liquid glass like iOS: the background token at 24 %
(`--glass-lens-opacity`), a light 2 px blur with more colour and light behind, a bright rim that is strongest at the
top-left and bottom-right edges, and a soft shadow (`--glass-lens-shadow`). In Chromium the rim also bends what is
behind it, like a lens, and splits the colours a little there: an SVG displacement map made to the element's size, in
`backdrop-filter`. Safari and Firefox show the same glass without the bend. With reduced transparency in the system,
or without `backdrop-filter`, the glass is solid.

At 24 % the labels can fall below WCAG AA over busy content. Raise `--glass-lens-opacity` (70 % keeps AA over
mid-tone content). The lens menu grows out of its corner instead of the circle reveal, because a clip path on the
panel or a parent would hide the page behind the glass. For another glass element, use `useLiquidGlass` and
`LiquidGlassFilter`.

Every overlay panel is liquid glass too: dialogs, alert dialogs, sheets, drawers, popovers, hover cards, drop-down,
context and menubar menus, selects, the command palette, the navigation menu panel and toasts. They use the
`glass-surface` utility: the popover token at 64 % (`--glass-surface-opacity`), blurred by 14 px and saturated, with a
bright rim on top of the panel's own shadow, and the same lens bend in Chromium. Tooltips stay solid, because they are
small and must stay legible. For another panel, give it `glass-surface` and use `useGlassSurface(ref, style)`, which
returns the ref, the style and the filter to render inside it.

For a top bar that content scrolls under, `glass-edge` draws the iOS scroll edge: no border, and clear glass that
reaches 24 px below the bar. Its tint (`--glass-edge-opacity`, 55 % at the top) and its 4 px blur (`--glass-edge-blur`)
fade out to the bottom, so the content stays visible and blurs softly into the bar. To let that glass also cover the status
bar in a home-screen web app:

1. Add `viewport-fit=cover` to the viewport meta tag.
2. Add `<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />`.
3. Give the bar `pt-[env(safe-area-inset-top)]` and add the inset to its height, for example
   `h-[calc(3.5rem+env(safe-area-inset-top))]`.

On Android, use the Material 3 bars instead of glass, because Android apps have no glass. `BottomNav` takes
`material`: a solid tonal bar (`--surface-container`) with no border, and a pill behind the current tab's icon. The
`bar-tonal` utility draws the Material top bar: the background colour, with no border, that turns to
`--surface-container` once the page scrolls 24 px. Set `theme-color` to the background colour, with one meta tag for
each colour scheme, so the status bar of an installed web app matches the top bar.

## 5. Replace Chakra UI

pargic Studio uses Chakra UI v3 in about 375 files, with its own theme in `src/shared/pargic-theme`. Replace it
slice by slice, not in one change. Chakra and the verogic components can run side by side while you move.

### Step 1: run both side by side

1. Install Tailwind and the package (sections 1 to 3), but import Tailwind without its preflight, because Chakra
   already resets the page:

   ```css
   /* src/app.css while Chakra is still in the app */
   @layer theme, base, components, utilities;
   @import "tailwindcss/theme.css" layer(theme);
   @import "tailwindcss/utilities.css" layer(utilities);
   @import "@verogic/react/tokens.css";
   @import "@verogic/react/fonts.css";
   @source "../node_modules/@verogic/react";
   ```

2. Set `data-product="pargic" class="d-app"` on `<html>`. Chakra already uses the `dark` class for its dark mode,
   so one class switches both.
3. Keep `ChakraProvider` at the root until the last Chakra import is gone.

### Step 2: move a slice at a time

Move one feature slice per pull request, leaf components first, then pages, then the app shell. In each slice,
change only the imports and markup, and keep behaviour and tests the same. Testing Library queries by role and
label, so most tests stay as they are. Remove the `ChakraProvider` wrapper from a test once its subject has no
Chakra left.

| Chakra UI | verogic |
|---|---|
| `Box`, `Flex`, `Stack`, `HStack`, `VStack`, `Grid`, `SimpleGrid`, `Group`, `ButtonGroup` | A `div` (or a semantic element) with Tailwind classes: `flex gap-2`, `flex flex-col gap-4`, `grid grid-cols-3 gap-4` |
| `Text`, `Heading`, `Code`, `List` | `p`, `span`, `h1` to `h4`, `code`, `ul` with `type-h1` to `type-h4`, `type-lead`, `text-[13px]`, `font-mono` |
| `Button` | `Button` (variants `default`, `secondary`, `outline`, `ghost`, `destructive`, `link`; sizes `xs`, `sm`, `default`, `lg`, `icon-xs`, `icon-sm`, `icon`; Chakra `2xs` and `xs` map to `xs`) |
| `IconButton` | `Button size='icon'` with `aria-label` |
| `CloseButton` | `Button variant='ghost' size='icon-sm' aria-label='Close'` with the lucide `X` icon |
| `Badge`, `Tag` | `Badge` (variants `brand`, `success`, `warning`, `danger`, `info`, `outline`, `secondary`); for a run status, `StatusBadge` |
| `Input`, `InputGroup` | `Input`, with `startIcon` for a leading icon |
| `Textarea` | `Textarea` |
| `Field.Root`, `Field.Label`, `Field.HelperText`, `Field.ErrorText` | `<Field label hint error>` around the control; it wires the id and ARIA |
| `Fieldset` | `fieldset` and `legend` around several `Field`s |
| `NativeSelect`, `Select` with `createListCollection` | `Select`, `SelectTrigger`, `SelectValue`, `SelectContent`, `SelectItem` |
| `Checkbox`, `Switch`, `RadioGroup` | `Checkbox`, `Switch`, `RadioGroup` and `RadioGroupItem`, labelled with `Label` |
| `SegmentGroup` | `ToggleGroup type='single'` |
| `Tabs` | `Tabs`, `TabsList` (`variant='pill'` in a panel, `'underline'` in a header, `'outline'` for documents; `fitted`; `orientation='vertical'` on `Tabs`), `TabsTrigger` (`count`, `onClose`), `TabsContent` |
| `TagsInput` | `TagsInput` (`validate`, `max`, `onReject`) |
| `Combobox` | `Combobox` with `options` (eager) or `loadOptions` (lazy), `multiple` for tags, `createOption` for free text |
| `FileUpload` dropzone over the page | `usePageDrop` and `FileDropOverlay` |
| `FormatNumber`, `FormatByte`, `LocaleProvider` | `@verogic/i18n`: `FormatNumber`, `FormatDate`, `FormatRelativeTime`, `FormatList`, `I18nProvider` |
| `For` | `array.map()` |
| Icons from `react-icons` or `lucide-react` | `@verogic/icons` |
| `Menu` | `DropdownMenu`; a right-click menu is `ContextMenu` |
| `Popover` | `Popover` |
| `Dialog` | `Dialog`; a confirmation that needs an answer is `AlertDialog` |
| `Drawer` | `Sheet` from a side; on mobile, the bottom-sheet `Drawer` |
| `Portal` | The overlays portal themselves. For your own top layer, use `Portal` |
| `Alert` | `Alert tone='info'`, `'success'`, `'warning'` or `'danger'` |
| `Spinner` | `Spinner`, or `Skeleton` blocks shaped like the content |
| Chakra toaster (`createToaster`) | Mount `Toaster` once and call `toast()` from `sonner` |
| `Card` | `Card`, `CardHeader`, `CardTitle`, `CardContent`, `CardFooter` |
| `Table` | `Table` parts, or `RecordsTable` for rows with selection and row actions |
| `Splitter` | `ResizablePanelGroup`, `ResizablePanel`, `ResizableHandle` |
| `Kbd`, `Avatar` | `Kbd`, `Avatar` and `AvatarFallback` |
| `Image`, `Link` | `img`, `a`, or `Button asChild variant='link'` around a router link |
| `VisuallyHidden` | the `sr-only` class |
| `chakra()` factory, `defineRecipe`, `defineSlotRecipe`, `useSlotRecipe` | A `cva` recipe in a `.recipe.ts` file, applied with `cn()` |

Style props map to Tailwind classes. The spacing scales are the same (Chakra `4` and Tailwind `4` are both 16 px),
so the numbers carry over.

| Chakra prop | Tailwind class |
|---|---|
| `gap='4'`, `p='6'`, `px='3'` | `gap-4`, `p-6`, `px-3` |
| `color='fg.muted'` | `text-muted-foreground` |
| `bg='bg.canvas'`, `bg='bg.panel'` | `bg-canvas`, `bg-card` |
| `borderColor='border'`, `borderWidth='1px'` | `border` |
| `colorPalette='brand'` | Nothing: the accent comes from `data-product` |
| `_dark={{ … }}` | `dark:` classes |
| `{{ base: 'column', md: 'row' }}` | `flex-col md:flex-row` |
| `textStyle='sm'`, `fontWeight='semibold'` | `text-[13px]`, `font-semibold` |

Example:

```tsx
// Before
<HStack gap='2' justify='space-between'>
  <Text color='fg.muted' textStyle='sm'>2 selected</Text>
  <Button size='sm' colorPalette='brand'>Run now</Button>
</HStack>

// After
<div className='flex items-center justify-between gap-2'>
  <span className='text-[13px] text-muted-foreground'>2 selected</span>
  <Button size='sm'>Run now</Button>
</div>
```

### Step 3: move the theme and the shell

1. Replace the pargic theme tokens with the verogic tokens. pargic takes the family orange; `tokens.css` already
   holds it, so `pargic-theme` has nothing left to own except Studio-only parts (such as the canvas colours).
   Keep those as a `.style.ts` file in the slice that draws the canvas.
2. Replace the portal shell with `AppShell` and `ProductSwitcher`, and the Studio window chrome with `TitleBar`,
   `Inspector`, `TimelineLanes` and `StatusBar` where they fit.
   A single-product app, such as daygic, passes `brand='logo'` to `AppShell`: no product switcher, and the
   product's symbol is the collapse button (a collapsed sidebar shows the symbol only). Put the app version in
   `sidebarNote`: it sits under the collapse button and slides away when the sidebar collapses. Put Settings and
   Account in `footerNav`: they sit at the bottom of the sidebar, under a line, like in pargic.
3. Replace the JetBrains Mono font with Fira Code: remove `@fontsource-variable/jetbrains-mono`, because
   `@verogic/react/fonts.css` loads Inter, DM Sans and Fira Code.
4. In Storybook, replace the `withPargicTheme` decorator with one that sets `data-product`, `dark` and the density
   class on `document.documentElement`. The decorator in the verogic repo's `apps/storybook/.storybook/preview.tsx` is a template.

### Step 4: remove Chakra

When a search for `@chakra-ui` in `src` finds nothing:

1. Remove `ChakraProvider` from the root and from test wrappers.
2. Switch the stylesheet to the full Tailwind import from section 2, with the preflight.
3. Uninstall the packages and the type generation step:

   ```sh
   npm uninstall @chakra-ui/react @chakra-ui/cli @emotion/react
   ```

   Then delete the `theme:typegen` script and the `postinstall` that runs it.
4. Delete the unused files of `src/shared/pargic-theme`. Move each file as its own commit if a slice still needs it.
5. Run the typecheck, lint, tests and the Storybook build of the app.

## 6. Get help from the source

- Components and props: the Storybook, and the TSDoc on every export (your editor shows it on hover).
- Tokens: `packages/react/src/tokens/tokens.css` in the verogic repo.
- A component you need and do not find: add it to the verogic repo, in the slice it belongs to, with tests and a
  story, and merge it with a `feat:` title. The merge releases a new version.
