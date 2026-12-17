"use client";
import { useState, useRef, useEffect } from "react";
import { JellyType } from "@/components/jelly";
import { Bell, Check, ArrowUpRight, FileText, RotateCw } from "lucide-react";
import { motion } from "motion/react";
import { Simulator } from "./simulator";
import { Stage } from "./stage";
import { Art } from "./art";
import { ScrollSequence, seekFrame } from "./scroll-sequence";
import { outOfRange } from "@/lib/domain";
import type { Rig } from "./sequence";
export function InteractiveBento({ still }: { still: boolean }) {
  const [temp, setTemp] = useState(3.2),
    [limit, setLimit] = useState(5),
    [days, setDays] = useState(1),
    [food, setFood] = useState(0);
  const [rotation, setRotation] = useState(0),
    [open, lift] = useState(false),
    [cut, slice] = useState(false),
    [checks, mark] = useState<boolean[]>([false, false, false]),
    [report, build] = useState<{
      reading: number;
      count: number;
      limit: number;
    } | null>(null);
  const alert = outOfRange(temp, 0, limit);
  const rig = useRef<Rig>({
    x: 0,
    y: 0,
    open: 0.8,
    zoom: 0,
    scan: 0,
    frames: new Set(),
  });
  const sequence = useRef<HTMLDivElement>(null),
    progress = useRef(0);
  useEffect(() => {
    let raf = 0;
    function draw() {
      progress.current = still
        ? Number(open)
        : progress.current +
          Math.sign(+open - progress.current) *
            Math.min(0.026, Math.abs(+open - progress.current));
      seekFrame(sequence.current, progress.current);
      if (progress.current !== +open) raf = requestAnimationFrame(draw);
    }
    draw();
    return () => cancelAnimationFrame(raf);
  }, [open, still]);
  return (
    <section id="simulator" className="bento">
      <div className="section-tag">Hands-on lab · Simulated data</div>
      <h2>
        <JellyType>Try a kitchen round.</JellyType>
      </h2>
      <div className="tiles">
        <div className="tile temperature">
          <div className="thermo">
            <span style={{ height: ((temp + 2) * 100) / 14 + "%" }} />
          </div>
          <Simulator
            {...{
              temp,
              setTemp,
              limit,
              setLimit,
              days,
              setDays,
              food,
              setFood,
            }}
          />
          <div className="fridge-demo">
            <Stage
              rig={rig}
              reduced={still}
              temp={temp}
              warning={alert}
              rotation={rotation}
              setRotation={setRotation}
              shelf={food}
            />
            <button
              onClick={() => setRotation(0)}
              aria-label="Reset fridge rotation"
            >
              <RotateCw size={16} /> Reset
            </button>
          </div>
        </div>
        <div className="tile storage" ref={sequence}>
          <h3>Storage</h3>
          <ScrollSequence poster={0} />
          <button onClick={() => lift(!open)} aria-pressed={open}>
            {open ? "Seal container" : "Open container"} <ArrowUpRight />
          </button>
        </div>
        <div className="tile freshness">
          <h3>Freshness</h3>
          <button onClick={() => slice(!cut)} aria-pressed={cut}>
            <motion.span animate={{ rotate: cut ? 205 : 0 }}>
              <Art name={cut ? "slice" : "berry"} />
            </motion.span>
            {cut ? "Check the use-by date" : "Turn the berry"} <RotateCw />
          </button>
        </div>
        <div className="tile hygiene">
          <h3>Hygiene</h3>
          {["Worktop cleaned", "Utensils checked", "Station reset"].map(
            (task, i) => (
              <label key={task}>
                <input
                  type="checkbox"
                  checked={checks[i]}
                  onChange={() =>
                    mark(checks.map((v, j) => (i === j ? !v : v)))
                  }
                />
                {task}
              </label>
            ),
          )}
          <progress max="3" value={checks.filter(Boolean).length} />
        </div>
        <div className={"tile alerts " + (alert ? "alert-on" : "")}>
          <Bell />
          <h3>Alerts</h3>
          <p role="status">
            {alert ? "Outside the demo range" : "Within the demo range"} ·{" "}
            {temp.toFixed(1)} °C
          </p>
          <button onClick={() => setTemp(alert ? limit : limit + 2)}>
            {alert ? "Return to limit" : "Simulate excursion"} <ArrowUpRight />
          </button>
        </div>
        <div className="tile report">
          <FileText />
          <h3>Reports</h3>
          {report ? (
            <motion.div
              className="sample-slip"
              initial={{ y: 16 }}
              animate={{ y: 0 }}
              role="status"
            >
              <b>Sample · Kitchen round</b>
              <p>
                {report.reading.toFixed(1)} °C ·{" "}
                {outOfRange(report.reading, 0, report.limit)
                  ? "Outside range"
                  : "Within range"}
              </p>
              <p>
                <Check size={16} /> {report.count} of 3 hygiene checks
              </p>
            </motion.div>
          ) : (
            <p>Take a snapshot of your simulated round.</p>
          )}
          <button
            onClick={() =>
              build({
                reading: temp,
                count: checks.filter(Boolean).length,
                limit,
              })
            }
          >
            {report ? "Update sample" : "Create sample report"} <ArrowUpRight />
          </button>
        </div>
      </div>
    </section>
  );
}
