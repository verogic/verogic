# Component gaps: verogic against Chakra UI, MUI and Bootstrap

This document compares `@verogic/react` and `@verogic/editor` with three common component libraries:
Chakra UI v3, MUI v7 (Material UI, with MUI X for the advanced data components) and Bootstrap 5.3. It lists the
components and the functions that verogic does not have, in priority order.

Date of the comparison: 2026-12-06.

## Status

The high and medium gaps below are now built, except the time-and-date picker (a native `TimeInput` exists).
homgic needed charts, so `TimeSeriesChart` (lines and areas over time) and `EnergyFlow` now exist; bar and pie
charts wait until a product needs them. `Stack`, `CardGrid`, `FormRow`, `ColorSwatchPicker` and `HueSlider` also
came with homgic: see [homgic-coverage.md](homgic-coverage.md). The format helpers already existed in `@verogic/i18n`
(`FormatNumber`, `FormatDate`, `FormatRelativeTime`, `FormatList`), and `FormatBytes` is now there too. Every field
control already shows the invalid style inside a `Field` with an error.

## Summary

verogic covers the core of a modern library: buttons, form controls, overlays, menus, navigation, feedback,
tables with selection, a calendar, a tree, a sortable list and a rich-text editor. It also has many patterns that
the other libraries do not have (app shell, sidebar, records table, timeline lanes, product switcher, the
marketing sections and the theme tokens).

The largest gaps are:

1. **Layout and typography primitives.** Chakra and MUI give `Stack`, `Grid`, `Container`, `Heading`, `Text`
   and `Link`. verogic expects Tailwind classes for these.
2. **Data display.** There is no data grid with sort, filter and virtualisation, no charts, no list, no
   vertical timeline and no stat with a trend.
3. **Advanced inputs.** There is no PIN or OTP input, no date-range or time picker, no colour picker, no
   rating, no segmented control and no input group with add-ons.
4. **Small utilities.** There is no `Collapsible`, `HoverCard`, `AspectRatio`, `VisuallyHidden`,
   `CloseButton`, `ButtonGroup` or `AvatarGroup`.

## What verogic has

| Area | verogic components |
|---|---|
| Actions | Button (variants, sizes, `loading`, `asChild`), ToggleGroup, Kbd |
| Form | Field (label, hint, error), Label, Input (`startIcon`), Textarea, Select, Combobox (single and multiple), NumberInput, PasswordInput, PasswordStrength, Checkbox, RadioGroup, Switch, Slider, TagsInput, Tag, DatePicker, Calendar (single, multiple, range), FileDropOverlay |
| Overlays | Dialog, AlertDialog, Drawer, Sheet, Popover, Tooltip, Portal |
| Menus | DropdownMenu, ContextMenu, Menubar, Command, CommandDialog |
| Navigation | Tabs, Breadcrumb, Pagination, Stepper, NavigationMenu, Sidebar, BottomNav, MobileMenu |
| Feedback | Alert, Toaster, Progress, Spinner, Skeleton, EmptyState, SaveStatus, StatusBadge |
| Data display | Table, RecordsTable (selection, row actions), SelectableList, BulkActionBar, TreeView, SortableList, Avatar, Badge, Card, Accordion, StatCard (with sparkline), TimelineLanes |
| Layout | Separator, ScrollArea, Resizable, SplitView, AppShell, PageHeader, FormSection, FilterBar |
| Motion | Presence, PresenceGroup, the active indicator |
| Editor | RichTextEditor with chosen tools (Markdown or HTML) |
| Theme | Tokens, densities, ThemeRoot, product hues, APCA contrast |

## Missing components

Priority: **High** means a product app needs it soon or each app builds its own copy. **Medium** means it is
common in the three libraries and an app will need it. **Low** means it is rare or Tailwind covers it.

### Layout and typography

| Component | Chakra | MUI | Bootstrap | Priority | Note |
|---|---|---|---|---|---|
| Stack / HStack / VStack | yes | Stack | utilities | Low | Tailwind `flex gap-*` covers it. Add only to help teams that migrate from Chakra. |
| Grid / SimpleGrid | yes | Grid | Grid | Low | Tailwind `grid` covers it. |
| Container | yes | Container | Container | Medium | One max width and gutter for each surface stops each page from choosing its own. |
| Heading, Text | yes | Typography | type classes | Medium | The type scale lives in tokens only. A component gives one place for sizes, weights and truncation. |
| Link | yes | Link | link classes | High | There is no styled anchor with focus ring, external-link marker and `asChild` router support. |
| AspectRatio | yes | — | Ratio | Low | Tailwind `aspect-*` covers most cases. |
| Blockquote, Code, List | yes | List | list group | Medium | Bootstrap list group and MUI List (with item icons, secondary text and actions) have no equivalent. |
| Image with fallback | Image | — | — | Low | |
| Center, Spacer, Wrap, Float | yes | Box | utilities | Low | Tailwind covers them. |

### Form and input

| Component | Chakra | MUI | Bootstrap | Priority | Note |
|---|---|---|---|---|---|
| PIN / OTP input | PinInput | — | — | High | Needed for two-factor sign-in and email codes. |
| Input group (prefix, suffix, add-on button) | InputGroup | InputAdornment | Input group | High | `Input` has a start icon only. There is no end element, unit suffix or attached button. |
| Date-range picker | DatePicker | MUI X | — | High | `Calendar` supports a range, but `DatePicker` is single-day only. |
| Time picker, date-time picker | — | MUI X | — | Medium | |
| Segmented control | SegmentGroup | ToggleButtonGroup | btn-group | Medium | `ToggleGroup` is close. A segmented style with a sliding indicator is missing. |
| Rating | RatingGroup | Rating | — | Low | |
| Colour picker, colour swatch | ColorPicker | — | color input | Low | The editor text-colour menu has its own swatch list. |
| Editable (click to edit text) | Editable | — | — | Medium | Useful for names in lists, such as Ennegic activities. |
| Listbox | Listbox | List | — | Low | Combobox and SelectableList cover most cases. |
| Floating label | — | TextField | Floating labels | Low | Style choice. verogic puts labels above controls. |
| Form validation states on every control | Field.ErrorText | `error` prop | `is-invalid` | Medium | `Field` shows the error text. Check that every control (Select, Combobox, NumberInput, TagsInput) sets `aria-invalid` and the error style. |
| Signature pad, QR code | QrCode | — | — | Low | |
| Range slider with marks and labels | Slider marks | Slider marks | — | Medium | Check whether `Slider` shows marks, value labels and two thumbs. |
| File upload list (progress, remove) | FileUpload | — | file input | Medium | `FileDropOverlay` accepts files. A list of chosen files with progress and remove is missing. |

### Data display

| Component | Chakra | MUI | Bootstrap | Priority | Note |
|---|---|---|---|---|---|
| Data grid (sort, filter, column resize, virtualisation) | — | MUI X DataGrid | — | High | `RecordsTable` leaves sorting and virtualisation to the caller. A sortable column header and a virtual body would serve every portal. |
| Charts (line, bar, area, pie) | Chakra Charts | MUI X Charts | — | Medium | Only `sparklinePath` exists. |
| Vertical timeline (activity feed) | Timeline | Lab Timeline | — | Medium | `TimelineLanes` is a horizontal media timeline, not an event feed. |
| Stat with trend and help text | Stat | — | — | Low | `StatCard` covers most of it. |
| AvatarGroup (stacked, "+3") | AvatarGroup | AvatarGroup | — | Medium | |
| Notification badge on an icon | Float + Badge | Badge (overlap) | positioned badge | Medium | `Badge` is inline only. |
| Status dot | Status | — | — | Low | |
| Carousel | Carousel | — | Carousel | Low | |
| Image list, masonry | — | ImageList, Masonry | — | Low | |
| Clipboard (copy button with feedback) | Clipboard | — | — | Medium | Common in admin and developer screens. |
| Description list (key and value pairs) | DataList | — | dl classes | Medium | Detail panels and the Inspector need one shared layout. |
| Marquee, Highlight (search match) | Highlight | — | mark | Low | |

### Overlays and disclosure

| Component | Chakra | MUI | Bootstrap | Priority | Note |
|---|---|---|---|---|---|
| Collapsible | Collapsible | Collapse | Collapse | High | Accordion exists, but a single show-more panel does not. |
| HoverCard | HoverCard | — | — | Medium | A preview card on hover, for user names and links. |
| Tour, onboarding hints | Tour | — | — | Low | |
| Speed dial, floating action button | — | SpeedDial, Fab | — | Low | Mobile apps may want a FAB. |
| Backdrop with spinner | — | Backdrop | — | Low | |

### Actions

| Component | Chakra | MUI | Bootstrap | Priority | Note |
|---|---|---|---|---|---|
| ButtonGroup (attached) | Group attached | ButtonGroup | Button group | Medium | |
| Split button (action plus menu) | — | Split button | Split dropdown | Medium | |
| CloseButton | CloseButton | — | Close button | Low | Dialogs have their own close button. |
| IconButton with required label | IconButton | IconButton | — | Low | `Button size='icon'` covers it, but nothing forces an `aria-label`. |
| Download trigger | DownloadTrigger | — | — | Low | |

### Feedback

| Component | Chakra | MUI | Bootstrap | Priority | Note |
|---|---|---|---|---|---|
| Circular progress (determinate) | ProgressCircle | CircularProgress | — | Medium | `Spinner` is indeterminate only. |
| Banner (page-wide message) | — | — | — | Medium | `Alert` is inline. A sticky top banner for system notices is common. |
| Stacked progress | — | — | Multiple bars | Low | |

### Utilities

| Component or function | Chakra | MUI | Bootstrap | Priority | Note |
|---|---|---|---|---|---|
| VisuallyHidden | yes | `visuallyHidden` | `visually-hidden` | High | Tailwind `sr-only` works, but a component documents the intent. |
| Show / Hide by breakpoint | Show, useBreakpointValue | useMediaQuery | display utilities | Medium | A `useMediaQuery` hook avoids duplicate code in each app. |
| Colour-mode toggle | ColorModeButton | — | — | Medium | `ThemeRoot` sets the mode. A ready toggle control is missing. |
| Focus trap, click-away listener | FocusTrap | ClickAwayListener | — | Low | Radix covers these inside overlays. |
| Format helpers (number, bytes, relative time) | FormatNumber, FormatByte, RelativeTime | — | — | Medium | Each app writes its own. `@verogic/i18n` is the natural home. |
| Scrollspy | — | — | Scrollspy | Low | |
| Environment / SSR provider | EnvironmentProvider | — | — | Low | |

## Missing functions in existing components

| Component | Missing function | Seen in |
|---|---|---|
| RecordsTable / Table | Sortable headers, sticky header, column resize and hide, virtual rows, expandable rows, row density toggle | MUI X DataGrid |
| DatePicker | Range mode, min and max dates in the trigger, presets ("Last 7 days"), typed input with a mask | MUI X, Chakra |
| Combobox | Async options with a loading state, grouped options, "create option" | MUI Autocomplete, Chakra Combobox |
| Select | Multiple selection, search | MUI Select, Chakra Select |
| Toaster | Promise toasts (loading, success, error) and an action button: check the Sonner options that verogic passes through | Chakra Toaster, MUI Snackbar |
| Tabs | Overflow scroll buttons, vertical orientation style, closable tabs | MUI Tabs |
| Avatar | Size scale, status ring, group | Chakra, MUI |
| Badge | Count overlay on an icon, dot variant, max count ("99+") | MUI Badge |
| Tooltip | Delay group and an arrow option | Chakra, MUI |
| Pagination | Page-size select, "showing 1–20 of 300" text | MUI TablePagination |
| Stepper | Vertical orientation, optional and error steps | MUI Stepper |
| Card | Media slot, clickable card with a stretched link | MUI CardMedia, Bootstrap stretched link |
| Input | End element, clear button, character count | Chakra InputGroup, MUI TextField |
| Textarea | Auto-resize, character count | Chakra Textarea autoresize, MUI multiline |
| Slider | Marks, value label, range (two thumbs), vertical | MUI Slider |
| Progress | Value label, indeterminate bar, colour per state | MUI LinearProgress |

## Where verogic is ahead

These verogic parts have no direct match in the three libraries: AppShell, Sidebar with collapse and sheet,
RecordsTable with bulk actions, SelectableList, SplitView, Inspector, TimelineLanes, FlowNode, TitleBar,
StatusBar, CaptureFrame, RecordButton, ProductSwitcher, SaveStatus, PasswordStrength, the marketing sections
(Hero, PricingTable, FAQ, CTA band), the density system, the APCA contrast check and the rich-text editor
package with chosen tools. MUI needs the paid MUI X tiers for several of the same functions.

## Recommended next steps

1. Build the high-priority set first: Link, input group (start and end elements), PIN input, Collapsible,
   date-range picker, VisuallyHidden, and sortable headers with virtual rows in RecordsTable.
2. Then the medium set that several apps share: Container, Heading and Text, List, description list,
   AvatarGroup, notification badge, ButtonGroup and split button, circular progress, Clipboard, HoverCard,
   `useMediaQuery`, the colour-mode toggle and the format helpers in `@verogic/i18n`.
3. Add charts only when a product needs them, and choose the chart library at that time.
