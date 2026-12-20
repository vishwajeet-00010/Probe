"use client";
import { useState, useEffect, useRef } from "react";
import { animate, useReducedMotion, useInView } from "motion/react";
import { outOfRange } from "@/lib/domain";
// Magic UI Number Ticker adaptation. Keep SSR values and avoid overshoot in measured data.
export function Counter({
  value,
  digits = 0,
}: {
  value: number;
  digits?: number;
}) {
  const el = useRef<HTMLSpanElement>(null),
    last = useRef(value);
  const reduced = useReducedMotion();
  const visible = useInView(el, { once: true });
  useEffect(() => {
    const start = last.current;
    last.current = value;
    if (!el.current) return;
    if (!visible || reduced || start === value) {
      el.current.textContent = value.toFixed(digits);
      return;
    }
    const animation = animate(start, value, {
      duration: 0.24,
      onUpdate: (n) => {
        if (el.current) el.current.textContent = n.toFixed(digits);
      },
    });
    return () => animation.stop();
  }, [value, digits, reduced, visible]);
  return (
    <span
      ref={el}
      className="tabular-nums"
      role="img"
      aria-label={value.toFixed(digits)}
    >
      {value.toFixed(digits)}
    </span>
  );
}
export type Point = { label: string; value: number; flagged?: boolean };
export function History({
  points,
  min,
  max,
}: {
  points: Point[];
  min: number;
  max: number;
}) {
  const [picked, select] = useState<number | null>(null);
  const [preview, setPreview] = useState<number | null>(null);
  const selected =
    picked !== null && points[picked] ? picked : points.length - 1;
  const index = preview !== null && points[preview] ? preview : selected;
  const reading = points[index];
  if (!reading)
    return <p className="muted">No readings recorded in this period.</p>;
  const low = Math.min(min, ...points.map((p) => p.value)) - 1,
    high = Math.max(max, ...points.map((p) => p.value)) + 1;
  const y = (v: number) => 88 - (74 * (v - low)) / (high - low),
    x = (i: number) => (380 * (i + 0.5)) / points.length;
  const outside = reading.flagged ?? outOfRange(reading.value, min, max);
  return (
    <div className="readings">
      <div className="flex justify-between items-center gap-3">
        <b className={outside ? "text-amber-800" : ""}>
          {reading.flagged === undefined ? (
            <Counter value={reading.value} digits={1} />
          ) : (
            reading.value
          )}{" "}
          °C · {outside ? "Out of range" : "In range"}
        </b>
        <span>{reading.label}</span>
      </div>
      <div className="plot" onPointerLeave={() => setPreview(null)}>
        <svg
          viewBox="0 0 380 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <rect
            x="0"
            y={y(max)}
            width="380"
            height={y(min) - y(max)}
            fill="var(--green)"
            opacity=".09"
          />
          {[min, max].map((v) => (
            <path
              key={v}
              d={"M0 " + y(v) + "h380"}
              stroke="var(--green)"
              strokeDasharray="3 4"
              opacity=".55"
            />
          ))}
          <polyline
            points={points.map((p, i) => x(i) + "," + y(p.value)).join(" ")}
            fill="none"
            stroke="var(--green)"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
          <g
            className="reading-guide"
            style={{ transform: `translateX(${x(index)}px)` }}
            stroke={
              outside ? "var(--reading-warning, #c45511)" : "var(--green)"
            }
            fill="none"
          >
            <path d="M0 3V97" strokeDasharray="2 3" opacity=".58" />
            <circle cy={y(reading.value)} r="8" opacity=".48" />
          </g>
          {points.map((p, i) => (
            <circle
              key={i}
              cx={x(i)}
              cy={y(p.value)}
              r={i === index ? 4.8 : 3}
              fill={
                (p.flagged ?? outOfRange(p.value, min, max))
                  ? "var(--reading-warning, #c45511)"
                  : "var(--green)"
              }
              stroke="var(--surface)"
              strokeWidth="1.1"
            />
          ))}
        </svg>
        {points.map((p, i) => (
          <button
            key={i}
            style={{
              left: ((i + 0.5) * 100) / points.length + "%",
              width: 100 / points.length + "%",
            }}
            aria-pressed={i === selected}
            aria-label={p.label + ", " + p.value + " °C"}
            onFocus={() => {
              setPreview(null);
              select(i);
            }}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") setPreview(i);
            }}
            onClick={() => select(i)}
          />
        ))}
      </div>
      <div className="flex justify-between">
        <span>{points[0].label}</span>
        <span>
          Band {min} to {max} °C
        </span>
        <span>{points.at(-1)?.label}</span>
      </div>
    </div>
  );
}
