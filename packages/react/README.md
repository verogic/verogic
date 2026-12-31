# @verogic/react

The verogic design system in React: design tokens for Tailwind CSS v4 and shadcn/ui, the shadcn/ui primitives
drawn with those tokens, and patterns for each surface of the product family. The source design is the approved
"verogic Component System" canvas.

**[Read the usage guide](docs/usage.md)** for the install, the setup of a product, and how to
replace Chakra UI. The Storybook, with every component, is at https://verogic.github.io/verogic/.

## Install and set up

The package is public on the npm registry:

```sh
npm install @verogic/react
```

Until the first release, link a sibling checkout with `"@verogic/react": "file:../verogic/packages/react"`.

## Releases

Nobody sets a version or a tag by hand. On every merge to `main`, the CI pipeline that MonoSmith generates
(`.github/workflows/ci.yml`) runs `smith ci release`: it reads the conventional commits since the last release
(`feat:` gives a minor version, `fix:` a patch, a breaking change a major), sets the version, builds, publishes to
npm, pushes the tag and writes the GitHub Release. A pull request shows the release it will make in a
comment. Squash-merge with a `feat:` or `fix:` title when the change must release; a `chore:` or `docs:` title
releases nothing. The same merge also deploys the Storybook to GitHub Pages (`.github/workflows/deploy-pages.yml`).

With Tailwind CSS v4 in the consuming app:

```css
@import "tailwindcss";
@import "@verogic/react/tokens.css";
@import "@verogic/react/fonts.css";
@source "../node_modules/@verogic/react";
```

Without Tailwind, import the compiled stylesheet and the fonts:

```ts
import '@verogic/react/styles.css'
import '@verogic/react/fonts.css'
```

## Theme switches

Every switch is an attribute or a class, on `<html>` for a whole app or on any element for a region.
`ThemeRoot` sets them for you.

| Switch | Values | Effect |
|---|---|---|
| `data-product` | `verogic`, `pargic`, `daygic`, `ingic`, `loregic`, `loomgic`, `ennegic`, `heagic`, `voigic`, `homgic` | The product accent: `--brand`, `--primary`, `--ring`, `--brand-text`, `--brand-soft` |
| `data-hue` | the 12 family hues | An accent for a product with no name yet. It wins over `data-product` on the same element |
| `.dark` | present or not | The dark theme |
| `.d-web`, `.d-app`, `.d-desk`, `.d-mob` | one per surface | Control height 44, 36, 28 or 48 px, read by every component recipe |
| `--text-scale` | a number, default `1` | Scales every text and control size: they are in rem, and `<html>` has `font-size: calc(100% * var(--text-scale, 1))` |

```tsx
<ThemeRoot product='daygic' density='mob' scheme='dark'>…</ThemeRoot>
```

Menus, dialogs and toasts render in a portal under `<body>`, so they follow the switches on `<html>`.

To follow the iOS Text Size (Dynamic Type), call `followDynamicType()` once at start. It reads the size of
`font: -apple-system-body`, turns it into a scale with `textScaleOf` (1 at the default size, kept from 0.85 to 1.5,
`TEXT_SCALE_RANGE`), sets `--text-scale` on `<html>`, and reads it again each time the page comes back to the front.
Other browsers keep scale 1. Sizes in px that an app sets itself, such as `[--control-h:20px]`, do not scale:
write them in rem.

Tokens use the shadcn/ui variable names (`--background`, `--primary`, `--muted-foreground`, `--sidebar-*`,
`--chart-1` to `--chart-5`) plus verogic roles (`--brand`, `--brand-text`, `--brand-soft`, `--canvas`, the status
colours and their `-soft` backgrounds). The family palette replaces the default Tailwind colours, so `bg-pink-500`
and `text-orange-700` are family steps. Fonts: DM Sans for headlines (`font-display`, `type-display`, `type-h1`,
`type-h2`), Inter for content (`font-sans`), Fira Code for code (`font-mono`).

Labels on fills are never a fixed colour. The APCA contrast method (the WCAG 3 draft) picks, for every family
colour, the ink or white label that reads best on it. `npm run tokens:labels -w packages/react` writes the result
to `tokens.css` as `--color-on-<hue>-<step>` (so `bg-violet-500 text-on-violet-500` works), and a test fails when
the file and the rule disagree. `--primary-foreground`, `--sidebar-primary-foreground` and
`--destructive-foreground` point at these tokens. For a colour known only at run time, call `readableLabel(hex)`.

## What is in the package

| Slice | Contents |
|---|---|
| `tokens` | `tokens.css` (it imports `components.css`, the rules too complex for utility classes), `fonts.css`, `ThemeRoot`, `themeAttributes`, product and hue lists, `PRODUCT_HUES`, `FAMILY_PALETTE`, `HUE_FILL` |
| `ui` | shadcn/ui primitives: button (`ButtonGroup`, `CopyButton`, `IconSwap`), `SplitButton`, badge (`NotificationBadge`), avatar (sizes, `AvatarGroup`), typography (`Heading`, `Text`, `Code`, `Blockquote`), `Link`, `VisuallyHidden`, `List`, `DescriptionList`, `Timeline` (an activity feed), `ColorModeToggle`, media query (`useMediaQuery`, `useBreakpoint`), field (label, input, textarea, select, `NumberInput` with step buttons, `PasswordInput` with a show button, `PasswordStrength`, `PinInput`, `InputGroup` and `InputAddon`, `Editable`, `TimeInput`, and start and end elements on `Input`), tags input, combobox (eager and lazy, single and multiple), file drop (`usePageDrop`, `FileDropOverlay`, `FileList`), choice (checkbox, radio group, switch, slider with marks and a value label, toggle group, `SegmentedControl`), navigation (tabs in `pill`, `underline` and `outline`, horizontal or vertical, with counts and closable tabs; a horizontal list that does not fit scrolls on its own with edge fades and never widens the page, breadcrumb, pagination, stepper, navigation menu, menubar), overlay (portal, presence, `PresenceGroup` for list items that enter and leave, dialog, alert dialog, sheet, drawer, popover, tooltip, hover card), menu (dropdown menu, context menu, command), selectable list (`useSelection`, `SelectableList`, `SelectableRow`, `SelectAllCheckbox`, `BulkActionBar`: Gmail-style multi-select with shift-click ranges and keyboard), feedback (alert, `Banner`, toaster, progress, `ProgressCircle`, skeleton, spinner, empty state, `SaveStatus` for autosave and sync), calendar (`Calendar` on react-day-picker, with `highlightToday`, `markedDays` and `disableFuture` for a day log, `DatePicker`, `DateRangePicker` with presets), `TreeView` (an expandable ARIA tree), `SortableList` and `SortableHandle` (reorder by drag, touch or keyboard, on dnd-kit), layout (card, also as a link with `asChild`, separator, scroll area, resizable, accordion, `Collapsible`, `Container`, table, kbd), grid (`CardGrid`, `FormRow`, `Stack`), `SwitchRow`, `ColorSwatchPicker`, `HueSlider`, `LogViewer`, `SchemaForm` (a form from a list of fields) |
| `product` | `ProductLogo`, `ProductSwitcher`, `PRODUCT_CATALOGUE` |
| `device` | `DeviceTile` (a device with its state and one quick control), `SetpointControl` (a target value with minus and plus, such as a thermostat), `MediaControls` (transport, progress and volume of a speaker or a TV) |
| `chart` | `TimeSeriesChart` (lines over a day, a week or a month, drawn in SVG, with a cursor and a readout), `EnergyFlow` (where the energy goes now), and the scale algorithms `niceTicks` and `timeTicks` |
| `rule` | `RuleCard`: an automation in words (when, if, then), with its switch and why it ran |
| `camera` | `CameraTile`, `CameraGrid`, `FootageTimeline` (recorded spans, motion and sound in their own colours, event marks, a scrubber and a clip range) |
| `status` | `StatusBadge` and the run statuses, with the same word and colour in every product |
| `web` | `SiteHeader`, `Hero`, `ProductCard`, `FeatureGrid`, `HowItWorks`, `PricingTable`, `Faq`, `CtaBand`, `SiteFooter` |
| `app` | `AppShell` (with the ⌘K palette, a status bar, and the `AppShellHeader` and `AppShellBody` parts that pin a page header), `SplitView` (a list and a detail that scroll apart under the pinned header), `PageHeader`, `StatCard` (a link with `href`), `FilterBar`, `FilterChip`, `RecordsTable` (sortable headings, a pinned heading row and virtual rows), `FormSection` |
| `desktop` | `TitleBar` (Tauri drag region), `Inspector`, `FlowNode`, `TimelineLanes`, `StatusBar` |
| `mobile` | `BottomNav`, `RecordButton`, `CaptureFrame` |
| `class-names`, `timecode` | `cn` and `formatTimecode` |

## Work on the package

The repository is a MonoSmith workspace with two projects: the package in `packages/react` and the Storybook app
in `apps/storybook`, whose stories import the package's public API.

```sh
npm install
smith dev -p storybook   # http://localhost:6006, with Product, Hue, Theme and Density in the toolbar
smith verify             # what CI runs: deps check, lint, typecheck, tests and build of both projects
smith test -p react      # Jest and Testing Library, in jsdom
npm run format -w packages/react   # @monosmith/eslint-config, which also formats (eslint --fix)
smith release --dry-run  # the release the next merge to main makes
```

The package source follows vertical feature slices: each folder under `packages/react/src` is a slice with flat,
role-suffixed files (`.component.tsx`, `.recipe.ts`, `.hook.ts`, `.mapper.ts`, `.algorithm.ts`, `.policy.ts`,
`.contract.ts`, `.content.ts`, `.style.ts`) and an `index.ts` that is its only entry point. Tests sit beside the
code. Stories live in `apps/storybook/stories`, in folders that mirror the slices, because MonoSmith's dependency
check treats every file under the package's `src` as published code. `src/index.ts` re-exports the slices.
