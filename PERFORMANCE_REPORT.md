# Probe performance report · 15 December 2026

## Final local run

Run `npm run build`, then `npm run measure`. scripts/measure.mjs serves the export on a temporary loopback port, compresses text resources with gzip, opens fresh headless Chrome contexts, injects web-vitals for measurement only and closes both server and browser. The test computer ran Chrome 159.0.8154.59 on Windows. WebGL2 was active. Software WebGL was allowed. No CPU or network throttling was applied.

| Viewport | DOM ready | LCP | INP | CLS | Compressed JS | Resource bodies | Animation callbacks/s |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1440 × 900 | 298 ms | 552 ms | 48 ms | 0.00133 | 498 KiB | 610 KiB | 82 |
| 390 × 844, phone emulation | 97 ms | 148 ms | 24 ms | 0.00404 | 447 KiB | 559 KiB | 144 |

Both samples fall within the brief's 2500 ms LCP, 200 ms INP and 0.1 CLS budgets. These are single local observations. No real-world percentile, mobile hardware speed or sustained GPU frame rate can be inferred. A prior desktop run measured 388 ms LCP, 56 ms INP and the same CLS to three decimals. Field measurements over representative networks and devices are still needed.

- The resource snapshot is taken 1.1 seconds after the live canvas becomes available. It includes loaded scripts, fonts, poster and styles. It excludes document HTML, Next navigation text segments and headers. The 54,854-byte WebP is available before graphics initialization.
- Interaction sampling covers keyboard rotation, reset, category selection and a temperature change. A two-second synthetic pointer sweep counts browser animation callbacks, including frames without GPU work. On the phone layout the visual may leave the viewport early. A faster callback rate is not a mobile rendering benchmark.
- The page downloads its largest dependency group when WebGL2 support and visibility are confirmed. The local poster and HTML remain usable without it. The dashboard does not instantiate Three.js. Disabling speculative public link prefetch reduced observed desktop script transfer from 684 to 498 KiB. Compact mode omits the desktop scroll libraries. Produce uses instancing, DPR is capped and adaptive, the studio lighting is generated once per mount, and the renderer sleeps between changes.
- Main bottlenecks are graphics library parsing, shader setup and lighting generation on slower GPUs. Next steps include testing lower-tier Android and iOS Safari, real cellular throttling and field telemetry with privacy review. A development-only Three.Clock deprecation warning from React Three Fiber remains visible in Chrome. No browser exceptions occurred in the final landing workflow.

## Verification

37 static pages built. On Windows, 35 navigation-file aliases were generated from nested segment paths. The measurement server verified the built homepage → pricing → signup flow with no failed requests. ESLint and standalone TypeScript passed. 59 unit tests and all seven local Playwright tests passed. The forced WebGL fallback scan reported no axe violations under the tested WCAG 2.0/2.1 A and AA tags. Width checks covered 320, 360, 390, 430, 768 and 1024 px plus desktop inspection. This is partial accessibility coverage, not certification.
