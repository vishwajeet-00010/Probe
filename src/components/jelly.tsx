"use client";
import { useEffect } from "react";

/** Preserve word breaks and a single spoken label while giving each glyph its own spring. */
export function JellyType({ children: text }: { children: string }) {
  return (
    <span className="j-type">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(/(\s+)/).map((part, i) =>
          /\s/.test(part) ? (
            part
          ) : (
            <span className="j-word" key={i}>
              {Array.from(part).map((c, k) => (
                <span className="j-letter" key={k}>
                  {c}
                </span>
              ))}
            </span>
          ),
        )}
      </span>
    </span>
  );
}

// Event delegation keeps the same touch, keyboard and mouse response on new
// routes, menus and dialogs. Individual transform properties preserve GSAP poses.
export function JellyFeedback() {
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const active = new Map<Element, Animation>();
    const interactive =
      "button:not(:disabled), a[href], .shell .metric, .equipment-grid > .card, .studio-guide section, .feature-grid .card, .tile, .studio-subject, .plane img, .orbit-item img, .j-letter, .shell h2, .auth-aside h2, .probe-home h2, .probe-home h3";
    function spring(node: Element, press: boolean, delay = 0) {
      if (typeof node.animate !== "function") return;
      const glyph = node.matches(".j-letter");
      const panel = node.matches(".card,section,.tile,h2,h3");
      const amount = panel ? 0.025 : glyph ? 0.22 : press ? 0.115 : 0.07;
      active.get(node)?.cancel();
      const frames = [0, 1, -0.72, 0.38, -0.17, 0.06, 0].map((v, i) => ({
        offset: [0, 0.13, 0.34, 0.52, 0.69, 0.85, 1][i],
        scale: 1 + amount * v * 0.72 + " " + (1 - amount * v),
        rotate: v * (glyph ? 8 : panel ? 0.5 : 2.5) + "deg",
        translate: "0 " + (glyph ? v * 0.16 : v * 0.05) + "em",
        easing: "ease-in-out",
      }));
      const animation = node.animate(frames, {
        duration: glyph ? 570 : 460,
        delay,
      });
      active.set(node, animation);
      animation.onfinish = () => {
        if (active.get(node) === animation) active.delete(node);
      };
    }
    function react(e: PointerEvent | KeyboardEvent) {
      if (
        reduced.matches ||
        !(e.target instanceof Element) ||
        e.target.closest(".still-film")
      )
        return;
      if (
        e instanceof KeyboardEvent &&
        (e.repeat || !["Enter", " "].includes(e.key))
      )
        return;
      if (
        e instanceof PointerEvent &&
        e.type === "pointerover" &&
        e.pointerType !== "mouse"
      )
        return;
      const node = e.target.closest(interactive);
      if (
        !node ||
        node.closest(
          ".orch-bounds, .fruit-toy, .freshness button, .fridge-demo",
        ) ||
        node.matches(".tile.freshness,.tile.temperature") ||
        node.matches(".marker,.plot button,.skip-link")
      )
        return;
      if (
        e instanceof PointerEvent &&
        e.type === "pointerover" &&
        e.relatedTarget instanceof Node &&
        node.contains(e.relatedTarget)
      )
        return;
      spring(node, e.type !== "pointerover");
      if (node.matches(".j-letter")) {
        for (const sibling of [
          node.nextElementSibling,
          node.previousElementSibling,
        ])
          if (sibling) spring(sibling, false, 62);
      } else {
        const icon = node.querySelector("svg.lucide, .brand svg");
        if (icon) spring(icon, true, 42);
      }
    }
    function stop() {
      for (const a of active.values()) a.cancel();
      active.clear();
    }
    reduced.addEventListener("change", stop);
    document.addEventListener("pointerover", react);
    document.addEventListener("pointerdown", react);
    document.addEventListener("keydown", react);
    return () => {
      stop();
      reduced.removeEventListener("change", stop);
      document.removeEventListener("pointerover", react);
      document.removeEventListener("pointerdown", react);
      document.removeEventListener("keydown", react);
    };
  }, []);
  return null;
}
