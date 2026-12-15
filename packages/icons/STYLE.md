# verogic icon style

The verogic icons come from the family symbols (pargic, verogic, loomgic, ingic, loregic). The symbols use heavy
flat shapes, round bar ends, sharp wedge arrowheads and clean gaps between parts. They have no outlines, no
gloss and no gradients. The icons use the same rules at 24 px.

## Two layers: duotone

Every icon has two colour layers. A layer is a CSS class on an SVG element. The source has no colours.

| Class | Layer | Default colour | Use it for |
|---|---|---|---|
| `p` | primary fill | the theme colour (`--brand`) | the marks that name the icon: arrowheads, symbols, a face, a lid |
| `pk` | primary bar | the theme colour | thick bars with round ends: arrow shafts, ticks, crosses, rings |
| `s` | secondary fill | 30 % of the theme colour mixed into its bleached tint (`--brand-soft`) | bodies, planes, backgrounds: the page of a file, the envelope, the screen |
| `sk` | secondary bar | the bleached tint | a secondary bar, rarely |

The silhouette can be in the secondary layer. The primary layer holds the detail that names the icon. With
`tone="current"` the secondary layer shows at 18 % of the text colour, so it must still read as a shape.

## Grid

- `viewBox="0 0 24 24"`. Keep every shape inside 2 to 22 on both axes. Only a bar end can touch 1.5 or 22.5.
- Key shapes: circle of radius 9.6 to 10, square of 18 × 18, portrait rectangle of 15 × 19, landscape
  rectangle of 19 × 14.
- Put shapes on half-pixel values. Use at most one decimal place.

## Weight

- Main bars: `stroke-width="3"`. Inner details: 2.6 to 2.8. Thinnest: 2. Never below 2, so the icon reads at 16 px.
- A filled mark is at least 2 wide.
- Keep a gap of at least 1.4 between two separate primary parts.

## Shape rules

- Bar ends are round. The `pk` and `sk` classes set `stroke-linecap: round`.
- Points and corners where two bars meet are sharp. The classes set `stroke-linejoin: miter`.
- Bodies have rounded corners of 2 to 2.5. Small bodies have corners of 1 to 1.5.
- Arrowheads are filled sharp wedges (`p`), never two bars. A main arrowhead is about 10.4 wide and 6.8 long.
  The shaft is a `pk` bar of width 3 that stops under the head.
- Do not use gloss, gradients, opacity, shadows, text, a third colour or `style` attributes.

## Organic icons

Icons for living and soft things (nature, weather, food, health, people, feelings) use the daygic mark: shapes
built from capsules (bars with fully round ends) of different lengths, in a radial or flowing rhythm, and blobs
with full curves instead of straight edges. Reference: `svg/nature/sun.svg`. Keep the same weights and layers.

## The c tip (easter egg)

The pargic wordmark ends its `c` with a barbed wedge: a curved bar that runs into a large asymmetric
arrowhead. The head is wider than the bar on both sides, and its back edge cuts into the bar with two notches.
Use this tip only where an arrow follows a curve and the meaning allows it: refresh, sync, redo, undo, repeat,
rotate, reply, share, trending, a return path. Never use it on a straight arrow. Reference:
`svg/arrows/refresh.svg`. The head is one `p` polygon: inner barb, tip, outer barb, outer notch, inner notch.

## Source file rules

- One icon per file: `svg/<category>/<name>.svg`. The name is kebab-case, noun first, then the variant:
  `arrow-right`, `file-plus`, `user-check`, `bell-off`. Common variants: `-circle`, `-square`, `-plus`,
  `-minus`, `-check`, `-x`, `-off`.
- The root is `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">` with no other attributes.
- Allowed elements: `path`, `circle`, `ellipse`, `rect`.
- Allowed attributes: geometry, `class`, `stroke-width` (on `pk` and `sk` only), `fill-rule="evenodd"`, and
  `transform="rotate(a 12 12)"`.
- Draw the secondary layer first, then the primary layer on top.

## Review

Render a contact sheet and look at every icon at 16, 24 and 48 px, in both tones and in the dark theme:

```sh
node tools/contact-sheet.mjs sheet.png svg/arrows svg/files
```

Fix an icon if it does not read at 16 px, if its weight differs from its neighbours, or if it looks like
another icon.
