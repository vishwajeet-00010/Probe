"use client";
import { JellyType } from "@/components/jelly";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState, useCallback } from "react";
import { ArrowLeft, ArrowRight, Pause, Play, Rotate3D } from "lucide-react";
import { Art } from "./art";
import { GraphicsBoundary } from "./stage";
const Inspect = dynamic(() => import("../three/inspect"), { ssr: false });
const items = [
  [
    "open/0",
    "Produce box",
    "Check the lid and seal. Add a note to the storage record if either needs attention.",
  ],
  [
    "probe",
    "Digital probe",
    "Enter the reading against a named unit. A result outside its limits creates an issue.",
  ],
  [
    "berry",
    "Fresh delivery",
    "Record the supplier and delivery result, then check the label for storage instructions.",
  ],
  [
    "wash",
    "Cleaning station",
    "Build a checklist for the prep area and log the result of a cleaning round.",
  ],
  [
    "ice",
    "Cold storage",
    "Compare the latest readings across shifts in your equipment history.",
  ],
];
export function SpatialCarousel({ still }: { still: boolean }) {
  const [index, set] = useState(0),
    [angle, turn] = useState(0),
    [open, lift] = useState(false),
    [paused, pause] = useState(false);
  const node = useRef<HTMLDivElement>(null),
    drag = useRef<number | null>(null);
  const [supported, enable] = useState(false),
    [active, show] = useState(false),
    [live, showModel] = useState(false);
  const ready = useCallback(() => showModel(true), []);
  const failed = useRef(false);
  const lost = useCallback(() => {
    failed.current = true;
    enable(false);
    showModel(false);
  }, []);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => show(entry.isIntersecting),
      { threshold: 0.08 },
    );
    observer.observe(node.current!);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!active || supported || failed.current) return;
    const gl = document.createElement("canvas").getContext("webgl2");
    const ok =
      gl &&
      !(navigator as Navigator & { connection?: { saveData: boolean } })
        .connection?.saveData;
    const timer = setTimeout(() => enable(!!ok), 0);
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return () => {
      clearTimeout(timer);
    };
  }, [active, supported]);

  const next = (n: number) => {
    set((index + n + items.length) % items.length);
    pause(true);
    lift(false);
  };
  const idle = active && !paused && !still;
  useEffect(() => {
    if (!idle) return;
    const timer = setInterval(() => set((i) => (i + 1) % items.length), 9000);
    return () => clearInterval(timer);
  }, [idle]);
  const art = items[index];
  return (
    <section
      className="collection"
      id="collection"
      ref={node}
      aria-label="Interactive object collection"
    >
      <div className="section-tag">
        <Rotate3D /> Interactive collection
      </div>
      <h2>
        <JellyType>Take a closer look.</JellyType>
      </h2>
      <div
        className="orbit-stage"
        onPointerDown={(e) => {
          drag.current = e.clientX;
          pause(true);
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (drag.current === null) return;
          const dx = e.clientX - drag.current;
          if (!index && supported) {
            turn((a) => a + dx * 0.015);
            drag.current = e.clientX;
          } else if (Math.abs(dx) > 52) {
            next(dx > 0 ? -1 : 1);
            drag.current = null;
          }
        }}
        onLostPointerCapture={() => (drag.current = null)}
      >
        {items.map(([name, label], i) => {
          const theta = ((i - index) * 2 * Math.PI) / items.length;
          const depth = (Math.cos(theta) + 1) * 0.5;
          const x = Math.sin(theta) * 40;
          return (
            <div
              data-current={i === index}
              className="orbit-item"
              key={name}
              style={{
                left: 50 + x + "%",
                top: 29 + 22 * depth + "%",
                transform:
                  "translate(-50%,-50%) scale(" +
                  (0.23 + depth ** 2 * 0.77) +
                  ") rotate(" +
                  -x * 0.5 +
                  "deg)",
                zIndex: Math.round(10 * depth),
              }}
            >
              {i === 0 ? (
                <div className={"model " + (live ? "ready" : "")}>
                  <Art name={open ? "open/95" : "open/0"} alt="Produce box" />
                  {supported && (
                    <GraphicsBoundary lost={lost}>
                      <Inspect
                        angle={angle}
                        opened={open}
                        idle={idle && index === 0}
                        visible={active && index === 0}
                        still={still}
                        ready={ready}
                        lost={lost}
                      />
                    </GraphicsBoundary>
                  )}
                </div>
              ) : (
                <Art name={name} alt={label} />
              )}
              {i !== index ? (
                <button
                  aria-label={"Select " + label}
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => next(i - index)}
                />
              ) : null}
            </div>
          );
        })}
      </div>
      <div className="orbit-controls">
        <button aria-label="Previous object" onClick={() => next(-1)}>
          <ArrowLeft />
        </button>
        <span>0{index + 1} / 05</span>
        <button aria-label="Next object" onClick={() => next(1)}>
          <ArrowRight />
        </button>
        {!still && (
          <button
            aria-label={paused ? "Play rotation" : "Pause rotation"}
            onClick={() => pause(!paused)}
          >
            {paused ? <Play size={18} /> : <Pause size={18} />}
          </button>
        )}
      </div>
      <h3>{art[1]}</h3>
      <p>{art[2]}</p>
      <div className="orbit-options">
        {items.map(([, label], i) => (
          <button
            key={label}
            aria-pressed={i === index}
            onClick={() => next(i - index)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="model-controls">
        {!index && (
          <>
            {live && (
              <label>
                Drag or rotate{" "}
                <input
                  type="range"
                  aria-label="Rotate produce box"
                  min="-180"
                  max="180"
                  value={Math.round(
                    (Math.atan2(Math.sin(angle), Math.cos(angle)) * 180) /
                      Math.PI,
                  )}
                  onChange={(e) => {
                    pause(true);
                    turn((Number(e.target.value) * Math.PI) / 180);
                  }}
                />
              </label>
            )}
            <button
              className="ink-button"
              aria-pressed={open}
              onClick={() => {
                pause(true);
                lift(!open);
              }}
            >
              {open ? "Close the lid" : "Lift the lid"}
            </button>
          </>
        )}
      </div>
    </section>
  );
}
