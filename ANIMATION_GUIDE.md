# Working on Probe motion

Start with the [scene map](SCENE_STORYBOARD.md) and [runtime architecture](ANIMATION_ARCHITECTURE.md). Edit chapter words, art, colours and landing poses in `src/components/landing/scenes.ts`. Keep the five poses inside their chapter ranges. Change scroll timing in `sequence.ts` and mobile framing in `src/app/landing.css`.

- Keep the central subject clear of chapter controls. Check the box at 40% and 50%, then scroll back through the same frames.
- Use the range or drag to rotate the box. Select another item with the arrows or a named button. Use Pause rotation to hold an item. The fridge uses pointer drag, arrow keys, Home and Reset.
- Check the intro pause, chapter buttons and skip links without WebGL and with reduced motion. At narrow widths allow vertical panning while dragging horizontally.
- Run `npm run test:local` with the local emulator pair. Run `node scripts/review.mjs` separately to inspect new screenshots under test-results. The test runner clears that directory. See [asset pipeline](ASSET_PIPELINE.md) for saved media.
