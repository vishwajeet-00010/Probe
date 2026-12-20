"use client";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Pause, Play, Plus, Combine } from "lucide-react";
import { fruits, cycle } from "./fruit-data";
import { clamp, useRotation, useFruitScene } from "./motion";

type Point = { x: number; y: number };
type Touch = Point & {
  id: number;
  mini: boolean;
  origin: Point;
  original: Mini | null;
  moved: boolean;
};
type Mini = Point & { kind: number };
const portrait = (kind: number) => ({
  backgroundImage: "url(/orchard/" + fruits[kind].name.toLowerCase() + ".webp)",
});

// Keep the interaction inside the banner so dragging a fruit never moves a record.
export function FruitStage({
  kind,
  change,
  lift,
}: {
  kind: number;
  change: (kind: number) => void;
  lift?: () => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const lead = useRef<HTMLButtonElement>(null);
  const drag = useRef<Touch | null>(null);
  const [mini, setMini] = useState<Mini | null>(null);
  const [pulse, bump] = useState(0);
  const [holding, hold] = useState(false);
  const [paused, pause] = useState(false);
  const [reduced, reduce] = useState(false);
  const [visible, show] = useState(false);
  const [joining, join] = useState(false);
  const still = paused || reduced;
  useEffect(() => {
    const pref = matchMedia("(prefers-reduced-motion: reduce)");
    function update() {
      reduce(pref.matches);
    }
    update();
    let initialized = false;
    const observer = new IntersectionObserver(([entry]) => {
      if (!initialized) {
        initialized = true;
        try {
          pause(localStorage.getItem("probe.pause-spin") === "true");
        } catch {}
      }
      show(entry.isIntersecting);
    });
    observer.observe(host.current!);
    pref.addEventListener("change", update);
    return () => {
      observer.disconnect();
      pref.removeEventListener("change", update);
    };
  }, []);
  useFruitScene(host, true);
  useRotation(kind, change, visible && !still && !holding && !joining, pulse);
  useEffect(() => {
    if (!joining) return;
    const id = window.setTimeout(
      () => {
        setMini(null);
        join(false);
        bump((v) => v + 1);
      },
      still ? 0 : 230,
    );
    return () => window.clearTimeout(id);
  }, [joining, still]);

  function merge() {
    join(true);
    lead.current?.focus({ preventScroll: true });
  }
  function down(e: PointerEvent<HTMLButtonElement>, small: boolean) {
    if (!e.isPrimary || e.button !== 0 || drag.current || joining) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {
      id: e.pointerId,
      mini: small,
      original: mini,
      x: e.clientX,
      y: e.clientY,
      origin: small && mini ? mini : { x: 0.5, y: 0.5 },
      moved: false,
    };
    hold(true);
  }
  function move(e: PointerEvent<HTMLButtonElement>) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x,
      dy = e.clientY - d.y,
      dist = Math.hypot(dx, dy);
    if (dist < 6 && !d.moved) return;
    d.moved = true;
    const { width: w, height: h } = host.current!.getBoundingClientRect();
    const size = lead.current!.offsetWidth;
    const split = dist > size * 0.3;
    const scale = d.mini || split ? 0 : 0.95;
    Object.assign(lead.current!.dataset, {
      px: String(dx * scale),
      py: String(-dy * scale),
      bend: String((-dx / size) * scale),
    });
    if (!d.mini && !split && !mini) return;
    const pad = Math.min(0.2 * size, 0.105 * w) + 3;
    setMini({
      kind: mini?.kind ?? kind,
      x: clamp(d.origin.x + dx / w, pad / w, 1 - pad / w),
      y: clamp(d.origin.y + dy / h, pad / h, 1 - pad / h),
    });
  }
  function release(e: PointerEvent<HTMLButtonElement>) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    hold(false);
    const el = lead.current!;
    Object.assign(el.dataset, { px: "0", py: "0", bend: "0" });
    if (!d.moved) return;
    bump((v) => v + 1);
    const { width: w, height: h } = host.current!.getBoundingClientRect();
    const x = (d.origin.x - 0.5) * w + e.clientX - d.x,
      y = (d.origin.y - 0.5) * h + e.clientY - d.y;
    if (e.type === "pointercancel") {
      setMini(d.original);
      return;
    }
    if ((d.mini || mini) && Math.hypot(x, y) < el.offsetWidth * 0.52) {
      if (d.mini || Math.hypot(x, y) < el.offsetWidth * 0.28) merge();
      else
        setMini({ kind: mini?.kind ?? kind, x: x > 0 ? 0.86 : 0.14, y: 0.42 });
    }
  }
  const gesture = {
    onPointerMove: move,
    onPointerUp: release,
    onPointerCancel: release,
    onLostPointerCapture: release,
  };
  const moved = useRef(false);
  function tap(small: boolean) {
    if (small && mini) setMini({ ...mini, kind: cycle(mini.kind + 1) });
    else change(cycle(kind + 1));
    bump((v) => v + 1);
  }

  return (
    <div className="orch-sample">
      <div
        className="orch-bounds"
        ref={host}
        data-still={still || undefined}
        data-direction="forward"
        data-holding={holding || undefined}
        onPointerDownCapture={() => {
          moved.current = false;
        }}
        onPointerUpCapture={() => {
          moved.current = !!drag.current?.moved;
        }}
      >
        <span
          className="orch-script"
          key={kind}
          aria-hidden
          style={{ fontSize: fruits[kind].word + "cqw" }}
        >
          {fruits[kind].name}
        </span>
        <canvas aria-hidden />
        <button
          ref={lead}
          type="button"
          data-lead=""
          data-kind={kind}
          data-pulse={pulse}
          data-flavour={fruits[kind].name.toLowerCase()}
          aria-label="Change jelly fruit"
          title="Tap to change fruit. Drag or press S to split."
          onPointerDown={(event) => down(event, false)}
          {...gesture}
          onClick={(e) => {
            if (!e.detail || !moved.current) tap(false);
          }}
          onKeyDown={(e) => {
            if (
              e.key.toLowerCase() === "s" &&
              !e.ctrlKey &&
              !e.metaKey &&
              !e.altKey
            ) {
              e.preventDefault();
              setMini({ x: 0.86, y: 0.4, kind });
            }
          }}
          style={portrait(kind)}
        />
        {mini && (
          <button
            type="button"
            data-kind={mini.kind}
            data-joining={joining || undefined}
            aria-label="Change mini fruit"
            title="Tap to swap. Drag to the big fruit to merge."
            onPointerDown={(event) => down(event, true)}
            {...gesture}
            onClick={(e) => {
              if (!e.detail || !moved.current) tap(true);
            }}
            style={{
              ...portrait(mini.kind),
              left: (joining ? 50 : mini.x * 100) + "%",
              top: (joining ? 50 : mini.y * 100) + "%",
            }}
          />
        )}
      </div>
      <div className="studio-tools">
        {mini ? (
          <button type="button" onClick={merge}>
            <Combine size={14} />
            Merge
          </button>
        ) : (
          lift && (
            <button type="button" onClick={lift}>
              <Plus size={14} />
              Lift lid
            </button>
          )
        )}
        {!reduced && (
          <button
            type="button"
            aria-label={
              paused ? "Play fruit animation" : "Pause fruit animation"
            }
            onClick={() => {
              pause(!paused);
              try {
                localStorage.setItem("probe.pause-spin", String(!paused));
              } catch {}
            }}
          >
            {paused ? <Play size={14} /> : <Pause size={14} />}
          </button>
        )}
      </div>
    </div>
  );
}
