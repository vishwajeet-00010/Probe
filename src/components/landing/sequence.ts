import { useEffect, useRef, useState, type RefObject } from "react";
import { useReducedMotion } from "motion/react";

export interface Rig {
  x: number;
  y: number;
  zoom: number;
  open: number;
  scan: number;
  frames: Set<() => void>;
}
type Phase = "overview" | "challenges" | "how" | "simulator";
export function useSequence(
  root: RefObject<HTMLElement | null>,
  stepCount: number,
) {
  const rig = useRef<Rig>({
    x: 0,
    y: 0,
    open: 0,
    zoom: 0,
    scan: 0,
    frames: new Set(),
  });
  const [phase, setPhase] = useState<Phase>("overview"),
    [step, setStep] = useState(0);
  const reduced = !!useReducedMotion();
  const seek = useRef<((i: number) => void) | null>(null);
  useEffect(() => {
    const host = root.current!;
    const scene = rig.current;
    const how = host.querySelector<HTMLElement>("#how")!;
    const progress = how.querySelector<HTMLElement>(".workflow-progress")!;
    const challenges = host.querySelector<HTMLElement>("#challenges")!;
    const simulator = host.querySelector<HTMLElement>("#simulator")!;
    Object.assign(scene, { zoom: 0, open: 0, scan: 0, x: 0, y: 0 });
    const media = matchMedia(
      "(max-width: 760px), (max-height: 660px), (prefers-reduced-motion: reduce)",
    );
    const cursor = (e: PointerEvent) => {
      if (compact() || e.pointerType !== "mouse") return;
      scene.x = (e.clientX / innerWidth) * 2 - 1;
      scene.y = (e.clientY / innerHeight) * 2 - 1;
      host.style.setProperty("--dx", scene.x * 12 + "px");
      host.style.setProperty("--dy", scene.y * 12 + "px");
      scene.frames.forEach((draw) => draw());
    };
    const compact = () => reduced || media.matches;
    function sync() {
      const line = Math.floor(innerHeight * 0.55);
      const here =
        simulator.getBoundingClientRect().top <= line
          ? "simulator"
          : how.getBoundingClientRect().top <= line
            ? "how"
            : challenges.getBoundingClientRect().top <= line
              ? "challenges"
              : "overview";
      setPhase(here);
      if (compact() && scene.open !== (here === "simulator" ? 0.8 : 0)) {
        Object.assign(scene, {
          zoom: 0,
          open: here === "simulator" ? 0.8 : 0,
          scan: 0,
          x: 0,
          y: 0,
        });
        scene.frames.forEach((draw) => draw());
      }
    }
    // Use the same entry line for the observer and the phase calculation.
    // Pixel margins keep the trigger aligned with the viewport height on resize.
    let observer: IntersectionObserver;
    function watchSections() {
      observer?.disconnect();
      const line = Math.floor(innerHeight * 0.55);
      observer = new IntersectionObserver(sync, {
        rootMargin: `0px 0px -${innerHeight - line}px 0px`,
      });
      host
        .querySelectorAll(".voyage > section")
        .forEach((section) => observer.observe(section));
      sync();
    }
    let cancelled = false,
      version = 0,
      dispose = () => {};
    async function mount() {
      const current = ++version;
      if (compact()) return;
      const modules = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
        import("lenis"),
      ]).catch(() => null);
      if (!modules) {
        host.classList.add("native-scroll");
        return;
      }
      const [{ gsap }, { ScrollTrigger }, { default: Lenis }] = modules;
      if (cancelled || compact() || current !== version) return;
      gsap.registerPlugin(ScrollTrigger);
      const lenis = new Lenis({
        lerp: 0.22,
        anchors: { offset: -80 },
        smoothWheel: true,
      });
      const tick = (t: number) => lenis.raf(t * 1000);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      const context = gsap.context(() => {
        const draw = () => scene.frames.forEach((draw) => draw());
        gsap
          .timeline({
            scrollTrigger: {
              trigger: challenges,
              start: "top bottom",
              end: "top top",
              // The fridge also eases its camera and door toward the rig.
              scrub: 0.18,
            },
            onUpdate: draw,
          })
          .to(scene, { zoom: 1, scan: 1, ease: "none", duration: 1 }, 0)
          .to(
            scene,
            { open: 0.85, ease: "power1.inOut", duration: 0.82 },
            0.15,
          );
        progress.style.setProperty("--progress", "0");
        const steps = ScrollTrigger.create({
          trigger: how,
          start: "top 80px",
          end: "bottom bottom",
          onUpdate: (self) => {
            const position = self.progress * stepCount;
            setStep(Math.min(stepCount - 1, Math.floor(position)));
            progress.style.setProperty("--progress", String(position));
            scene.zoom = 1 - 0.85 * self.progress;
            scene.scan = position % 1;
            draw();
          },
        });
        seek.current = (i) => {
          lenis.scrollTo(
            steps.start + ((steps.end - steps.start) * (i + 0.45)) / stepCount,
            { immediate: true },
          );
          setStep(i);
        };
        gsap.to(host.querySelector(".molecule"), {
          y: 190,
          rotate: 28,
          ease: "none",
          scrollTrigger: {
            trigger: host,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
          },
        });
      }, host);
      dispose = () => {
        seek.current = null;
        progress.style.removeProperty("--progress");
        context.revert();
        gsap.ticker.remove(tick);
        lenis.destroy();
      };
    }
    function rebuild() {
      dispose();
      dispose = () => {};
      Object.assign(scene, { zoom: 0, open: 0, scan: 0, x: 0, y: 0 });
      host.style.removeProperty("--dx");
      host.style.removeProperty("--dy");
      scene.frames.forEach((draw) => draw());
      sync();
      void mount();
    }
    watchSections();
    void mount();
    host.addEventListener("pointermove", cursor);
    window.addEventListener("resize", watchSections);
    media.addEventListener("change", rebuild);
    return () => {
      cancelled = true;
      dispose();
      host.removeEventListener("pointermove", cursor);
      observer.disconnect();
      window.removeEventListener("resize", watchSections);
      media.removeEventListener("change", rebuild);
    };
  }, [reduced, root, stepCount]);
  return {
    rig,
    phase,
    step,
    reduced,
    go: (i: number) => (seek.current ? seek.current(i) : setStep(i)),
  };
}
