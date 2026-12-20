"use client";
import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ArrowUpRight } from "lucide-react";
import type { DueItem } from "@/types/domain";

const dayMs = 86400000;
function format(date: number, options: Intl.DateTimeFormatOptions) {
  return new Date(date).toLocaleDateString("en-GB", {
    timeZone: "UTC",
    ...options,
  });
}

export function Schedule({
  now,
  items,
  capture,
}: {
  now: number;
  items: DueItem[];
  capture: (id: string) => void;
}) {
  const [offset, setOffset] = useState(0);
  const selected = now + offset * dayMs;
  const weekday = (new Date(selected).getUTCDay() + 6) % 7;
  const start = selected - weekday * dayMs;
  const due = items
    .filter((item) => item.status === "Due")
    .sort((a, b) => a.dueAt.localeCompare(b.dueAt));
  const forDay = (date: number) =>
    due.filter((item) =>
      item.dueAt.startsWith(new Date(date).toISOString().slice(0, 10)),
    );
  const upcoming = offset === 0 ? due.slice(0, 3) : forDay(selected);
  return (
    <section className="schedule" data-reveal>
      <div className="row between">
        <h2 aria-live="polite">
          {format(selected, { month: "long", year: "numeric" })}
        </h2>
        <div className="row">
          {offset !== 0 && (
            <button className="today-link" onClick={() => setOffset(0)}>
              Today
            </button>
          )}
          <button
            className="icon-btn"
            aria-label="Previous week"
            onClick={() => setOffset(offset - 7)}
          >
            <ChevronLeft size={16} />
          </button>
          <button
            className="icon-btn"
            aria-label="Next week"
            onClick={() => setOffset(offset + 7)}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
      <div className="week-days">
        <span
          aria-hidden="true"
          className="selected-day"
          style={{
            transform: `translateX(calc(${weekday * 100}% + ${weekday * 4}px))`,
          }}
        />
        {Array.from({ length: 7 }, (_, i) => {
          const date = start + i * dayMs;
          const day = new Date(date).toISOString().slice(0, 10);
          const count = forDay(date).length;
          return (
            <button
              key={day}
              aria-pressed={date === selected}
              aria-current={date === now ? "date" : undefined}
              aria-label={
                format(date, { dateStyle: "full" }) +
                ", " +
                count +
                " checks due"
              }
              onClick={() => setOffset(offset + i - weekday)}
            >
              <small>{format(date, { weekday: "short" })}</small>
              {format(date, { day: "numeric" })}
              {count > 0 && <i />}
            </button>
          );
        })}
      </div>
      <div className="card">
        <div className="card-head">
          <h2>
            {offset === 0
              ? "Upcoming checks"
              : format(selected, {
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                })}
          </h2>
          <Link href="/app/checklists" aria-label="Explore checklists">
            <ArrowUpRight size={18} />
          </Link>
        </div>
        <div aria-live="polite" aria-atomic="true">
          <div key={offset} className="schedule-results">
            {upcoming.map((item) => (
              <button
                key={item.id}
                className="schedule-entry"
                onClick={() => capture(item.id)}
              >
                <span>
                  {format(Date.parse(item.dueAt), {
                    day: "numeric",
                    month: "short",
                  })}
                </span>
                <strong>
                  {item.title}
                  <small>
                    {item.assignedTo} · {item.dueAt.slice(11, 16)} UTC
                  </small>
                </strong>
                <ChevronRight size={16} />
              </button>
            ))}
            {!upcoming.length && (
              <p className="muted">
                {offset === 0
                  ? "No upcoming checks."
                  : "No checks due on this date."}{" "}
                <Link href="/app/checklists">View checklists</Link>
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
