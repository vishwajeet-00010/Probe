# Probe design system

## Identity

The leaf mark carries a small circular probe tip. Pair the wordmark with dark forest text on light surfaces. The homepage centres a green-lidded produce box on a mint studio field. [Creative direction](CREATIVE_DIRECTION.md) defines the chapter-specific palette. Authenticated screens prioritise records, timestamps and actions.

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

Self-hosted Manrope Variable covers interface text and tabular numbers. Anton sets the large background words and editorial headings. Manrope remains the primary voice for instructions and records. Use 14–16 px for controls, 16–21 px for public introductions and 12–14 px for dashboard labels. Base spacing is 4 px, with 8–16 px control gaps, 20–28 px card padding and larger breaks between chapters.

The journey alternates full-bleed stages with a six-column kitchen grid capped at 1520 px. Navigation collapses at 840 px. At 760 px the grid switches to two columns. Short landscape screens collapse the pinned sequence. Dashboard columns stack at 1150 px and navigation becomes a drawer at 760 px.

## Components and visual layers

- Shared leaf, nav menus and footer live in ui.tsx, marketing.tsx and landing/navigation.tsx. Links remain keyboard reachable. Escape closes navigation menus.
- Field, display type, distant cutouts, main object, foreground fruit, information and navigation occupy independent layers. Decorative art never intercepts a control.
- Public calls to action use pill shapes. Records and dialogs use smaller radii. The chart has labelled point buttons, original values and a range band. Line segments connect consecutive entries without inferring intermediate measurements.
- The kitchen round is simulated. The device screenshots show sample workspace records from the responsive web app. Preserve these disclosures.
- See [animation guidance](ANIMATION_GUIDE.md) and [asset inventory](ASSET_LICENSES.md).
