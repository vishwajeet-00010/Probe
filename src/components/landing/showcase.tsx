"use client";
import { JellyType } from "@/components/jelly";
import { useState } from "react";
import Link from "next/link";
import {
  MonitorSmartphone,
  ArrowUpRight,
  Coffee,
  CookingPot,
  Croissant,
  MapPin,
  Store,
  Truck,
  Utensils,
} from "lucide-react";
import { motion, MotionConfig } from "motion/react";
import { Device } from "./art";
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
            <JellyType>Built for your kitchen.</JellyType>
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
      <section className="devices" id="showcase">
        <div className="section-tag">
          <MonitorSmartphone /> The web app · Sample records
        </div>
        <h2>
          <JellyType>Your kitchen, connected.</JellyType>
        </h2>
        <div className="hardware">
          <Device screen="reports" />
          <Device screen="equipment" />
          <Device screen="dashboard" />
        </div>
        <div className="device-links">
          {["Reports", "Equipment", "Dashboard"].map((label) => (
            <Link
              key={label}
              prefetch={false}
              href={"/app/" + label.toLowerCase()}
            >
              {label} <ArrowUpRight size={17} />
            </Link>
          ))}
        </div>
        <p>
          Real Probe web screens at three sizes. Sign in to explore your
          workspace.
        </p>
      </section>
    </MotionConfig>
  );
}
