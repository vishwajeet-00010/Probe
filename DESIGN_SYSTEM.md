# Probe design system

## Identity

The leaf mark carries a small circular probe tip. Pair the wordmark with dark forest text on light surfaces. The home page resembles a lit equipment bench, with dimension lines and the cabinet as the focal point. Authenticated screens prioritise records, timestamps and actions.

| Token | Light value | Role |
| --- | --- | --- |
| Ink | #062C22 | Headings, navigation, secondary surfaces |
| Green | #087755 | Controls, active steps, series line |
| Bright | #00875E | Italic display text |
| Mint | #D1FAE5 family | Backlighting and acceptable range shading |
| Page | #F8FAF9 | Neutral work surface |
| Muted | #526860 | Secondary content |
| Amber | #FFEDD5 with #843702 | Simulated excursions and date warnings |
| Red | #AD4035 | Error and urgent issue copy |

Always pair warning colours with text. The application dark theme overrides the shared tokens in globals.css. Home is a light-only product stage.

## Typography and space

Self-hosted Manrope Variable covers interface text and tabular numbers. Instrument Serif italic accents a single phrase on the homepage. Hero type scales from 48 to 107 px with tight tracking. Use 14–16 px for controls, 16–21 px for public introductions and 12–14 px for dashboard labels. Base spacing is 4 px, with 8–16 px control gaps, 20–28 px card padding and larger breaks between chapters.

The public grid is capped at 1380 px and splits 45/55. Navigation collapses at 840 px. At 760 px the cabinet follows the introduction in normal flow. A small shelf locator stays by the simulator. Compact heights drop the long pinned sequence. Dashboard columns stack at 1150 px and navigation becomes a drawer at 760 px.

## Components and visual layers

- Shared leaf, nav menus and footer live in ui.tsx, marketing.tsx and landing/navigation.tsx. Links remain keyboard reachable. Escape closes navigation menus.
- Environment, drifting marks, model, telemetry and text occupy independent layers. Only model controls and actual UI take pointer input. The ambient grid has no semantic content.
- Public calls to action use pill shapes. Records and dialogs use smaller radii. The chart has labelled point buttons, original values and a range band. Line segments connect consecutive entries without inferring intermediate measurements.
- The shelf illustration, badge, alert and device concept are examples. Preserve the simulation and mobile concept labels whenever reusing them.
- See [animation guidance](ANIMATION_GUIDE.md) and [asset inventory](ASSET_LICENSES.md).
