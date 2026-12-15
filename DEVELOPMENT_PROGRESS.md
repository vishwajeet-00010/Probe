# Probe redesign · 15 December 2026

## Current public experience

1. Reviewed existing routes and safeguards. Studied both reference pages on desktop and mobile. Recorded the seven scenes and assigned scroll, interaction and rendering responsibilities.
2. Produced local stills, real web screenshots, a procedural model and 96 WebP renders. Added a separate Blender generator. Blender execution remains unverified.
3. Implemented the introduction, continuous Safety Flip, inspection table, kitchen round, editorial journey, device group and closing composition. Retained the original owner workflows.
4. Reviewed desktop and phone at all requested positions. Corrected doubled transform offsets, repositioned foreground art, reduced the mobile cache, improved device overlap and moved the final chapter ink into the selected state after axe found a contrast issue.
5. An intermediate development capture repeated Temperature on mobile. Added explicit timeline, chapter and frame checks and a shared production export preview server.
6. Video playback exposed a brightness dip between the static checkpoints. Separated the numeric light level from the shadow filter and added checks for intermediate stops.
7. Verified the production export, unit tests and eight local browser tests. Replayed the browser recording. Performance results are in [the report](PERFORMANCE_REPORT.md). Local verification does not establish production readiness.

## Previous refrigerator release

1. Reviewed the static Next.js routes, UI modules, data flow, Firestore rules, shared Flutter schema, local emulators and tests. Preserve all operations, export mode and auth boundaries. Reuse the shared brand, shell, badges, range comparator and reporting paths. Stock quantities, automatic expiry tracking, sensor feeds and the separate Flutter UI are outside this repository.
2. Completed — typography, colour tokens, responsive navigation and isolated landing modules. Installed rendering, animation, font and test dependencies. The latest axe integration requested an unavailable dependency. Installed the working 4.10.2 integration and locked its dependency tree.
3. Completed — replace the marketing homepage with a responsive product story.
4. Completed — model an original fridge with separately addressable parts, local materials and produce. No candidate in the asset search met all articulation, weight and visual requirements.
5. Completed — cursor, layered background, telemetry and lighting.
6. Completed — connect scroll to the camera, door and five workflow states.
7. Completed — simulated storage lab, charts, category information, business examples and conceptual device pairing.
8. Completed — live site-filtered readings and delivery context in the authenticated dashboard.
9. Completed — tune layout, motion preferences, adaptive rendering and static fallback.
10. Completed — exercise exports, browser workflows, data boundaries, accessibility, performance and document results.

## Issues encountered and disposition

- Refactored the renderer subscription and lighting setup after ESLint identified hook-owned mutations. Lint is clean.
- Revised framing so the open door stays in the default viewport. Removed small-screen ring overflow and prevented the sticky backdrop painting over the device section. Visually checked both layouts in Chrome.
- A cold Next development run exceeded the old one-minute route test budget. The local config now allows first-visit compiles. The final seven-test run passed in 55.6 seconds.
- The Windows export emitted nested navigation data. Added the postbuild copy step and verified the resulting Pricing and Signup links. Fixed the measurement server's URL decoding and web-vitals initialization before collecting final values.
- Build, type checks, unit tests, Chrome checks and the local performance report are complete. The Firestore rules, command engine and storage schema were preserved.

## Current and pending

The local demo remains available through the emulator launchers. Publishing source to GitHub is separate from Firebase deployment. See PROJECT_IMPLEMENTATION.md section 14 for production dependencies. A full rules denial matrix, live integrations, full device and assistive-technology testing and field performance measurements remain open. The separate Flutter app was not available for integration testing.
