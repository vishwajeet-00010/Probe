"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import { clamp } from "./scenes";
// The target is a normalised local progress event emitted by the parent scene.
export function ScrollSequence({
  poster = 95,
  initial = 0,
  source = "/studio/open/",
  frames = 96,
}: {
  poster?: number;
  initial?: number;
  source?: string;
  frames?: number;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current!,
      ctx = el.getContext("2d");
    if (!ctx) return;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const lean = matchMedia("(max-width:760px)");
    const lite = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection?.saveData;
    const cache = new Map<number, HTMLImageElement>(),
      pending = new Set<number>(),
      bad = new Set<number>();
    let wanted: number[] = [];
    let active = false,
      dead = false,
      frame = initial,
      shown = -1,
      raf = 0;
    const last = frames - 1;
    function paint() {
      raf = 0;
      if (dead || !active || shown === frame) return;
      let chosen = -1;
      cache.forEach((_, i) => {
        if (chosen === -1 || Math.abs(i - frame) < Math.abs(chosen - frame))
          chosen = i;
      });
      if (chosen < 0 || chosen === shown) return;
      ctx!.clearRect(0, 0, el.width, el.height);
      ctx!.drawImage(cache.get(chosen)!, 0, 0, el.width, el.height);
      el.style.opacity = "1";
      el.dataset.frame = String(chosen);
      shown = chosen;
    }
    function load() {
      if (!active || dead) return;
      if (!raf) raf = requestAnimationFrame(paint);
      const simple = media.matches || lite || !!el.closest(".still-film");
      const stride = lean.matches ? 3 : 1;
      const order = [frame, 0, last, Math.round(last / 2)];
      if (!simple)
        for (let j = 1; j <= (lean.matches ? 6 : 12); j++)
          order.push(frame + j * stride, frame - j * stride);
      wanted = simple ? [frame] : order;
      for (const i of wanted) {
        if (pending.size >= 4) break;
        if (i < 0 || i > last || pending.has(i) || cache.has(i) || bad.has(i))
          continue;
        pending.add(i);
        const img = new window.Image();
        img.decoding = "async";
        img.onload = () => {
          pending.delete(i);
          if (dead || !active) return;
          cache.set(i, img);
          while (cache.size > (lean.matches ? 18 : 34)) {
            const remove = [...cache.keys()]
              .filter((k) => !wanted.includes(k) && k !== shown)
              .sort((a, b) => Math.abs(b - frame) - Math.abs(a - frame))[0];
            cache.delete(remove);
          }
          load();
        };
        img.onerror = () => {
          pending.delete(i);
          bad.add(i);
          load();
        };
        img.src = source + i + ".webp";
      }
    }
    function seek() {
      const raw = clamp(Number(el.dataset.progress ?? initial / last));
      frame =
        media.matches || lite || el.closest(".still-film")
          ? raw >= 0.5
            ? last
            : 0
          : lean.matches
            ? raw === 1
              ? last
              : Math.min(last, Math.round((raw * last) / 3) * 3)
            : Math.round(raw * last);
      load();
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        active = entry.isIntersecting;
        if (active) seek();
        else {
          cache.clear();
          shown = -1;
        }
      },
      { rootMargin: "160px" },
    );
    io.observe(el);
    el.addEventListener("seekframe", seek);
    media.addEventListener("change", seek);
    lean.addEventListener("change", seek);
    return () => {
      dead = true;
      io.disconnect();
      cancelAnimationFrame(raf);
      cache.clear();
      el.removeEventListener("seekframe", seek);
      media.removeEventListener("change", seek);
      lean.removeEventListener("change", seek);
    };
  }, [frames, source, initial]);
  return (
    <span className="sequence-view">
      <Image
        src={source + poster + ".webp"}
        width={660}
        height={660}
        alt="Probe container, seal, fruit and lid"
      />
      <canvas width={660} height={660} ref={canvas} aria-hidden="true" />
    </span>
  );
}
export function seekFrame(node: HTMLElement | null, progress: number) {
  const el = node?.querySelector("canvas");
  if (!el) return;
  const value = String(progress);
  if (el.dataset.progress === value) return;
  el.dataset.progress = value;
  el.dispatchEvent(new Event("seekframe"));
}
