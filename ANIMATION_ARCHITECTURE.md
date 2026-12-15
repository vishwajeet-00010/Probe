# Motion and rendering architecture

The homepage is a statically exported Next.js route. MarketingLayout keeps the navigation, main landmark and footer. Journey owns the interactive boundary. Its children render immediately, including images and links. Neither the private workspace nor its data provider depends on the landing animation.

## Ownership

| System | Scope | Lifetime |
| --- | --- | --- |
| React and scenes.ts | Chapter text and palette, checkpoints, plane configuration, selection, focusable elements, simulated inputs | Only chapter boundaries update the chapter state during scrolling. No state updates for each decoded frame. |
| CSS | Sticky containing block, responsive art direction, entrance and idle on nested pack and fruit elements, orbit layout, device shells | Rendered from HTML. No dependency on a WebGL context for first paint. |
| useCinema in sequence.ts | GSAP context with one Safety Flip timeline and separate entrance exit, word emphasis, device and closing timelines | Loaded dynamically outside still mode. Context reversion removes scoped animations. Cleanup handles route changes and media changes. |
| Lenis | Fine-pointer smooth scrolling, same-document anchor travel | Uses GSAP's ticker in milliseconds. Scroll events update ScrollTrigger. Touch uses native scrolling. Ticker and instance are removed together. |
| Motion | Berry face, sample receipt and business selector interactions | Runs on inner UI elements separate from scroll transforms. |
| Canvas 2D | Local storage frame selection and painting | Activated near the viewport. Releases image references offscreen. |
| R3F, Three.js and Drei | Live container, exploded model, interactive refrigerator, environment reflections, adaptive resolution | Dynamically imported after visibility and capability checks. Demand rendering, explicit invalidation during motion and no rendering while hidden. |

## Mapping scroll to an image

The pinned area is CSS sticky. ScrollTrigger measures its travel as section height minus stage height, invalidating on refresh. The one-unit timeline has linear progress. For chapter index i above zero, the wipe starts at 0.2i − 0.065 and lasts 0.071. The entering art starts side-on and below centre. Its turn overlaps the outgoing rotation. The previous field blends towards the new hue under the mask. The final transition uses an intermediate mint before the dark field takes over. Native buttons jump to poses measured against the same travel.

Storage normalises progress between 0.339 and 0.481 and applies smoothstep. The resulting value addresses the same frame in either direction. ScrollSequence receives a local seekframe event with the desired fraction. It prioritises the target, endpoints, midpoint and a window on both sides. Four requests can be pending. A paint picks the closest available image and skips unchanged results. A poster stays underneath until the first successful draw. The kitchen round uses a separate canvas and local progress so its button can reverse an opening in flight.

Mobile playback samples every third index while retaining frame 95. Each instance limits its cache to 18 mobile or 34 desktop image references. Save-data and still mode use endpoints. The browser controls decoded image memory and HTTP caching. Failed images are skipped for the life of that component.

## Independent controls

The hero's anchors, scale, roll, depth index, travel, alpha, pointer gain and exit interval are encoded in layers. Desktop and phone CSS refine the anchor positions. Pointer offsets feed individual translate properties. The GSAP exit writes separate travel, roll and zoom variables. CSS entrance and idle effects run inside those planes.

The collection computes position from a five-point orbit. Depth determines size, vertical offset and stack order. The foreground box receives real camera-space rotation. The other subjects are transparent images. The live model uses the same pose function as the WebP generator. Geometry, materials, textures, instances and the environment target are disposed on teardown. The fridge has its own controls, so it never shares a rotation transform with the turntable.

Reduced motion, manual pause and short landscape mode use a compact chapter selector. The selector also works if the animation import fails. WebGL failure leaves local posters, descriptions, chapter navigation, the 2D sequence and simulator controls available. A disabled JavaScript environment can read the introduction and follow ordinary links. The interactive workflow requires JavaScript.
