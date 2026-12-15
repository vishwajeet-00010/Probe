# Asset pipeline

## Shipped artwork

All runtime media lives under public. The homepage needs no remote rendering service. The hero, fruit, ice, probe and dispenser are generated transparent still artwork. The local WebP files are the source artwork used at runtime. The hero has desktop and phone variants. These are designed illustrations of a kitchen scene, separate from the procedural turntable. The original image generation is not deterministic.

The phone, tablet and laptop contain WebP captures of Probe's Reports, Equipment and Dashboard routes from a synthetic Market Kitchen workspace. To refresh them, use the local emulators described in [README](README.md), populate sample records, and capture the corresponding responsive layouts without browser chrome. Do not include account credentials, real customer data or inspector tokens. Keep the page and its sample-data label together.

## Regenerate the exact sequence design

Install the locked dependencies with `npm ci` and have Chrome available. Run `node scripts/render-sequence.mjs` from the project root. The script replaces numbered assets in public/studio/open. The normal Next build only copies those assets.

The renderer imports the same keeper.mjs factory as the live model. It constructs rounded walls, clips, gasket, a label texture, fruit and instanced seeds and leaves. The camera, root angle, key light and four-part separation move over 96 poses. A transparent 868 px WebGL capture is downsampled to 660 px by Sharp. WebP quality is 80 with alpha quality 85. Frame 0 is closed and frame 95 is fully open. Three's generated RoomEnvironment supplies reflections. No GLB download, external lighting map or runtime texture transcoder is needed.

## Alternative Cycles study

Blender was unavailable on the development machine. The following is a separate procedural model for Blender 4.x. Its Python syntax was checked, but the scene has not been run in Blender. It will differ in materials, typography, fruit placement and framing. The shipped animation uses Three.js and is stylised.

```powershell
blender --background --factory-startup --python scripts/blender/keeper.py -- --preview --samples 8
blender --background --factory-startup --python scripts/blender/keeper.py -- --samples 48
node scripts/encode-blender.mjs
```

The script uses a fresh background scene. Preview renders indices 0, 47 and 95. The full command writes transparent PNGs to test-results/cycles. The converter checks each square image for alpha and writes numbered WebPs to test-results/encoded. Review all poses, transparent edges, exposure, labels and lid clearance before substituting the directory for public/studio/open. Use a separate output path when running tests concurrently.

## Browser evidence

From a checkout with dependencies installed, run the commands below. Chrome is required. Video uses Playwright's FFmpeg binary. A different preview server can be selected via BASE_URL.

```powershell
npx playwright install ffmpeg
npm run build
node scripts/review.mjs --save --video --export
```

The --export flag uses a temporary loopback server to serve the built site. Omit it to review the running local development site or BASE_URL. The capture utility waits for timeline setup, the active chapter at each stop and the fully opened pose at 50%. Omit --save to keep comparisons under test-results. The saved output in [docs/previews](docs/previews) includes two viewport sizes, seven scroll positions per size, the open and closed collection, simulated round, service steps, device scene and finale. The WebM records a programmed scroll from the hero through Safety Flip into the collection. This media is documentation and is excluded from the public bundle.
