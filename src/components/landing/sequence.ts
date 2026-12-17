import { useEffect, useState, type RefObject } from "react";
import { chapters, layers, clamp, stops } from "./scenes";
import { seekFrame } from "./scroll-sequence";
export interface Rig {
  x: number;
  y: number;
  zoom: number;
  open: number;
  scan: number;
  frames: Set<() => void>;
}
export function useCinema(
  root: RefObject<HTMLDivElement | null>,
  still: boolean,
) {
  const [step, setStep] = useState(0);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const host = root.current!,
      intro = host.querySelector<HTMLElement>(".opening")!,
      flip = host.querySelector<HTMLElement>("#how")!,
      stage = flip.querySelector<HTMLElement>(".flip-stage")!;
    let cancelled = false,
      cleanup = () => {};
    const point = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || still) return;
      intro.style.setProperty(
        "--mx",
        (e.clientX / innerWidth - 0.5) * 26 + "px",
      );
      intro.style.setProperty(
        "--my",
        (e.clientY / innerHeight - 0.5) * 24 + "px",
      );
    };
    let scrollToChapter = (y: number) =>
      window.scrollTo({ top: y, behavior: "instant" });
    const reveal = (e: Event) => {
      const i = (e as CustomEvent<number>).detail;
      if (still || host.classList.contains("cinema-error")) {
        setStep(i);
        return;
      }
      const y =
        flip.getBoundingClientRect().top +
        window.scrollY +
        (flip.offsetHeight - stage.offsetHeight) * stops[i];
      scrollToChapter(y);
    };
    flip.addEventListener("chapter", reveal);
    intro.addEventListener("pointermove", point);
    async function mount() {
      host.classList.remove("cinema-error");
      if (still) {
        stage.style.removeProperty("--progress");
        seekFrame(stage, 1);
        return;
      }
      const [{ gsap }, { ScrollTrigger }, { default: Lenis }] =
        await Promise.all([
          import("gsap"),
          import("gsap/ScrollTrigger"),
          import("lenis"),
        ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const lenis = matchMedia("(pointer:fine)").matches
        ? new Lenis({ lerp: 0.16, anchors: true })
        : null;
      const tick = (time: number) => lenis?.raf(time * 1000);
      if (lenis) {
        // Cancel any in-flight anchor animation when a chapter is selected.
        scrollToChapter = (y) => lenis.scrollTo(y, { immediate: true, force: true });
        gsap.ticker.add(tick);
        lenis.on("scroll", ScrollTrigger.update);
      }
      cleanup = () => {
        if (lenis) {
          gsap.ticker.remove(tick);
          lenis.destroy();
        }
      };
      const context = gsap.context(() => {
        const planes = [...intro.querySelectorAll<HTMLElement>("[data-plane]")];
        const graphic = [...stage.querySelectorAll<HTMLElement>(".chapter")];
        const master = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: flip,
            start: "top top",
            end: () => "+=" + (flip.offsetHeight - stage.offsetHeight),
            invalidateOnRefresh: true,
            scrub: true,
          },
        });
        const state = { p: 0 };
        let lastStep = -1;
        const draw = () => {
          const p = state.p;
          const i = Math.min(4, Math.floor(p * 5 + 0.095));
          if (lastStep !== i) {
            lastStep = i;
            setStep(i);
          }
          stage.style.setProperty("--progress", p * 100 + "%");
          const f = clamp((p - 0.339) / 0.142);
          seekFrame(graphic[2], f * f * (3 - 2 * f));
        };
        draw();
        master.to(state, { p: 1, duration: 1, onUpdate: draw }, 0);
        graphic.forEach((el, i) => {
          gsap.set(
            el.querySelectorAll(".word,.flip-art,.fragment-a,.fragment-b"),
            { x: 0, y: 0, xPercent: -50, yPercent: -50 },
          );
          const item = chapters[i],
            start = i * 0.2 - 0.065;
          if (i > 0) {
            master.to(
              graphic[i - 1],
              {
                backgroundColor: i === 4 ? "#98d7be" : item.bg,
                duration: 0.071,
              },
              start,
            );
            master.fromTo(
              el,
              { clipPath: "circle(0% at 50% 52%)" },
              { clipPath: "circle(95% at 50% 52%)", duration: 0.071 },
              start,
            );
            master.fromTo(
              el.querySelector(".word"),
              { xPercent: -18, scale: 0.78 },
              { xPercent: -50, scale: 1, duration: 0.09 },
              start,
            );
          }
          const art = el.querySelector(".flip-art");
          master.fromTo(
            art,
            {
              rotateY: i ? -72 : 0,
              rotate: i ? -22 : 0,
              scale: i ? 0.5 : 0.94,
              yPercent: i ? -28 : -50,
            },
            {
              rotateY: 0,
              rotate: 0,
              scale: 1,
              yPercent: -50,
              duration: i ? 0.078 : 0.05,
            },
            Math.max(start, 0),
          );
          master.to(
            art,
            {
              rotate: i === 1 ? 26 : 7,
              rotateY: i === 1 ? 22 : 10,
              scale: 1.105,
              "--light-level": 1.07,
              duration: 0.108,
            },
            i * 0.2 + 0.024,
          );
          if (i < 4)
            master.to(
              art,
              {
                rotateY: 73,
                scale: 0.58,
                rotate: 28,
                yPercent: -63,
                duration: 0.071,
              },
              i * 0.2 + 0.134,
            );
          master.fromTo(
            el.querySelector(".fragment-a"),
            { yPercent: 5, rotate: -31 },
            {
              yPercent: -85,
              rotate: 29,
              duration: i === 4 ? 0.265 : i ? 0.26 : 0.2,
            },
            Math.max(0, start),
          );
          master.fromTo(
            el.querySelector(".fragment-b"),
            { yPercent: -83, rotate: 34 },
            {
              yPercent: -8,
              rotate: -21,
              duration: i === 4 ? 0.255 : i ? 0.26 : 0.2,
            },
            Math.max(0, start),
          );
        });

        const exit = gsap.timeline({
          scrollTrigger: {
            trigger: intro,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
        for (const plane of planes) {
          const config = layers[plane.dataset.plane as keyof typeof layers];
          const [, , , , , travel, alpha, , begin, end] = config;
          const subject = plane.dataset.plane === "pack";
          exit.fromTo(
            plane,
            { opacity: alpha, "--travel": "0%", "--roll": "0deg", "--zoom": 1 },
            {
              "--travel": travel + "%",
              opacity: plane.dataset.plane === "field" ? 1 : 0.12,
              "--roll": subject ? "16deg" : "0deg",
              "--zoom": subject ? 0.81 : 1,
              duration: end - begin,
            },
            begin,
          );
        }
        const journey = host.querySelector(".service")!;
        const words = journey.querySelectorAll(".line-copy span");
        const lines = journey.querySelectorAll(".route-row");
        const walk = gsap.timeline({
          scrollTrigger: {
            trigger: journey,
            start: "top 64%",
            end: "bottom 65%",
            scrub: true,
          },
        });
        walk.fromTo(
          words,
          { opacity: 0.57 },
          { opacity: 1, stagger: 0.25, duration: 0.36 },
          0,
        );
        lines.forEach((line, i) => {
          walk.to(
            line.querySelector(".line-no"),
            { backgroundColor: "#114d32", color: "#fff", duration: 0.12 },
            i * 0.25,
          );
        });
        walk.fromTo(
          ".traveller",
          { yPercent: -10, xPercent: -14, rotate: -25 },
          { yPercent: 47, xPercent: 14, rotate: 58, duration: 1.8 },
          0,
        );
        gsap
          .timeline({
            scrollTrigger: {
              trigger: ".hardware",
              start: "top 92%",
              end: "center 54%",
              scrub: true,
            },
          })
          .from(".hardware .reports", {
            yPercent: 88,
            rotationY: 73,
            rotate: -23,
            duration: 1,
          })
          .from(
            ".hardware .equipment",
            { yPercent: 80, xPercent: -40, rotationY: -50, duration: 0.94 },
            0.37,
          )
          .from(
            ".hardware .dashboard",
            { yPercent: 112, rotationX: 48, xPercent: 31, duration: 1 },
            0.72,
          );
        gsap.from(".finale .garnish", {
          scale: 0.3,
          rotate: 55,
          yPercent: 155,
          stagger: 0.1,
          scrollTrigger: {
            trigger: ".finale",
            start: "top bottom",
            end: "center 56%",
            scrub: true,
          },
        });
      }, host);
      const stopScrolling = cleanup;
      cleanup = () => {
        context.revert();
        stopScrolling();
      };
    }
    mount()
      .catch(() => {
        if (!cancelled) {
          cleanup();
          host.classList.add("cinema-error");
          seekFrame(stage, 1);
        }
      })
      .finally(() => {
        if (!cancelled) setReady(true);
      });
    return () => {
      cancelled = true;
      cleanup();
      intro.removeEventListener("pointermove", point);
      flip.removeEventListener("chapter", reveal);
    };
  }, [root, still]);
  return { step, ready };
}
