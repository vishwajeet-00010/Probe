"use client";
import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Coffee,
  CookingPot,
  Croissant,
  MapPin,
  Store,
  Truck,
  Utensils,
} from "lucide-react";
import { motion, MotionConfig } from "motion/react";
import { Badge, Brand } from "../ui";
import { History } from "../dashboard/temperature";
const teams = [
  [
    Utensils,
    "Restaurants",
    "Follow a shift handover",
    "Review the walk-in fridge log and leave corrective notes for the next manager.",
    "/features",
  ],
  [
    Coffee,
    "Cafés",
    "Start the morning round",
    "Record the milk fridge temperature alongside the opening clean.",
    "/templates/fridge-temperature-log",
  ],
  [
    Truck,
    "Food trucks",
    "Keep records on the move",
    "Print a log before service and keep a paper copy for stops without connectivity.",
    "/generator",
  ],
  [
    Croissant,
    "Bakeries",
    "Document the final clean",
    "Give closing staff a repeatable cleaning checklist for the prep area.",
    "/templates/cleaning-checklist",
  ],
  [
    CookingPot,
    "Commercial kitchens",
    "Bring evidence together",
    "Collect equipment checks and issue history for your next inspection.",
    "/features",
  ],
  [
    Store,
    "Small businesses",
    "Build a first routine",
    "Start with a single unit and agree who records each check.",
    "/guides",
  ],
  [
    MapPin,
    "Multiple locations",
    "Review each site",
    "Switch between locations to see the relevant issues, logs and equipment.",
    "/pricing",
  ],
] as const;
// Product-specific reductions of Spotlight Card and 3D Card. See ASSET_LICENSES.md.
export function Showcase() {
  const [index, set] = useState(0);
  const [Glyph, , title, body, url] = teams[index];
  return (
    <MotionConfig reducedMotion="user">
      <section className="teams">
        <div className="probe-width">
          <div className="kicker">For food businesses</div>
          <h2>
            Built for your <em>kitchen.</em>
          </h2>
          <div className="business-grid">
            <div className="team-list">
              {teams.map(([Icon, label], i) => (
                <button
                  key={label}
                  aria-pressed={index === i}
                  onClick={() => set(i)}
                >
                  <Icon size={20} />
                  {label}
                </button>
              ))}
            </div>
            <div
              className="spot"
              onPointerMove={(e) => {
                if (e.pointerType !== "mouse") return;
                const b = e.currentTarget.getBoundingClientRect();
                e.currentTarget.style.setProperty(
                  "--light",
                  e.clientX - b.left + "px " + (e.clientY - b.top) + "px",
                );
              }}
            >
              <motion.div
                key={index}
                initial={{ opacity: 0.45, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Glyph size={42} strokeWidth={1.4} />
                <h3>{title}</h3>
                <p>{body}</p>
                <Link prefetch={false} href={url}>
                  Explore {teams[index][1].toLowerCase()}{" "}
                  <ArrowUpRight size={18} />
                </Link>
              </motion.div>
            </div>
          </div>
        </div>
      </section>
      <section className="devices probe-width" id="showcase">
        <div>
          <div className="kicker">Web &amp; mobile</div>
          <h2>
            One record.
            <br />
            <em>Two views.</em>
          </h2>
          <p>
            Record a temperature and review its history in the web dashboard.
            The phone illustrates a proposed capture flow for the separate
            mobile app.
          </p>
          <Link prefetch={false} className="probe-action" href="/signup">
            Get started <ArrowRight size={18} />
          </Link>
        </div>
        <div
          className="pair"
          onPointerMove={(e) => {
            if (e.pointerType !== "mouse") return;
            const el = e.currentTarget;
            const { top, left, width, height } = el.getBoundingClientRect();
            el.style.setProperty(
              "--tilt",
              ((e.clientX - left - width / 2) / width) * 9 + "deg",
            );
            el.style.setProperty(
              "--pitch",
              ((top + height / 2 - e.clientY) / height) * 6 + "deg",
            );
          }}
          onPointerLeave={(e) => {
            e.currentTarget.style.removeProperty("--tilt");
            e.currentTarget.style.removeProperty("--pitch");
          }}
        >
          <div className="laptop">
            <div className="flex items-center justify-between gap-4">
              <Brand />
              <small>Web preview</small>
            </div>
            <h3>Kitchen fridge</h3>
            <History
              points={[2, 3, 2.5, 4, 3.1, 3.2].map((value, i) => ({
                value,
                label: i + 8 + ":00",
              }))}
              min={0}
              max={5}
            />
          </div>
          <div className="phone">
            <small>Mobile concept</small>
            <h3>Kitchen fridge</h3>
            <strong>3.2°C</strong>
            <Badge status="Done" />
            <div>
              <Check size={15} /> Recorded
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
