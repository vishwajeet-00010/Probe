"use client";

import { useMemo, useState } from "react";
import type { Entry } from "@/types/domain";

const dayMs = 86400000;
function dateLabel(time: number, options: Intl.DateTimeFormatOptions) {
  return new Date(time).toLocaleDateString("en-GB", {
    timeZone: "UTC",
    ...options,
  });
}

function intervals(entries: Entry[], now: number, period: number) {
  const start = now - (period - 1) * dayMs;
  return Array.from({ length: 7 }, (_, index) => {
    const from = start + Math.floor((index * period) / 7) * dayMs;
    const to = start + (Math.floor(((index + 1) * period) / 7) - 1) * dayMs;
    const first = new Date(from).toISOString().slice(0, 10);
    const last = new Date(to).toISOString().slice(0, 10);
    const records = entries.filter((entry) => {
      const date = entry.serverTimestamp.slice(0, 10);
      return date >= first && date <= last;
    });
    const count = records.length;
    const done = records.filter((entry) => entry.status === "Done").length;
    const percent = count ? Math.round((done / count) * 100) : 0;
    const format = { day: "numeric", month: "short" } as const;
    return {
      percent,
      value: count ? `${percent}%` : "–",
      label: dateLabel(
        to,
        period === 7
          ? { weekday: "short" }
          : { day: "numeric", month: "numeric" },
      ),
      range:
        from === to
          ? dateLabel(to, format)
          : `${dateLabel(from, format)} – ${dateLabel(to, format)}`,
      summary: count ? `${done} of ${count} successful` : "No records",
    };
  });
}

export function Outcomes({ entries, now }: { entries: Entry[]; now: number }) {
  const [period, setPeriod] = useState(7);
  const [selected, setSelected] = useState(6);
  const [preview, setPreview] = useState<number | null>(null);
  const bars = useMemo(
    () => intervals(entries, now, period),
    [entries, now, period],
  );
  const active = preview ?? selected;
  return (
    <section className="card card-pad" data-reveal>
      <div className="row between">
        <h2>Record outcomes</h2>
        <select
          className="dashboard-period"
          aria-label="Chart period"
          value={period}
          onChange={(event) => {
            setSelected(6);
            setPreview(null);
            setPeriod(Number(event.target.value));
          }}
        >
          {[7, 14, 30].map((days) => (
            <option key={days} value={days}>
              Last {days} days
            </option>
          ))}
        </select>
      </div>
      <p className="muted" style={{ fontSize: 11, marginTop: 5 }}>
        Successful records as a share of recorded checks
      </p>
      <div className="chart-grid">
        <div
          className="chart"
          role="group"
          aria-label={`Successful-record percentages for the last ${period} days`}
          onPointerLeave={() => setPreview(null)}
        >
          {bars.map((bar, index) => (
            <button
              type="button"
              className="bar-column"
              key={index}
              aria-label={`${bar.range}, ${bar.summary}, ${bar.value}`}
              aria-pressed={selected === index}
              data-active={active === index}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") setPreview(index);
              }}
              onFocus={() => {
                setPreview(null);
                setSelected(index);
              }}
              onClick={() => setSelected(index)}
            >
              <span>{bar.value}</span>
              <span className="bar" style={{ height: `${bar.percent}px` }} />
              <span>{bar.label}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="outcome-detail">
        <strong>{bars[active].range}</strong>
        <span>{bars[active].summary}</span>
      </div>
    </section>
  );
}
