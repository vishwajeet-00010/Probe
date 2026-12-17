# Probe Web

Food-safety records and inspection reporting for independent food businesses.

**Firebase-only architecture — no application server.** The site is a Next.js static
export served by Firebase Hosting; the browser (and the Probe Flutter app) talk to
Firebase Auth and Cloud Firestore directly. `firestore.rules` is the security boundary.
Billing is RevenueCat (Web Billing + mobile in-app purchases). Everything fits the free
Firebase **Spark** plan.

## Fruit homepage

Open [Probe](http://127.0.0.1:3000/) to explore the fruit carousel, a kitchen shift, teamwork and sample checks. The main fruit changes every 2.6 seconds. Tap to swap or pull off up to six minis. Select a mini to change it, then drag it to the centre or use Merge. On a keyboard, focus the fruit and use the arrows to swap, S to split and Delete on a mini to merge. Automatic motion pauses while minis are out. Sound is optional.

The 3D models and shaders live in `src/components/orchard`. Run `node scripts/render-fruit.mjs` to regenerate the six local WebP fallbacks after editing the models. Headings use Bagel Fat One, licensed under the [SIL Open Font License](public/licenses/bagel-fat-one.txt).

## Kitchen demo

[Desktop preview](docs/previews/probe-desktop.jpg) · [Phone preview](docs/previews/probe-mobile.jpg)

Open [the kitchen demo](http://127.0.0.1:3000/demo) and select **Explore Probe**. Scroll or jump between the five Safety Flip chapters. In the [collection](http://127.0.0.1:3000/demo#collection), drag the box or use its rotation slider, then lift the lid. **Skip to demo** opens a [simulated kitchen round](http://127.0.0.1:3000/demo#simulator) where you can try a reading, log sample checks and create a sample report. The demonstration never writes to a business workspace.

[Watch the scroll demo](docs/previews/safety-flip.webm) · [Compare all chapters](SCENE_STORYBOARD.md) · [Implementation and limitations](IMPLEMENTATION_REPORT.md)

## Quick start

For a local trial without cloud credentials, use Node 22+ and Java 21+.
Run `npm ci` once on a fresh checkout. Open two terminals in this folder.
Run `npm run emulators` in the first and `npm run dev:local` in the second.
Open [local signup](http://127.0.0.1:3000/signup), use a test address such as
`owner@example.test` and a test password of at least 10 characters, click
**Verify local test account**, and create your business. Keep both terminals
running. Local records and accounts reset when the emulators stop.
Run `npm run test:local` in a third terminal with Chrome installed to exercise the public pages and local owner workflow. The first run needs network access for dependencies and emulator downloads. The launchers use ports 3000, 4000, 8085 and 9099. Stop both processes with Ctrl+C. On PowerShell systems where npm scripts are blocked, use `npm.cmd` in place of `npm`.

To run only the public demo, install packages with `npm ci`, then use `npm run dev` and visit [localhost](http://localhost:3000/). Stop the local test server first if it occupies port 3000. Authentication and saved records need either the emulator pair or a configured Firebase project.

## Run with a Firebase project

```powershell
npm install
if (!(Test-Path .env.local)) { Copy-Item .env.example .env.local }
# Fill the NEXT_PUBLIC_FIREBASE_* values in .env.local before starting.
npm run dev
```

For live sign-in and persistent records, configure your project as described in
[deployment](docs/DEPLOYMENT.md). The local verification button is excluded from production.

## Commands

```powershell
npm run lint
npm run typecheck
npm test               # unit tests (domain rules, Firestore diff/codec, PDFs)
npm run build          # static export to out/
npm run measure        # local Chrome metrics for the built export
npm run test:local     # with both local services running
npm run deploy         # only for a configured and authorised live project
# Static site running (npm run build && npx serve out, or npm run preview):
npx playwright test
```

Node 22+ required. Use `npm run build` to include Windows export compatibility. Never put service account keys in the client configuration. Deployment publishes the site, rules and indexes. Confirm the target project before using it.

## Docs

- [Reference study](REFERENCE_ANALYSIS.md), [creative direction](CREATIVE_DIRECTION.md), [animation architecture](ANIMATION_ARCHITECTURE.md) and [asset pipeline](ASSET_PIPELINE.md)

- [Design system](DESIGN_SYSTEM.md) and [animation guide](ANIMATION_GUIDE.md)
- [Asset licences](ASSET_LICENSES.md), [performance results](PERFORMANCE_REPORT.md) and [development progress](DEVELOPMENT_PROGRESS.md)

- [docs/FIREBASE_SCHEMA.md](docs/FIREBASE_SCHEMA.md) — collections, fields, write recipes, RevenueCat conventions (shared with the Flutter app)
- [firestore.rules](firestore.rules) — tenant, role and record-integrity enforcement
- [PROJECT_IMPLEMENTATION.md](PROJECT_IMPLEMENTATION.md) — feature inventory, security model, known gaps
- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) — Firebase, RevenueCat and hosting setup
