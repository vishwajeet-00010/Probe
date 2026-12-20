import { useEffect, useRef, useState, type RefObject } from "react";
import { cycle } from "./fruit-data";
export const clamp = (n: number, low = 0, high = 1) =>
  Math.min(high, Math.max(low, n));

type Host = RefObject<HTMLDivElement | null>;

export function useJourney(root: Host, still: boolean) {
  const [step, setStep] = useState(0);
  const [part, setPart] = useState(0);
  useEffect(() => {
    const host = root.current!.closest<HTMLDivElement>(".orchard")!;
    const lead = host.querySelector<HTMLElement>("[data-lead]")!;
    const stops = Array.from(host.querySelectorAll<HTMLElement>("[data-stop]"));
    const team = host.querySelector<HTMLElement>("#team")!;
    const pins = stops.map((s) => s.querySelector<HTMLElement>(".fruit-pin")!);
    let frame = 0,
      previous = scrollY;
    function position() {
      frame = 0;
      const h = innerHeight;
      const centers = stops.map((s) => {
        const b = s.getBoundingClientRect();
        return b.top + b.height / 2 - h / 2;
      });
      const active = centers.reduce(
        (best, d, i) => (Math.abs(d) < Math.abs(centers[best]) ? i : best),
        0,
      );
      const stage = team.getBoundingClientRect();
      const progress = clamp(
        -stage.top / Math.max(1, stage.height - stops[6].offsetHeight),
      );
      const phase = progress < 0.24 ? 0 : progress < 0.76 ? 1 : 2;
      const split = still
        ? Number(phase === 1)
        : clamp(Math.min((progress - 0.115) / 0.245, (0.9 - progress) / 0.245));
      const spread = still ? 1 : clamp(1.45 - Math.abs(centers[1] / h) * 2.22);
      const anchor = pins[active].getBoundingClientRect();
      // Transfer the lead between successive layout anchors. Near the midpoint
      // it tucks into a small spinning seed so it never covers passing text.
      const next = centers[active] > 0 ? active - 1 : active + 1;
      const delta = Math.abs(centers[active]);
      const ratio =
        next >= 0 && next < pins.length
          ? clamp(delta / (delta + Math.abs(centers[next])))
          : 0;
      const other = pins[next]?.getBoundingClientRect() ?? anchor;
      const slide = still ? 0 : clamp((ratio - 0.22) / 0.28);
      const blend = slide * slide * (3 - 2 * slide) * 0.5;
      const pair = active + next === 1;
      let x = anchor.left + anchor.width / 2,
        y = anchor.top + anchor.height / 2;
      if (!still) {
        x += (other.left + other.width / 2 - x) * blend;
        y += (other.top + other.height / 2 - y) * (pair ? ratio : blend);
      }
      const size = anchor.width * (1 - (pair ? 0.28 : 0.81) * slide);
      lead.style.setProperty("--cx", x + "px");
      lead.style.setProperty("--cy", y + "px");
      lead.style.setProperty("--size", size + "px");
      lead.dataset.turn = String(
        (centers[active] < 0 ? 1 : -1) * (ratio * 0.88 + slide * 2.7) +
          (active === 6
            ? (progress < 0.24
                ? progress / 0.24
                : progress < 0.76
                  ? 1
                  : 1 + (progress - 0.76) / 0.24) *
              Math.PI *
              2
            : 0),
      );
      host.style.setProperty("--spread", String(spread));
      host.style.setProperty("--split", String(split));
      host.style.setProperty(
        "--drift",
        String(still ? 0 : clamp(-centers[active] / h, -0.5, 0.5)),
      );
      if (previous !== scrollY)
        host.dataset.direction = previous > scrollY ? "back" : "forward";
      previous = scrollY;
      setStep(active);
      setPart(phase);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(position);
    }
    const resize = new ResizeObserver(schedule);
    stops.forEach((el) => resize.observe(el));
    position();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [root, still]);
  useFruitScene(root);
  return { step, part };
}

export function useFruitScene(root: Host, bounded = false) {
  useEffect(() => {
    const el = root.current!;
    if (
      bounded &&
      (navigator as Navigator & { connection?: { saveData?: boolean } })
        .connection?.saveData
    )
      return;
    let dispose: (() => void) | undefined,
      closed = false;
    import("./scene")
      .then(({ startScene }) => {
        if (!closed)
          dispose = startScene(el, el.querySelector("canvas")!, bounded);
      })
      .catch(() => {
        /* The local fruit portraits also work without WebGL. */
      });
    return () => {
      closed = true;
      dispose?.();
    };
  }, [root, bounded]);
}

export function usePop() {
  const [sound, setSound] = useState(false);
  const ctx = useRef<AudioContext | null>(null);
  useEffect(
    () => () => {
      void ctx.current?.close();
      ctx.current = null;
    },
    [],
  );
  function pop(pitch = 390, force = false) {
    if ((!sound && !force) || !window.AudioContext) return;
    const a = (ctx.current ??= new AudioContext());
    if (a.state === "suspended") void a.resume();
    const tone = a.createOscillator(),
      gain = a.createGain(),
      t = a.currentTime;
    tone.frequency.setValueAtTime(pitch * 0.62, t);
    tone.frequency.exponentialRampToValueAtTime(pitch * 1.73, t + 0.072);
    tone.frequency.exponentialRampToValueAtTime(pitch * 1.44, t + 0.14);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.085, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.175);
    tone.connect(gain).connect(a.destination);
    tone.start(t);
    tone.stop(t + 0.18);
  }
  return {
    pop,
    sound,
    toggle: () => {
      if (!sound) pop(490, true);
      setSound(!sound);
    },
  };
}

export function useMotion() {
  const [pause, setPause] = useState(false);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const pref = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(pref.matches);
    update();
    pref.addEventListener("change", update);
    return () => pref.removeEventListener("change", update);
  }, []);
  return {
    still: pause || reduced,
    reduced,
    toggle: () => setPause((p) => !p),
  };
}

export function useRotation(
  kind: number,
  setKind: (n: number) => void,
  active: boolean,
  reset: number,
) {
  useEffect(() => {
    if (!active) return;
    const timeout = window.setInterval(() => {
      if (!document.hidden) setKind(cycle(kind + 1));
    }, 2600);
    return () => window.clearInterval(timeout);
  }, [active, kind, setKind, reset]);
}
