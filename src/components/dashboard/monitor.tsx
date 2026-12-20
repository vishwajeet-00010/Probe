"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, PackageOpen } from "lucide-react";
import { History } from "./temperature";
import type { Entry, Equipment } from "@/types/domain";
import { Badge } from "../ui";
export function Monitor({
  entries,
  units,
  now,
}: {
  entries: Entry[];
  units: Equipment[];
  now: number;
}) {
  const [id, pick] = useState(""),
    [days, range] = useState(7);
  const available = units.filter((u) => !u.archived);
  const current = available.find((u) => u.id === id) ?? available[0];
  const readings = entries.filter(
    (e) =>
      e.equipmentId === current?.id &&
      e.type === "Temperature" &&
      e.numericValue !== null &&
      Date.parse(e.serverTimestamp) >= now - days * 86400000,
  );
  const deliveries = entries.filter((e) => e.type === "Delivery").slice(0, 3);
  return (
    <div className="dashboard-columns overview-grid">
      <section className="card card-pad" data-reveal>
        <div className="flex flex-wrap gap-3 items-center justify-between">
          <h2>Temperature history</h2>
          {current && (
            <div className="flex gap-2">
              <select
                aria-label="Equipment history"
                value={current.id}
                onChange={(e) => pick(e.target.value)}
              >
                {available.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
              <select
                aria-label="History period"
                value={days}
                onChange={(e) => range(+e.target.value)}
              >
                {[1, 7, 30].map((d) => (
                  <option key={d} value={d}>
                    {d === 1 ? "24 hours" : d + " days"}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
        {current ? (
          <>
            <History
              key={current.id + ":" + days + ":" + readings[0]?.id}
              min={current.min}
              max={current.max}
              points={readings
                .slice(0, 12)
                .reverse()
                .map((e) => ({
                  value: e.numericValue!,
                  label: e.serverTimestamp.slice(5, 16).replace("T", " "),
                  flagged: e.status === "Out of range",
                }))}
            />
            <small>
              Last 12 original readings in the loaded records · UTC. Shading
              shows current limits. Flags reflect limits at capture.
            </small>
          </>
        ) : (
          <div className="monitor-empty">
            <p>
              Connect a log to a fridge, freezer or display unit to see readings
              here.
            </p>
            <Link href="/app/equipment">
              Set up equipment <ArrowUpRight size={16} />
            </Link>
          </div>
        )}
      </section>
      <section className="card card-pad" data-reveal>
        <div className="flex justify-between items-center">
          <h2>Recent deliveries</h2>
          <PackageOpen size={19} />
        </div>
        {deliveries.length ? (
          deliveries.map((e) => (
            <div className="delivery" key={e.id}>
              <div>
                <b>{e.value}</b>
                <br />
                <small>{e.serverTimestamp.slice(0, 10)}</small>
              </div>
              <Badge status={e.status} />
            </div>
          ))
        ) : (
          <p className="muted my-5">
            No deliveries in this site’s recent records. Choose Delivery when
            adding a record.
          </p>
        )}
        <Link href="/app/suppliers">
          View suppliers <ArrowUpRight size={16} />
        </Link>
      </section>
    </div>
  );
}
