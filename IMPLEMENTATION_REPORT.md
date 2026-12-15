# Probe homepage implementation

The public home route now follows a produce box from storage to an inspection record. [View the scene-by-scene captures](SCENE_STORYBOARD.md) or [open the scroll recording](docs/previews/safety-flip.webm). The first release focused on a refrigerator. That model is now part of the kitchen simulation, with controls and warnings linked to the selected reading.

## Changed files and responsibilities

| Paths | Change |
| --- | --- |
| src/app/page.tsx and src/app/landing.css | Compose the interactive page inside the existing public shell. Load Anton locally. Define art direction, sticky area, device frames, focusable controls, desktop, mobile, landscape and still layouts. |
| src/components/landing/art.tsx and scenes.ts | New reusable image, pack, device and plane components. Shared chapter themes, jump poses, layer parameters, checkpoints and service steps. |
| src/components/landing/journey.tsx and sequence.ts | Replace the previous refrigerator narrative with the launch, Safety Flip, service journey and close. Scope scroll triggers, Lenis, progress, chapter controls and disposal to the current page. |
| src/components/landing/scroll-sequence.tsx | New Canvas player with bounded caching, forward and reverse seeking, static art and mobile sampling. |
| src/components/landing/spatial.tsx and src/components/three/inspect.tsx | New five-item depth carousel, idle rotation, touch and keyboard controls, lid toggle, demand rendering and context-loss handling. |
| src/components/three/keeper.mjs | New shared model factory, environment, articulated pose and resource disposal. |
| src/components/landing/bento.tsx, simulator.tsx and stage.tsx | New asymmetric round, local receipt and cleaning state. Retain the existing reading rules and range plot. Remove the duplicate miniature fridge and defer the full fridge's WebGL check. |
| src/components/landing/navigation.tsx and showcase.tsx | Link directly to the collection. Retain business use cases and present Reports, Equipment and Dashboard web captures with authenticated deep links. |
| package.json and package-lock.json | Add the self-hosted Anton face and declare the existing Sharp encoder as a direct development tool. |
| public/studio/*.webp and public/studio/open/0.webp through 95.webp | Ten still image files including the smaller hero, three web app screenshots, and 96 transparent frames. |
| public/licenses/anton.txt | Font copyright and SIL Open Font License. |
| scripts/render-sequence.mjs, scripts/blender/keeper.py and scripts/encode-blender.mjs | Offline Chrome renderer, alternative Cycles model and PNG-to-WebP conversion. |
| scripts/review.mjs, scripts/measure.mjs and scripts/serve-export.mjs | Capture desktop and phone review points, optionally record a WebM and exercise the compressed production export. |
| tests/e2e/landing.spec.ts | Exercise chapters, hygiene markers, selection, rotation, alerts, report contents, reduced motion, WebGL fallback, accessibility, widths, mobile seeking, orientation changes and pause. |
| docs/previews/probe-{desktop,mobile}*.jpg and safety-flip.webm | Updated two hero views, added 28 other captures and a scroll recording. |
| REFERENCE_ANALYSIS.md, CREATIVE_DIRECTION.md, SCENE_STORYBOARD.md, ANIMATION_ARCHITECTURE.md, ASSET_PIPELINE.md and this report | New reference study, creative decisions, storyboard, engineering and asset instructions. |
| README.md, CHANGELOG.md, DESIGN_SYSTEM.md, PROJECT_IMPLEMENTATION.md, ANIMATION_GUIDE.md, ASSET_LICENSES.md, DEVELOPMENT_PROGRESS.md and PERFORMANCE_REPORT.md | Updated startup and interaction guidance, attribution, previous-release context, validation evidence and pending work. |

## Boundaries and verification

There were no changes to authentication, Firebase rules, schema, command handlers, subscriptions, billing, inspector access or administrative logic. Kitchen simulation state lives in the page and is discarded on reload. It uses Probe's existing comparison function. The simulated label date is fictional. Nothing here reads a physical probe, predicts shelf life or certifies food safety.

The initial review exposed a double translation in the chapter art. Explicit centre transforms corrected the framing. A second pass moved supporting objects away from the controls and improved phone spacing. The reduced-motion scan caught inherited navy text on the final green field. Binding ink to the selected chapter fixed it. [Measurements and validation](PERFORMANCE_REPORT.md) include the browser and runtime limits.

The hero uses generated still imagery with perspective and depth. The box is fully rotatable in the collection and the refrigerator has a bounded rotation range. The other collection subjects are selectable cutouts. The opening sequence uses a stylised Three.js model. The optional Blender generator passed Python parsing only. The devices use CSS perspective and capture the responsive web application with synthetic records. The separate native Flutter application was unavailable.

Local browser checks use Chrome and Firebase emulators. Hardware testing, a full permissions matrix, live billing, external sign-in providers, production Firebase configuration and deployment remain separate work. See [project dependencies](PROJECT_IMPLEMENTATION.md).
