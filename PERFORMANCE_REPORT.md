# Public experience measurements · 15 December 2026

## Repeatable local checks

Run `npm run build` then `npm run measure`. The script serves the static export on a temporary loopback port, gzips text resources, opens clean Chrome contexts and collects web-vitals. It samples initial resources after three seconds, dispatches mouse movement for two seconds, then follows Explore Probe and Skip sequence. It waits for the real-time box and fridge, changes the lid, rotation, category and reading, then verifies Pricing → Signup on desktop.

Two runs of the production export before the final brightness adjustment on Windows with Chrome 159.0.8154.59 gave the following results. The first was run alongside media verification. The second ran separately.

| Measurement | 1440 × 900 first / repeat | 390 × 844 first / repeat |
| --- | ---: | ---: |
| DOMContentLoaded end, ms | 1778 / 32 | 25 / 103 |
| Reported LCP, ms | 1852 / 192 | 112 / 116 |
| INP, ms | 24 / 32 | 24 / 24 |
| CLS | 0.00010 / 0.00010 | 0 / 0 |
| Initial scripts, encoded KiB | 254 / 254 | 254 / 254 |
| Initial resources, encoded KiB | 1370 / 1370 | 999 / 999 |
| Initial open-sequence image requests | 0 / 0 | 0 / 0 |
| Animation callback cadence, Hz | 144 / 144 | 144 / 144 |

A third smoke run after extracting the shared preview server measured LCP of 348 / 116 ms and INP of 64 / 24 ms (desktop / mobile). Encoded sizes were unchanged. The production recording lasts approximately 25 seconds.

Chrome identified a link as the LCP candidate in both runs. This misses the perceived completion of the animated hero, which settles around 2.6 seconds after its CSS animation begins. A prototype that used a programmatic jump before the first real input returned roughly 5.3 seconds for LCP. The current script captures the initial result separately and uses real clicks to enter the story. The callback rate describes the hero pointer exercise only. It does not measure composited frames or 3D throughput.

The resource sample sums encoded resource bodies excluding navigation HTML and .txt navigation payloads. It excludes later dynamic imports and scroll-only media. Loopback timings vary with filesystem cache and machine load. This test uses touch emulation and allows software WebGL. It has no network or CPU throttling, field traffic, physical phone, Safari, Firefox or low-memory GPU coverage. No Lighthouse or field score is claimed.

## Cost and safeguards

- The 109 studio files total 5,255,414 bytes on disk. Of these, 96 frames occupy 3,913,258 bytes. WebP stills include 379,990-byte desktop and 142,024-byte phone hero variants.
- The player prefetches locally around the requested pose. Four downloads can be in flight per instance. Mobile uses a three-frame stride and an 18-image cache, desktop up to 34. A 660 × 660 RGBA image takes roughly 1.66 MiB uncompressed. Browser decoding and GPU memory can exceed the cache estimate. Avoid enlarging the frame set without testing memory pressure.
- Intersection observers defer WebGL and suspend offscreen rendering. The fridge and collection share no animation loop with the 2D player. The turntable uses a pixel ratio capped at 1.5. The refrigerator caps it at 1.2 on small screens and 1.75 elsewhere.
- The review JPEGs and WebM live outside public. The application never downloads the documentation video during a normal visit.

## Verification

- Static production export completed for 37 pages. The Windows postbuild emitted 35 supplementary navigation files. TypeScript and ESLint passed.
- Vitest passed 59 tests across two files. Vite issued an advisory about future native loading of the CommonJS test config.
- All eight local Playwright tests passed in 51.0 seconds and passed again in 1.4 minutes with the production capture running concurrently. Coverage includes account creation in the local emulator, a recorded excursion, protected routes, downloads, malformed inspection links, chapter controls, keyboard rotation, sample reports, reverse canvas playback and touch orientation changes.
- The automated axe scan covered WCAG 2 A/AA and 2.1 A/AA tags in the reduced-motion, WebGL-disabled state. Width checks ran at 1024, 768, 430, 390, 360 and 320 pixels. This is a limited automated check. Manual assistive technology testing remains open.
- [Review captures](SCENE_STORYBOARD.md) cover 0%, 20%, 40%, 50%, 60%, 80% and 100% on desktop and mobile. Chrome also replayed the scroll recording.
