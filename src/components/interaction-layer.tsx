"use client";

import { useEffect } from "react";

// Only the hovered surface owns coordinates. No custom cursor, canvas, or idle loop.
function trackPointer() {
  let active: HTMLElement | null = null;
  let frame = 0;
  let x = 0;
  let y = 0;

  function clear() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    if (!active) return;
    active.removeAttribute("data-tracking");
    active.style.removeProperty("--probe-x");
    active.style.removeProperty("--probe-y");
    active = null;
  }

  function paint() {
    frame = 0;
    if (!active?.isConnected) return clear();
    const rect = active.getBoundingClientRect();
    if (!rect.width || !rect.height) return clear();
    const unit = (value: number) => Math.min(1, Math.max(0, value)).toFixed(4);
    active.style.setProperty("--probe-x", unit((x - rect.left) / rect.width));
    active.style.setProperty("--probe-y", unit((y - rect.top) / rect.height));
    if (!active.hasAttribute("data-tracking"))
      active.setAttribute("data-tracking", "");
  }

  function move(event: PointerEvent) {
    const next =
      event.pointerType === "mouse" && event.target instanceof Element
        ? event.target.closest<HTMLElement>("[data-spotlight]")
        : null;
    if (next !== active) clear();
    if (!next) return;
    active = next;
    x = event.clientX;
    y = event.clientY;
    if (!frame) frame = requestAnimationFrame(paint);
  }

  const controller = new AbortController();
  const options = { passive: true, signal: controller.signal };
  document.addEventListener("pointermove", move, options);
  document.addEventListener("pointerover", move, options);
  document.addEventListener("pointerleave", clear, options);
  document.addEventListener("pointercancel", clear, options);
  window.addEventListener("blur", clear, options);
  window.addEventListener("scroll", clear, { ...options, capture: true });
  return () => {
    controller.abort();
    clear();
  };
}

// Animate on entry only. Never hide content while waiting for JS or an observer.
function revealSections() {
  if (!("IntersectionObserver" in window)) return;
  const seen = new WeakSet<Element>();
  const running = new Set<Animation>();
  const observer = new IntersectionObserver((entries) => {
    let order = 0;
    for (const { target, isIntersecting, boundingClientRect } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      seen.add(target);
      if (
        boundingClientRect.top < 0 ||
        target.matches(":focus-within") ||
        target.getAnimations().some((a) => a instanceof CSSAnimation)
      )
        continue;
      const animation = target.animate(
        [
          { opacity: 0.6, translate: "0 12px" },
          { opacity: 1, translate: "0 0" },
        ],
        {
          duration: 410,
          delay: Math.min(order++, 3) * 45,
          easing: "cubic-bezier(.2,.75,.2,1)",
          fill: "backwards",
        },
      );
      running.add(animation);
      animation.onfinish = animation.oncancel = () => running.delete(animation);
    }
  });
  function visit(node: Node, added: boolean) {
    if (!(node instanceof Element)) return;
    function register(item: Element) {
      if (!added) observer.unobserve(item);
      else if (!seen.has(item)) observer.observe(item);
    }
    if (node.matches("[data-reveal]")) register(node);
    node.querySelectorAll("[data-reveal]").forEach(register);
  }
  visit(document.body, true);
  // Route changes, async report results and authenticated views mount after hydration.
  const changes = new MutationObserver((records) => {
    for (const record of records) {
      record.removedNodes.forEach((node) => visit(node, false));
      record.addedNodes.forEach((node) => visit(node, true));
    }
  });
  changes.observe(document.body, { childList: true, subtree: true });
  return () => {
    changes.disconnect();
    observer.disconnect();
    running.forEach((animation) => animation.cancel());
  };
}

export function InteractionLayer() {
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    const pointer = matchMedia(
      "(hover: hover) and (pointer: fine) and (forced-colors: none)",
    );
    let stopPointer: (() => void) | undefined;
    let stopReveals: (() => void) | undefined;
    function sync() {
      stopPointer?.();
      stopPointer =
        motion.matches && pointer.matches ? trackPointer() : undefined;
      if (!motion.matches) {
        stopReveals?.();
        stopReveals = undefined;
      } else {
        stopReveals ??= revealSections();
      }
    }
    sync();
    motion.addEventListener("change", sync);
    pointer.addEventListener("change", sync);
    return () => {
      motion.removeEventListener("change", sync);
      pointer.removeEventListener("change", sync);
      stopPointer?.();
      stopReveals?.();
    };
  }, []);
  return null;
}
