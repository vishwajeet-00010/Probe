import * as T from "three";
import { buildFruit, drop } from "./models";
import { fruits } from "./fruit-data";

type Actor = {
  model: T.Group;
  kind: number;
  birth: number;
  sign: number;
  eyes: T.Object3D;
  pulse: string;
};
const clamp = (v: number) => Math.min(1, Math.max(0, v));

// One transparent viewport follows the HTML controls. A single camera keeps
// detached fruit, the carousel, and the moving lead in the same coordinate space.
export function startScene(
  root: HTMLElement,
  canvas: HTMLCanvasElement,
  bounded = false,
) {
  const context = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    premultipliedAlpha: true,
  });
  if (!context) return;
  const renderer = new T.WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: true,
  });
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(0, 1, 1, 0, 0.1, 6000);
  camera.position.z = 3000;
  const models = fruits.map((_, i) => buildFruit(i));
  // The leader has its own deformation uniforms. Detached pieces share
  // the untouched geometry and shader materials.
  const anchor = new T.Vector3(),
    pull = new T.Vector2(),
    velocity = new T.Vector2(),
    desired = new T.Vector2();
  const leaders = models.map((original) => {
    const model = original.clone();
    model.traverse((m) => {
      if (m instanceof T.Mesh) {
        m.material = m.material.clone();
        m.material.uniforms.pull.value = pull;
        m.material.uniforms.anchor.value = anchor;
      }
    });
    return model;
  });
  const beads = fruits.map((_, i) => drop(i));
  const actors = new Map<HTMLElement, Actor>();
  const drops = Array.from({ length: 9 }, () => {
    const d = beads[0].clone();
    scene.add(d);
    return d;
  });
  let w = 0,
    h = 0,
    frame = 0,
    clock = 0,
    lastTime = 0,
    pointerX = 0,
    pointerY = 0,
    tiltX = 0,
    tiltY = 0;
  let dirty = true,
    alive = true;
  const invalidate = () => {
    dirty = true;
  };
  function move(e: PointerEvent) {
    const box = bounded ? canvas.getBoundingClientRect() : null;
    pointerX = clamp((e.clientX - (box?.left ?? 0)) / (w || 1)) - 0.5;
    pointerY = clamp((e.clientY - (box?.top ?? 0)) / (h || 1)) - 0.5;
  }
  function lost(e: Event) {
    e.preventDefault();
    root.removeAttribute("data-rendered");
  }
  let visible = true;
  const viewport = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    invalidate();
  });
  const resize = new ResizeObserver(invalidate);
  if (bounded) {
    viewport.observe(canvas);
    resize.observe(canvas);
  }
  const observer = new MutationObserver(invalidate);
  observer.observe(root, {
    attributes: true,
    childList: true,
    subtree: true,
    attributeFilter: [
      "data-kind",
      "data-pulse",
      "data-still",
      "data-step",
      "data-selected",
      "style",
      "data-moving",
      "data-joining",
    ],
  });
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", invalidate);
  window.addEventListener("pointermove", move, { passive: true });
  window.addEventListener("scroll", invalidate, { passive: true });
  window.addEventListener("resize", invalidate);
  function paint(time: number) {
    if (!alive) return;
    frame = requestAnimationFrame(paint);
    const still = root.hasAttribute("data-still");
    if (
      !visible ||
      document.hidden ||
      context?.isContextLost() ||
      (still && !dirty)
    )
      return;
    const dt = Math.min(65, time - lastTime);
    lastTime = time;
    if (!still) clock += dt;
    dirty = false;
    const bounds = bounded ? canvas.getBoundingClientRect() : null;
    const width = Math.round(bounds?.width ?? innerWidth),
      height = Math.round(bounds?.height ?? innerHeight);
    if (!width || !height) return;
    if (w !== width || h !== height) {
      w = width;
      h = height;
      camera.right = w;
      camera.top = h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(
        Math.min(devicePixelRatio, 1.65, Math.sqrt(3000000 / (w * h))),
      );
      renderer.setSize(w, h, false);
    }
    tiltX += (pointerX - tiltX) * (1 - Math.exp(-dt * 0.009));
    tiltY += (pointerY - tiltY) * (1 - Math.exp(-dt * 0.009));
    const t = clock * 0.001;
    for (const [el, actor] of actors)
      if (!el.isConnected) {
        scene.remove(actor.model);
        actors.delete(el);
      }
    for (const d of drops) d.visible = false;
    for (const el of root.querySelectorAll<HTMLElement>("[data-kind]")) {
      const r = el.getBoundingClientRect();
      const lead = el.hasAttribute("data-lead");
      const kind = Number(el.dataset.kind);
      const pulse = el.dataset.pulse ?? "";
      let a = actors.get(el);
      if (
        r.bottom < 0 ||
        r.top > innerHeight ||
        r.right < 0 ||
        r.left > innerWidth ||
        r.width < 2 ||
        el.closest("[inert]")
      ) {
        if (a) a.model.visible = false;
        continue;
      }
      if (!a || a.kind !== kind) {
        if (a) scene.remove(a.model);
        const model = (lead ? leaders : models)[kind].clone();
        a = {
          model,
          kind,
          birth: a ? clock : -2000,
          sign: root.dataset.direction === "back" ? -1 : 1,
          eyes: model.getObjectByName("eyes")!,
          pulse,
        };
        actors.set(el, a);
        scene.add(model);
      }
      const mesh = a.model;
      mesh.visible = true;
      const phase = (kind + Number(el.dataset.phase ?? 0)) * 1.13;
      const p = still ? 1 : clamp((clock - a.birth) / 690);
      const spin = Math.pow(1 - p, 2.2);
      const wobble = Math.sin(p * 15.7) * (1 - p);
      if (pulse !== a.pulse) {
        a.pulse = pulse;
        mesh.userData.hit = clock;
      }
      const impact = still
        ? 1
        : clamp((clock - (mesh.userData.hit ?? -2000)) / 720);
      const squash = Math.sin(impact * 16) * (1 - impact) * 0.25;
      const angle = Number(el.dataset.turn ?? 0);
      const x = r.left + r.width / 2 - (bounds?.left ?? 0),
        y = h - r.top - r.height / 2 + (bounds?.top ?? 0);
      const radius = r.width * 0.463;
      const bob = still ? 0 : Math.sin(t * 2.05 + phase) * 0.022;
      const bend = still ? 0 : Number(el.dataset.bend ?? 0);
      mesh.position.set(x, y + radius * bob, lead ? 0 : 550);
      mesh.rotation.set(
        still ? 0.06 : 0.085 + Math.cos(t * 1.4 + phase) * 0.063 + tiltY * 0.39,
        still
          ? -0.095
          : Math.sin(t * 1.38 + phase) * 0.215 +
              tiltX * 0.66 -
              a.sign * spin * 5.66 +
              angle,
        still
          ? 0.04
          : Math.sin(t * 1.79 + phase) * 0.091 + spin * 0.47 * a.sign + bend,
      );
      mesh.scale.set(
        radius * (1 + squash + wobble * 0.21),
        radius * (1 - squash - wobble * 0.18 + bob),
        radius,
      );
      const blink = (t + phase * 0.12) % 3.43;
      a.eyes.scale.y = still
        ? 1
        : 1 - 0.967 * Math.max(0, 1 - Math.abs(blink - 0.13) / 0.104);
      if (lead) {
        anchor.set(x, y + radius * bob, radius);
        desired.set(Number(el.dataset.px ?? 0), Number(el.dataset.py ?? 0));
        if (still) {
          pull.set(0, 0);
          velocity.set(0, 0);
        } else {
          // Substeps keep the damped spring stable at low frame rates.
          for (let left = dt; left > 0; left -= 8) {
            const s = Math.min(8, left) * 0.001;
            velocity
              .addScaledVector(desired, 1150 * s)
              .addScaledVector(pull, -1150 * s)
              .multiplyScalar(Math.exp(-30 * s));
            pull.addScaledVector(velocity, s);
          }
        }
        drops.forEach((d, i) => {
          d.geometry = beads[kind].geometry;
          d.material = beads[kind].material;
          const q = (still ? 0 : t) * (0.32 + i * 0.014) + i * 2.41;
          const ring =
            1.02 +
            (i % 3) * 0.146 +
            Math.sin(q * 1.9) * 0.055 +
            Math.sin(p * 3.14) * 0.26;
          const k = (0.026 + 0.019 * (i % 4)) * radius;
          d.position.set(
            x + Math.cos(q) * radius * ring,
            y + Math.sin(q) * radius * ring * 0.83,
            Math.sin(q * 1.6) * radius * 0.59,
          );
          d.scale.setScalar(k * (1 - squash));
          d.visible = true;
        });
      }
    }
    renderer.render(scene, camera);
    if (!root.hasAttribute("data-rendered"))
      root.setAttribute("data-rendered", "");
  }
  frame = requestAnimationFrame(paint);
  return () => {
    alive = false;
    cancelAnimationFrame(frame);
    observer.disconnect();
    viewport.disconnect();
    resize.disconnect();
    window.removeEventListener("pointermove", move);
    window.removeEventListener("resize", invalidate);
    window.removeEventListener("scroll", invalidate);
    canvas.removeEventListener("webglcontextlost", lost);
    canvas.removeEventListener("webglcontextrestored", invalidate);
    for (const model of leaders)
      model.traverse((m) => {
        if (m instanceof T.Mesh) m.material.dispose();
      });
    for (const obj of [...models, ...beads])
      obj.traverse((m) => {
        if (m instanceof T.Mesh) {
          m.geometry.dispose();
          m.material.dispose();
        }
      });
    renderer.dispose();
    root.removeAttribute("data-rendered");
  };
}
