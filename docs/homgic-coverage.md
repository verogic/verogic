# homgic: what the design system covers

homgic is the home app of the family: one desktop app for the solar panels, the car charger, the cameras, the TVs,
the speakers and the router. The decision is ADR 0065 in the `personal-apps` repository. The rule for its
interface is simple: every part comes from `@verogic/react`. A part that is missing is added here, not made by
hand in the app.

This document lists every view that homgic has or will have, the parts each view needs, and the component that
covers each part. The audit read ADR 0065 and the app's window code (`apps/homgic/src` in `personal-apps`) on
2026-12-26.

**Result: no part is missing.** The "Added" column says which parts this work added or changed. The stories under
`Apps/Homgic` in the Storybook build each view from these parts only.

## How to read the table

- **Covered by** names the exports of `@verogic/react` to use.
- **Added** is `new` for a component that this work added, `extended` for an existing component that got a new
  prop, and empty for a component that was already there.
- The design system has no Home Assistant names. A component takes plain values, such as a name, a state text
  and a handler. The app maps the engine's entities to these values.

## The product

| Part | Covered by | Added |
|---|---|---|
| Product name, hue and logo | `PRODUCTS` has `homgic`; `PRODUCT_HUES.homgic` is `cyan`; `ProductLogo product='homgic'`; `PRODUCT_CATALOGUE.homgic` | new |
| Accent colours | `ThemeRoot product='homgic'` or `<html data-product="homgic">` | new |

## The views

| View | Part | Covered by | Added |
|---|---|---|---|
| App frame | Sidebar with the product brand, sections and bottom sections | `AppShell product='homgic' brand='logo'` with `nav` and `footerNav` | new product |
| App frame | Engine state badge in the sidebar | `AppShell sidebarFooter` with `Badge` (`dot`, `warning` or `danger`); `sidebarNote` for the engine version | |
| App frame | Page width and vertical rhythm | `Container`, `Stack`, `PageHeader` | `Stack` new |
| First start | Steps of the download and the install | `Stepper orientation='vertical'` with a step `status` of `busy` or `error` | extended |
| First start | Progress of the whole setup | `Progress`, `ProgressCircle` | |
| First start | Failure and retry | `Alert tone='danger'`, `Button` | |
| Home overview | Grid of cards | `CardGrid` | new |
| Home overview | Number card that links to a page | `StatCard href` (and `linkProps` for a router) | extended |
| Home overview | Device tile: icon, name, state, quick control | `DeviceTile` with `control` (a `Switch` or an icon `Button`) | new |
| Solar and energy | Live value cards | `StatCard` with `series` for the sparkline | |
| Solar and energy | Chart over a day, a week or a month, with axes | `TimeSeriesChart` (`from`, `to`, `unit`); `SegmentedControl` for the period | new |
| Solar and energy | Energy-flow view | `EnergyFlow` | new |
| Solar and energy | Inverter connection form | `Field`, `Input`, `NumberInput`, `FormRow`, `Stack`, `Button`, `Alert` | `FormRow` and `Stack` new |
| Devices | Search | `Input startIcon` | |
| Devices | Grid of devices | `CardGrid` with `DeviceTile` | new |
| Devices | List of the entities of a device | `List` and `ListItem` (`end` holds the value or a control), or `Table`, or `RecordsTable` for many rows | |
| Devices | Control: switch | `Switch`, `SwitchRow` | `SwitchRow` new |
| Devices | Control: light, brightness | `Slider showValue` in a `Field` | |
| Devices | Control: light, colour | `ColorSwatchPicker` for preset colours, `HueSlider` for any colour, `Slider` for the colour temperature | new |
| Devices | Control: thermostat | `SetpointControl` for the target, `SegmentedControl` for the mode | new |
| Devices | Control: cover | `ButtonGroup` with three `Button`s (open, stop, close), `Slider` for the position | |
| Devices | Control: media player, transport and volume | `MediaControls` | new |
| Devices | Control: TV, app and channel | `MediaControls` with `Select` fields in its children | new |
| Add a device | Kind-of-device picker with search | `Input startIcon`, `CardGrid` with `DeviceTile onSelect`; `Combobox` or `Command` for a long list | new |
| Add a device | Form made from a field schema | `SchemaForm` with `SchemaField` (text, password, number, boolean, select, multiline) | new |
| Add a device | Steps of the setup | `Stepper` above the form; a new `key` on `SchemaForm` for each step | |
| Add a device | Progress step | `SchemaForm busy`; `Stepper` step `status='busy'`; `Spinner` | extended |
| Add a device | Error step | `SchemaForm errors` (one field) and `error` (the step); `Stepper` step `status='error'`; `Alert` | new |
| Automations | Readable rule: when, if, then rows | `RuleCard` with `clauses` of kind `trigger`, `condition` and `action` | new |
| Automations | On and off switch | `RuleCard enabled` and `onEnabledChange` | new |
| Automations | "Why it ran" | `RuleCard lastRun` (`null` says that it did not run yet) | new |
| Cameras | Live view tile | `CameraTile` (states `live`, `recording`, `loading`, `offline`); the app gives the `video` element | new |
| Cameras | Camera grid | `CameraGrid` | new |
| Cameras | Footage timeline with a scrubber, event marks, motion and sound, and a clip range | `FootageTimeline` (`spans`, `events`, `moments`, `position`, `selection`) | new |
| Cameras | Clip list | `List` and `ListItem` | |
| Cameras | Protect and export actions | `Button`, `DropdownMenu`, `AlertDialog` to confirm; a protected span has its own colour on `FootageTimeline` | |
| History | Date range | `DateRangePicker` with presets | |
| History | Charts | `TimeSeriesChart` | new |
| History | Event list | `Timeline` and `TimelineItem` | |
| Sharing with daygic | List of data kinds, each with a switch and an explanation | `List dividers` with `SwitchRow` | new |
| Settings | Engine state | `Card`, `DescriptionList`, `Badge`, `Button` | |
| Settings | Protection notes | `Card`, `Alert tone='warning'` | |
| Settings | Log viewer | `LogViewer` (levels, follow, copy) | new |
| Every view | Empty state | `EmptyState` | |
| Every view | Loading state | `Skeleton` in the same `CardGrid`, `Spinner`; `TimeSeriesChart` and `LogViewer` have their own empty text | |
| Every view | Offline state | `Banner tone='warning'`, `DeviceTile unavailable`, `CameraTile state='offline'`, `SetpointControl disabled`, `MediaControls disabled` | new |
| Every view | Error state | `Alert tone='danger'`, `EmptyState` with a retry `Button`, `Toaster` for a failed action | |

## What changes in the app

The app can now remove its hand-made parts:

| Hand-made today | Use |
|---|---|
| `ThemeRoot hue='cyan'`, its own `Sidebar` composition, `Brand` and `HomgicLogo` | `AppShell product='homgic' brand='logo'` inside `ThemeRoot product='homgic' density='desk'` |
| `div` with `grid gap-4 sm:grid-cols-2 xl:grid-cols-3` | `CardGrid` |
| `Link` around a `StatCard` | `StatCard href` |
| `form` with `flex max-w-md flex-col gap-4`, `div` with `grid grid-cols-2 gap-4`, `div` with `flex gap-2` | `Stack asChild` around the `form`, `FormRow`, `Stack direction='row' gap='sm'` |
| `CardContent` with `flex flex-col items-start gap-4` | `Stack align='start'` inside `CardContent` |
| `ScrollArea` with a `Code` block for the log | `LogViewer` |

## Limits

- `TimeSeriesChart` draws lines and areas. It has no bars. Energy for each day of a month reads well as a line; add
  a bar mark when a view needs one.
- `EnergyFlow` holds five nodes: one in the centre and one on each side. A home with more sources needs a second
  view or a larger layout.
- `CameraTile` shows the picture that the app gives. The stream, the player and the recorder are the app's code.
- `HueSlider` gives the hue only. A light that also takes saturation needs a second `Slider`.
