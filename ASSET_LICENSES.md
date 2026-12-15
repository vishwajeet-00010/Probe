# Asset inventory

Checked 15 December 2026. Everything visible is served locally. No stock photography, remote textures, paid templates or third-party GLB files ship with Probe.

| Asset or effect | Source and author | Licence and obligations |
| --- | --- | --- |
| Harvest and harvest-sm, berry, orange, slice, kiwi, mint, ice, probe and wash WebP stills | Created for Probe with OpenAI image generation. Transparent artwork encoded locally. | Generated artwork. No third-party stock licence or FIZZ asset included. Preserve the distinction from actual food photography. |
| Keeper, open/0 through open/95 and Blender study | Original procedural models and scripts in src/components/three and scripts | Project work using the Three.js notice below. Cycles study is separate from the distributed sequence. |
| Reports, equipment and dashboard WebPs, preview JPEGs and WebM | Chrome captures of Probe with synthetic local records | Project UI. No customer data or separate native-app screenshots. Retain attribution for bundled type and icons. |
| Anton Latin regular | [Anton Project Authors](https://github.com/googlefonts/AntonFont), 2020, via Fontsource | [SIL OFL 1.1](public/licenses/anton.txt). Unmodified. Retain notice and licence. |
| Fridge, hinged glass, handle, screen texture, shelves, containers, produce, sensor and scan | Original procedural work for Probe in src/components/three | Project work. No third-party model attribution. public/fridge.webp is a transparent frame of this model captured from the WebGL canvas. |
| Leaf and probe mark, object orbit, device frames and point chart | Original SVG, CSS and TypeScript for Probe | Project work. No third-party artwork. |
| Manrope variable, Latin | [Manrope Project Authors](https://github.com/googlefonts/manrope), 2019, via Fontsource | [SIL OFL 1.1](public/licenses/manrope.txt). Retain copyright and licence with the font. No selling the font by itself. |
| Instrument Serif italic, Latin | [Instrument Serif Project Authors](https://github.com/Instrument/instrument-serif), 2022, via Fontsource | [SIL OFL 1.1](public/licenses/instrument-serif.txt). Same distribution conditions. Both fonts are unmodified. |
| UI icons | [Lucide Icons and contributors](https://lucide.dev), including derived Feather icons | [ISC and MIT notices](public/licenses/lucide.txt). Keep copyright and permission notices. |
| Studio lighting, materials and geometry engine | [Three.js and RoomEnvironment](https://github.com/mrdoob/three.js), Three.js authors | [MIT](public/licenses/three.txt). Preserve notice. Generated lighting, no downloaded HDRI. |
| Ticker | [Magic UI Number Ticker](https://magicui.design/docs/components/number-ticker), Magic UI | [MIT](public/licenses/magic-ui.txt). Adapted with bounded interpolation and reduced motion. Keep the notice. |
| Business spotlight | [React Bits Spotlight Card](https://reactbits.dev/components/spotlight-card), David Haz | [MIT with Commons Clause](public/licenses/react-bits.txt). Product-specific CSS implementation of the pointer light. Use as part of an application. Do not redistribute or sell components separately. |
| Earlier device perspective reference | [Aceternity UI 3D Card](https://ui.aceternity.com/components/3d-card-effect), Aceternity UI | [Free components terms](https://ui.aceternity.com/pricing). Current device shells are original CSS and use scroll-driven GSAP transforms. No standalone source redistribution, component packs or premium code. |

Software dependencies retain their respective licences. React Three Fiber and Drei (pmndrs), Lenis (darkroom.engineering), and Motion use MIT. [GSAP and ScrollTrigger](https://gsap.com/community/standard-license/) use Webflow’s standard no-charge licence. This is a product site, not a visual animation builder. The no-charge GSAP and React Bits terms carry restrictions beyond an ordinary MIT licence. Recheck the terms before repackaging.

## Search and design references

[Framer listing](https://www.framer.com/marketplace/templates/fizz/) and [FIZZ live site](https://fizz-template.framer.website/) were studied for visual principles only. See [reference notes](REFERENCE_ANALYSIS.md). No template code, design files, product imagery or logos were imported.

Reviewed options from [Poly Haven](https://polyhaven.com/license), [Poly Pizza](https://poly.pizza), [Kenney](https://kenney.nl/assets/food-kit), [ambientCG](https://ambientcg.com/view?id=Metal021) and [Sketchfab](https://sketchfab.com/3d-models/merchandiser-refrigerator-a6cc78ad3aa24b2580f212fca0c7abd5). The project needed independently movable stocked shelves, a door pivot and a dynamic display in a consistent visual style. The procedural model supplies those directly. No catalogue asset was imported. [Three examples](https://threejs.org/examples/), [GSAP showcase](https://gsap.com/showcase/) and [Codrops](https://tympanus.net/codrops/hub/) were interaction references.

Food guidance comes from the [UK Food Standards Agency](https://www.food.gov.uk/safety-hygiene/chilling). The simulator starts with Probe’s existing 0–5 °C fridge example and evaluates a user-selected alert setting. Day 3 is an imaginary package date. It carries no shelf-life recommendation.
