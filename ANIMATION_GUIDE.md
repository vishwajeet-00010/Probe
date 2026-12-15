# Motion and rendering

| Interaction | Trigger and implementation | Tuning and cost |
| --- | --- | --- |
| Environmental depth | landing/sequence.ts listens for mouse movement and updates --dx and --dy. landing.css offsets the grid, particles, orbit and sensors. | Keep offsets small. Seventeen CSS particles drift using transforms only. |
| Camera and rotation | The R3F Unit in three/refrigerator.tsx eases towards the rig. Drag, arrow keys and reset change the rotation in landing/stage.tsx. | The exponential interpolation uses elapsed frame time. Keep the stops within the frame. Touch pan-y retains native scrolling. |
| Cabinet reveal | As challenges enter the viewport GSAP ScrollTrigger scrubs zoom, scan and hinged door opening. | Tune the first timeline in sequence.ts. The hinge pivots at the right edge. The scanner is two transparent planes. |
| Workflow | CSS sticky positioning holds the visual and workflow while ScrollTrigger maps five equal progress intervals to the steps. Step buttons seek via Lenis. | Edit the steps array and interval count together. The sample alert changes the display and lighting only on step four. |
| Simulation | Changing the food extends one shelf and refreshes the mobile locator. Temperature repaints the local canvas texture. | The cabinet, containers and instanced produce remain mounted. Each replaced display texture is disposed. |
| Device tilt and business spotlight | Pointer offsets in landing/showcase.tsx set --tilt, --pitch and --light. A Motion transition shows the selected business. | No global hover loop. Each business has a button and a keyboard-accessible destination. |
| UI feedback | Motion animates dropdowns, workflow explanations, press feedback and native dialog content. dashboard/temperature.tsx animates numeric changes for 240 ms. | Do not animate validation, record submission or the underlying stored value. |
| Scroll | Lenis uses the GSAP ticker and forwards scroll updates to ScrollTrigger. R3F uses its own demand renderer. | Avoid an additional animation loop. On teardown remove ticker and event listeners, revert the scoped GSAP context and destroy Lenis. |

On narrow or short screens use native scrolling and explicit step buttons. Reduced motion bypasses the scroll timeline, removes drift and tilt, and applies camera changes directly. The visual uses a local WebP while the dynamic chunk loads, on missing WebGL2, on graphics failure or with data saving enabled. An IntersectionObserver gates the canvas and pauses offscreen frames. The renderer requests additional frames only for actual changes and settling. The studio uses a generated environment map with explicit cleanup. See [measured performance](PERFORMANCE_REPORT.md).
