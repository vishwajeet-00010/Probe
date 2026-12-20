"use client";
import Link from "next/link";
import {
  ArrowRight,
  ArrowDown,
  Play,
  Thermometer,
  Leaf,
  ShieldCheck,
  ClipboardCheck,
  BellRing,
  ScanLine,
  Refrigerator,
  FileCheck,
  CircleCheck,
  RotateCcw,
  MoveHorizontal,
} from "lucide-react";
import { useRef, useState } from "react";
import { motion, MotionConfig } from "motion/react";
import { outOfRange } from "@/lib/domain";
import { Stage } from "./stage";
import { useSequence } from "./sequence";
import { Simulator } from "./simulator";

const steps = [
  [
    Refrigerator,
    "Add your equipment",
    "Give the fridge a name, a location and the limits from your food safety plan.",
    "Walk-in fridge",
    "Kitchen · Unit 01",
  ],
  [
    Thermometer,
    "Record a reading",
    "Enter the measured temperature. Probe keeps the original entry, its time and who recorded it.",
    "Reading saved",
    "3.2 °C · 08:00",
  ],
  [
    ScanLine,
    "Check the range",
    "Compare each recorded temperature with your equipment settings. Review trends across shifts.",
    "Within range",
    "0 to 5 °C · Example",
  ],
  [
    BellRing,
    "Respond to an alert",
    "A reading outside your limits opens an issue. Document what happened and the corrective action taken.",
    "Check required",
    "7.0 °C · 12:00",
  ],
  [
    FileCheck,
    "Prepare a report",
    "Select records for an inspection pack. Download a PDF or share a time-limited, read-only view.",
    "Inspection pack",
    "Ready for review",
  ],
] as const;
const problems = [
  [
    BellRing,
    "Temperature drift",
    "A fridge can warm between checks. Compare readings across shifts and follow up on excursions.",
    "Temperature drift",
    "3.2 → 7.0 °C",
  ],
  [
    Leaf,
    "Spoilage and missed dates",
    "A thermometer cannot tell you when food expires. Check the label and record stock rotation as part of the routine.",
    "Sample label",
    "Past use-by",
  ],
  [
    ClipboardCheck,
    "Missing paperwork",
    "Paper logs can get separated from corrective notes. Probe keeps the original entry and its follow-up together.",
    "Paper log",
    "Missing entry",
  ],
  [
    FileCheck,
    "Inspection gaps",
    "When an inspector asks for evidence, filter the logs and prepare a dated report.",
    "Inspection pack",
    "Report missing",
  ],
] as const;
export function Journey() {
  const root = useRef<HTMLDivElement>(null);
  const { rig, phase, step, go, reduced } = useSequence(root, steps.length);
  const [temp, setTemp] = useState(3.2),
    [limit, setLimit] = useState(5),
    [days, setDays] = useState(1),
    [food, setFood] = useState(0);
  const [rotation, setRotation] = useState(0);
  const [resets, setResets] = useState(0);
  function resetFridge() {
    setRotation(0);
    setTemp(3.2);
    setLimit(5);
    setDays(1);
    setFood(0);
    setResets((count) => count + 1);
  }
  const [problem, setProblem] = useState(0);
  const sim = phase === "simulator",
    story = phase === "how";
  const challenge = phase === "challenges" && problem >= 0;
  const reading = sim
    ? temp
    : (story && step === 3) || (challenge && problem === 0)
      ? 7
      : 3.2;
  const warning = outOfRange(reading, 0, sim ? limit : 5);
  const [Icon, , , label, value] = challenge ? problems[problem] : steps[step];
  return (
    <MotionConfig reducedMotion="user">
      <div ref={root} className="journey" data-warning={warning}>
        <div className="environment" aria-hidden="true">
          <div className="lab-grid" />
          <div className="motes">
            {Array.from({ length: 17 }, (_, i) => (
              <i
                key={i}
                style={{
                  left: ((i * 43) % 94) + 3 + "%",
                  top: ((i * 27) % 91) + 4 + "%",
                  animationDelay: -i * 0.7 + "s",
                }}
              />
            ))}
          </div>
          <svg
            className="molecule"
            width="135"
            height="118"
            viewBox="0 0 135 118"
          >
            <path
              d="M5 40 35 20 67 38 67 74 35 92 5 74Z M67 38 99 20 130 38 M67 74 99 92 130 74 M35 92V115"
              fill="none"
              stroke="currentColor"
            />
            {[
              [5, 40],
              [35, 20],
              [67, 38],
              [67, 74],
              [35, 92],
              [5, 74],
              [99, 20],
              [130, 38],
              [99, 92],
              [130, 74],
            ].map(([x, y]) => (
              <circle
                key={x + "-" + y}
                cx={x}
                cy={y}
                r="3"
                fill="currentColor"
              />
            ))}
          </svg>
        </div>
        <div className="probe-width voyage">
          <div className="visual-rail">
            <div className="visual">
              <div className="cabinet">
                <div className="orbit" aria-hidden="true">
                  <b />
                  <b />
                </div>
                <Stage
                  rig={rig}
                  reduced={reduced}
                  temp={reading}
                  warning={warning}
                  rotation={rotation}
                  setRotation={setRotation}
                  shelf={sim ? food : -1}
                />
                <div
                  className={"telemetry" + (warning ? " warn" : "")}
                  role="group"
                  aria-label="Simulated fridge readings"
                >
                  <div className="sensor sensor-temp">
                    <span className="sensor-icon">
                      <Thermometer />
                    </span>
                    <div>
                      <span>Temperature</span>
                      <strong>
                        {reading.toFixed(1)}
                        <small>°C</small>
                      </strong>
                    </div>
                    <svg
                      className="mini-wave"
                      viewBox="0 0 66 29"
                      aria-hidden="true"
                    >
                      <path
                        d="M1 20 7 18 11 23 17 14 23 16 28 6 34 12 38 9 44 17 48 15 53 19 59 10 65 12"
                        stroke="currentColor"
                        strokeWidth="2.1"
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <i />
                  </div>
                  <div
                    className="sensor sensor-food"
                    data-alert={
                      challenge || (story && warning) || (sim && days > 3)
                    }
                    key={
                      story
                        ? "step-" + step
                        : challenge
                          ? "problem-" + problem
                          : phase
                    }
                  >
                    <span className="sensor-icon">
                      {story || challenge ? (
                        <Icon />
                      ) : sim ? (
                        <ClipboardCheck />
                      ) : (
                        <Leaf />
                      )}
                    </span>
                    <div>
                      <span>
                        {story || challenge
                          ? label
                          : sim
                            ? "Sample label"
                            : "Freshness check"}
                      </span>
                      <b>
                        {story || challenge
                          ? value
                          : sim
                            ? days > 3
                              ? "Past use-by"
                              : days === 3
                                ? "Use by today"
                                : 3 - days + "d to use-by"
                            : "Checked today"}
                      </b>
                    </div>
                    <i />
                  </div>
                  <div className="sensor sensor-status">
                    <span className="sensor-icon">
                      {warning ? <BellRing /> : <ShieldCheck />}
                    </span>
                    <div>
                      <span>Equipment status</span>
                      <b>{warning ? "Out of range" : "Within range"}</b>
                    </div>
                    <i />
                  </div>
                </div>
              </div>
              <div className="stage-tools">
                <MoveHorizontal size={16} />
                <span>Drag to rotate</span>
                <button
                  aria-label="Reset fridge rotation"
                  onClick={resetFridge}
                  title="Reset fridge rotation and settings"
                >
                  <RotateCcw size={14} />
                </button>
                <span className="sample-tag">Simulation</span>
              </div>
            </div>
          </div>
          <section className="intro" id="overview">
            <div>
              <div className="kicker">
                <i />
                Food safety platform
              </div>
              <h1>
                Food safety.
                <br />
                <em>Reimagined.</em>
              </h1>
              <p>
                Track temperatures, catch issues early, and keep inspection
                records in one place.
              </p>
              <div className="hero-actions flex items-center gap-4">
                <motion.div whileTap={{ scale: 0.97 }}>
                  <Link
                    prefetch={false}
                    className="probe-action"
                    href="/signup"
                  >
                    Get started <ArrowRight size={19} />
                  </Link>
                </motion.div>
                <a className="probe-action secondary" href="#how">
                  <Play size={16} fill="currentColor" /> Explore Probe
                </a>
              </div>
              <div className="assurance flex items-center">
                <CircleCheck size={16} /> 14-day Pro trial <span /> No credit
                card required
              </div>
            </div>
            <a href="#challenges" className="scroll-hint">
              <span>
                <ArrowDown size={16} />
              </span>
              Scroll to explore
            </a>
          </section>
          <section className="story-section" id="challenges">
            <div>
              <div className="kicker">Daily challenges</div>
              <h2>
                What slips through the <em>cracks?</em>
              </h2>
              {problems.map(([, title, copy], i) => (
                <div className="problem" key={title}>
                  <button
                    aria-expanded={problem === i}
                    onClick={() => setProblem(i === problem ? -1 : i)}
                  >
                    {title}
                    <span aria-hidden="true">+</span>
                  </button>
                  {problem === i && <p>{copy}</p>}
                </div>
              ))}
            </div>
          </section>
          <section id="how" className="workflow">
            <div className="story-section">
              <div>
                <div className="kicker">
                  How it works
                  <span
                    className="workflow-progress"
                    aria-hidden="true"
                    style={{ "--active-step": step + 1 } as React.CSSProperties}
                  >
                    {steps.map(([, title], i) => (
                      <i
                        key={title}
                        style={{ "--segment": i } as React.CSSProperties}
                      />
                    ))}
                  </span>
                </div>
                <h2>
                  From first check to <em>inspection.</em>
                </h2>
                {steps.map(([Glyph, title, desc], i) => (
                  <div
                    key={title}
                    className={"step " + (i === step ? "selected" : "")}
                  >
                    <button onClick={() => go(i)} aria-expanded={i === step}>
                      <Glyph size={21} />
                      {title}
                      <span>0{i + 1}</span>
                    </button>
                    {i === step && <p>{desc}</p>}
                  </div>
                ))}
                <a href="#simulator" className="try-link">
                  Try the simulator <ArrowDown size={16} />
                </a>
              </div>
            </div>
          </section>
          <section id="simulator" className="story-section">
            <div>
              <Simulator
                key={resets}
                {...{
                  temp,
                  setTemp,
                  days,
                  setDays,
                  food,
                  setFood,
                  limit,
                  setLimit,
                }}
              />
              <button
                type="button"
                className="reset-settings"
                onClick={resetFridge}
              >
                <RotateCcw size={15} /> Reset fridge settings
              </button>
            </div>
          </section>
        </div>
      </div>
    </MotionConfig>
  );
}
