"use client";
import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointer,
} from "react";
import {
  ArrowDown,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Menu,
  X,
  Pause,
  Play,
  Volume2,
  VolumeX,
  Plus,
  Check,
} from "lucide-react";
import { JellyType } from "@/components/jelly";
import { fruits, cycle, day, teamwork, questions } from "./fruit-data";
import { clamp, useJourney, useMotion, useRotation, usePop } from "./motion";

const links = [
  ["checks", "Daily checks"],
  ["how", "How it works"],
  ["team", "Teamwork"],
  ["questions", "Questions"],
];
const css = (values: Record<string, string | number>) =>
  values as CSSProperties;
type Piece = {
  id: number;
  kind: number;
  x: number;
  y: number;
  joining?: boolean;
};
type Drag = {
  id: number;
  pid: number;
  x: number;
  y: number;
  cx: number;
  cy: number;
  size: number;
  pulled: boolean;
  spawn: number;
  w: number;
  h: number;
  startX: number;
  startY: number;
  top: number;
};
type Stretch = {
  x: number;
  y: number;
  angle: number;
  length: number;
  width: number;
};
const otherScenes = [0, 0, ...day.map((d) => d.fruit), 4, 2, 1, 0];

function Portrait({ kind, phase = 0 }: { kind: number; phase?: number }) {
  return (
    <span
      className="fruit-portrait-3d"
      aria-hidden="true"
      data-kind={kind}
      data-phase={phase}
      style={css({
        "--portrait":
          "url(/orchard/" + fruits[kind].name.toLowerCase() + ".webp)",
      })}
    />
  );
}
function Word({ kind }: { kind: number }) {
  const fruit = fruits[kind];
  return (
    <div
      aria-hidden="true"
      key={kind}
      className="fruit-word"
      style={css({ "--word": fruit.word + "vw" })}
    >
      {fruit.name}
    </div>
  );
}
function KitchenTrial() {
  const [decision, set] = useState<"record" | "wait" | null>(null);
  return (
    <section className="orch-scene orch-review" data-stop id="review">
      <div className="orch-visual">
        <div className="fruit-pin" />
        <div className="orch-sample">
          <strong aria-live="polite">
            {decision === "record"
              ? "Sample check recorded."
              : decision === "wait"
                ? "Check left open for your team."
                : "Prep station cleaned?"}
          </strong>
          <div>
            {decision ? (
              <button onClick={() => set(null)}>Try again</button>
            ) : (
              <>
                <button className="orch-dark" onClick={() => set("record")}>
                  <Check size={16} /> Record check
                </button>
                <button onClick={() => set("wait")}>Not yet</button>
              </>
            )}
          </div>
        </div>
      </div>
      <div className="orch-copy">
        <h2>
          <JellyType>You sign off.</JellyType>
        </h2>
        <p>Try a sample cleaning check. Your choice stays on this page.</p>
        <h3>Know who did what.</h3>
        <p>
          Each entry belongs to a team member. Corrections keep the original
          entry in view.
        </p>
        <h3>Share what you choose.</h3>
        <p>
          Pick a date range for a report or send an inspection link you can
          revoke.
        </p>
        <Link
          prefetch={false}
          className="orch-text-link"
          href="/demo#simulator"
        >
          Open the kitchen simulator <ArrowUpRight size={18} />
        </Link>
      </div>
    </section>
  );
}

function Questions() {
  const [open, setOpen] = useState(0);
  return (
    <section id="questions" className="orch-scene orch-questions" data-stop>
      <div className="orch-visual">
        <h2>
          <JellyType>Questions?</JellyType>
        </h2>
        <div className="fruit-pin" />
      </div>
      <div className="orch-answers">
        {questions.map(([title, description], i) => (
          <div key={title} className="orch-glass">
            <h3>
              <button
                aria-expanded={open === i}
                aria-controls={"answer-" + i}
                onClick={() => setOpen(i === open ? -1 : i)}
              >
                {title}
                <Plus aria-hidden size={26} />
              </button>
            </h3>
            <div id={"answer-" + i} hidden={open !== i}>
              <p>{description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Footer() {
  return (
    <section data-stop className="orch-last" id="get">
      <h2>
        <JellyType>Ready for your next shift?</JellyType>
      </h2>
      <div className="orch-end-art">
        <div className="fruit-word" aria-hidden="true">
          Probe
        </div>
        <div className="fruit-pin" />
      </div>
      <div className="orch-join">
        <Link prefetch={false} className="orch-dark" href="/signup">
          Get started <ArrowUpRight />
        </Link>
        <Link prefetch={false} href="/login">
          Sign in
        </Link>
      </div>
      <footer>
        <a href="#top">Back to top ↑</a>
        {[
          "Features",
          "Pricing",
          "Templates",
          "Guides",
          "About",
          "Contact",
          "Terms",
          "Privacy",
        ].map((s) => (
          <a key={s} href={"/" + s.toLowerCase()}>
            {s}
          </a>
        ))}
        <Link prefetch={false} href="/generator">
          Free log generator
        </Link>
        <span>© Probe</span>
      </footer>
    </section>
  );
}

export function Orchard() {
  const root = useRef<HTMLDivElement>(null);
  const main = useRef<HTMLButtonElement>(null);
  const home = useRef<HTMLElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [menu, setMenu] = useState(false);
  const [fruit, setFruit] = useState(0);
  const [custom, setCustom] = useState<{ step: number; kind: number } | null>(
    null,
  );
  const [pieces, setPieces] = useState<Piece[]>([]);
  const [selected, select] = useState(0);
  const [press, setPress] = useState(false);
  const [stretch, setStretch] = useState<Stretch | null>(null);
  const [pulse, bump] = useState(0);
  const [draft, setDraft] = useState("");
  const [editing, edit] = useState(false);
  const [message, report] = useState("");
  const drag = useRef<Drag | null>(null),
    counter = useRef(0),
    suppress = useRef(false);
  const { still, reduced, toggle } = useMotion();
  const { step, part } = useJourney(root, still);
  const { pop, sound, toggle: toggleSound } = usePop();
  const index =
    step < 2 ? fruit : custom?.step === step ? custom.kind : otherScenes[step];
  const tone = fruits[index],
    picked = pieces.find((p) => p.id === selected && !p.joining);
  const current = picked?.kind ?? fruit;
  const auto =
    step === 0 && !still && !pieces.length && !editing && !press && !menu;
  useRotation(fruit, setFruit, auto, pulse);
  const section =
    step < 2 ? step - 1 : step <= 5 ? 1 : step === 6 ? 2 : step === 8 ? 3 : -1;
  const timers = useRef(new Set<number>());
  useEffect(() => {
    const set = timers.current;
    function onHash() {
      if (["#collection", "#simulator", "#showcase"].includes(location.hash))
        location.replace("/demo" + location.hash);
    }
    onHash();
    window.addEventListener("hashchange", onHash);
    return () => {
      set.forEach((id) => clearTimeout(id));
      set.clear();
      window.removeEventListener("hashchange", onHash);
    };
  }, []);
  useEffect(() => {
    const el = root.current!;
    let lastWheel = -Infinity;
    function wheel(e: WheelEvent) {
      if (e.ctrlKey || e.metaKey || Math.abs(e.deltaY) < 2) return;
      const now = performance.now(),
        start = now - lastWheel > 210;
      lastWheel = now;
      if (
        !start ||
        still ||
        press ||
        editing ||
        pieces.length ||
        step > 1 ||
        Math.abs(e.deltaY) > innerHeight * 0.46
      )
        return;
      const dir = Math.sign(e.deltaY);
      el.dataset.direction = dir > 0 ? "forward" : "back";
      setFruit((f) => cycle(f + dir));
    }
    el.addEventListener("wheel", wheel, { passive: true });
    return () => el.removeEventListener("wheel", wheel);
  }, [step, still, press, editing, pieces.length]);

  function change(next: number) {
    const kind = cycle(next);
    if (root.current)
      root.current.dataset.direction = next < index ? "back" : "forward";
    if (step < 2) setFruit(kind);
    else setCustom({ step, kind });
    select(0);
    bump((n) => n + 1);
    pop(360 + kind * 34);
    report(fruits[kind].name + " selected.");
  }
  function swap(chosen?: number) {
    const typed = draft.toLowerCase().trim();
    const target =
      chosen ??
      (typed
        ? fruits.findIndex((f) => f.name.toLowerCase().startsWith(typed))
        : cycle(current + 1));
    if (target < 0) {
      input.current?.focus();
      report("Choose one of the six fruits.");
      return;
    }
    if (picked) {
      setPieces((items) =>
        items.map((p) => (p.id === selected ? { ...p, kind: target } : p)),
      );
      pop(585);
      report("Mini changed to " + fruits[target].name);
    } else change(target);
    edit(false);
    setDraft("");
    input.current?.blur();
  }
  function spawn(x: number, y: number) {
    if (pieces.length >= 6) {
      report("Six minis are out. Merge one to make room.");
      return 0;
    }
    const id = ++counter.current;
    setPieces((items) => [...items, { id, kind: fruit, x, y }]);
    select(id);
    setDraft("");
    pop(620);
    report(
      "Mini " +
        fruits[fruit].name +
        " selected. " +
        (pieces.length + 1) +
        " of 6 minis.",
    );
    return id;
  }
  function merge(id: number) {
    const b = main.current!.getBoundingClientRect(),
      s = home.current!.getBoundingClientRect();
    setPieces((items) =>
      items.map((p) =>
        p.id === id
          ? {
              ...p,
              x: (b.left + b.width / 2 - s.left) / s.width,
              y: (b.top + b.height / 2 - s.top) / s.height,
              joining: true,
            }
          : p,
      ),
    );
    select(0);
    setDraft("");
    pop(235);
    const timer = window.setTimeout(
      () => {
        timers.current.delete(timer);
        setPieces((items) => items.filter((p) => p.id !== id));
        bump((v) => v + 1);
        report("Mini merged.");
      },
      still ? 0 : 355,
    );
    timers.current.add(timer);
  }
  function down(e: ReactPointer<HTMLButtonElement>, id = 0) {
    if (!e.isPrimary || e.button !== 0 || drag.current) return;
    const b = main.current!.getBoundingClientRect(),
      s = home.current!.getBoundingClientRect(),
      r = e.currentTarget.getBoundingClientRect();
    suppress.current = false;
    drag.current = {
      id,
      pid: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      cx: b.left + b.width / 2,
      cy: b.top + b.height / 2,
      size: b.width,
      pulled: false,
      spawn: 0,
      w: s.width,
      h: s.height,
      top: s.top,
      startX: r.left + r.width / 2,
      startY: r.top + r.height / 2,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
    setPress(true);
    select(id);
    setDraft("");
  }
  function move(e: ReactPointer<HTMLButtonElement>) {
    const d = drag.current;
    if (!d || d.pid !== e.pointerId) return;
    const dx = e.clientX - d.x,
      dy = e.clientY - d.y,
      len = Math.hypot(dx, dy);
    if (!d.pulled && len < 7) return;
    d.pulled = true;
    suppress.current = true;
    if (step !== 0) return;
    const angle = Math.atan2(dy, dx);
    const mini = Math.min(d.size * 0.56, d.w * 0.245);
    const x = clamp(d.startX + dx, mini * 0.5 + 6, d.w - mini * 0.5 - 6) / d.w;
    const y =
      clamp(
        d.startY + dy - d.top,
        mini * 0.5 + 70,
        Math.max(d.h * 0.5, d.h - mini * 0.5 - 132),
      ) / d.h;
    if (!d.id && !d.spawn && len > d.size * 0.41 && pieces.length < 6)
      d.spawn = spawn(x, y);
    const id = d.id || d.spawn;
    if (id)
      setPieces((items) =>
        items.map((p) => (p.id === id ? { ...p, x, y } : p)),
      );
    const stretchOut = !d.id && len < d.size * 1.25;
    const near =
      d.id &&
      Math.hypot(x * d.w - d.cx, y * d.h + d.top - d.cy) < d.size * 0.86;
    if (!still && (stretchOut || near)) {
      const mx = id ? x * d.w - d.cx : dx * 1.36,
        my = id ? y * d.h + d.top - d.cy : dy * 1.36;
      const length = Math.hypot(mx, my);
      setStretch({
        x: d.cx,
        y: d.cy - d.top,
        angle: Math.atan2(my, mx),
        length,
        width: d.size * clamp(0.35 - (0.24 * length) / d.size, 0.065, 0.27),
      });
      const force =
        0.46 *
        Math.min(1, len / (d.size * 0.39)) *
        clamp(1.35 - len / d.size, 0.15, 1);
      Object.assign(main.current!.dataset, {
        bend: String(-Math.cos(angle) * 0.125),
        px: String(force * Math.cos(angle)),
        py: String(-force * Math.sin(angle)),
      });
    } else {
      setStretch(null);
      Object.assign(main.current!.dataset, { bend: "0", px: "0", py: "0" });
    }
  }
  function finish(e: ReactPointer<HTMLButtonElement>, cancel = false) {
    const d = drag.current;
    if (!d || d.pid !== e.pointerId) return;
    drag.current = null;
    setPress(false);
    setStretch(null);
    const lead = main.current!;
    Object.assign(lead.dataset, { bend: "0", px: "0", py: "0" });
    const id = d.id || d.spawn;
    if (cancel && d.id) {
      setPieces((items) =>
        items.map((p) =>
          p.id === d.id
            ? { ...p, x: d.startX / d.w, y: (d.startY - d.top) / d.h }
            : p,
        ),
      );
    }
    if (cancel && d.spawn) {
      setPieces((items) => items.filter((p) => p.id !== d.spawn));
      select(0);
    }
    if (!d.pulled || cancel) return;
    const dx = e.clientX - d.x,
      dy = e.clientY - d.y;
    const dist = Math.hypot(d.startX + dx - d.cx, d.startY + dy - d.cy);
    if (step === 0) {
      if (id && dist < d.size * (d.id ? 0.49 : 0.405)) merge(id);
      else if (!id && pieces.length === 6 && dist > d.size * 0.41)
        report("Six minis are out. Merge one to make room.");
      else {
        bump((v) => v + 1);
        if (id) {
          // After release, leave the mini clear of the centre and the text.
          const mini = Math.min(d.size * 0.56, d.w * 0.245);
          let x = clamp(d.startX + dx, mini * 0.53 + 6, d.w - mini * 0.53 - 6);
          let y = clamp(
            d.startY + dy - d.top,
            Math.min(d.h * 0.39, d.h * 0.26 + mini * 0.47),
            Math.max(d.h * 0.52, d.h - mini * 0.48 - 137),
          );
          const side = Math.sign(x - d.cx) || 1;
          const space = (d.size + mini) * 0.47;
          if (Math.hypot(x - d.cx, y + d.top - d.cy) < space) {
            x = clamp(
              d.cx + side * space,
              mini * 0.53 + 6,
              d.w - mini * 0.53 - 6,
            );
            if (Math.abs(x - d.cx) < space * 0.92)
              y = Math.max(
                85 + mini * 0.52,
                d.cy -
                  d.top -
                  Math.sqrt(Math.max(0, space * space - (x - d.cx) ** 2)),
              );
          }
          setPieces((items) =>
            items.map((p) =>
              p.id === id ? { ...p, x: x / d.w, y: y / d.h } : p,
            ),
          );
          pop(455);
        }
      }
    } else if (Math.abs(dx) > 32) change(index + (dx < 0 ? 1 : -1));
  }
  const swipe = useRef<number | null>(null);
  const swiped = useRef(false);
  function goToPart(i: number) {
    const team = document.getElementById("team")!;
    const range =
      team.offsetHeight - (team.firstElementChild as HTMLElement).offsetHeight;
    window.scrollTo({
      top: team.getBoundingClientRect().top + scrollY + [0, 0.5, 1][i] * range,
      behavior: still ? "instant" : "smooth",
    });
  }
  const hint =
    editing && message.startsWith("Choose")
      ? message
      : message.startsWith("Six") && pieces.length === 6
        ? message
        : picked
          ? "Swap this mini or drag it back to merge."
          : pieces.length
            ? "Select a mini to swap or merge it."
            : "Tap to swap · Drag to split";
  return (
    <div
      className={"orchard" + (still ? " still-film" : "")}
      ref={root}
      data-step={step}
      data-still={still ? "" : undefined}
      style={css({
        "--sky": tone.sky,
        "--juice": tone.skin,
        "--tone": tone.ink,
      })}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setMenu(false);
          select(0);
          edit(false);
          setDraft("");
          input.current?.blur();
        }
      }}
    >
      <div className="orch-back" aria-hidden="true">
        <div key={index} style={{ backgroundColor: tone.sky }} />
      </div>
      <canvas className="orch-canvas" aria-hidden="true" />
      <header className="orch-nav orch-glass">
        <a className="orch-logo" href="#top" onClick={() => setMenu(false)}>
          Probe
        </a>
        <nav id="orch-links" aria-label="Main" data-open={menu}>
          {links.map(([id, title], i) => (
            <a
              href={"#" + id}
              key={id}
              aria-current={section === i ? "location" : undefined}
              onClick={() => setMenu(false)}
            >
              {title}
            </a>
          ))}
          <Link
            prefetch={false}
            className="orch-phone-only"
            href="/demo#simulator"
          >
            Kitchen demo
          </Link>
          <Link prefetch={false} className="orch-phone-only" href="/login">
            Sign in
          </Link>
        </nav>
        <Link prefetch={false} className="orch-dark" href="/signup">
          Get Probe
        </Link>
        <button
          className="orch-phone-only"
          aria-expanded={menu}
          aria-controls="orch-links"
          aria-label={menu ? "Close menu" : "Open menu"}
          onClick={() => setMenu(!menu)}
        >
          {menu ? <X /> : <Menu />}
        </button>
      </header>
      <main id="main" onPointerDown={() => setMenu(false)}>
        <button
          ref={main}
          type="button"
          className="orch-lead"
          data-lead=""
          data-kind={index}
          data-flavour={tone.name.toLowerCase()}
          data-pulse={pulse}
          aria-label="Change jelly fruit"
          aria-describedby="fruit-help"
          aria-keyshortcuts="S ArrowLeft ArrowRight"
          style={css({
            "--portrait": "url(/orchard/" + tone.name.toLowerCase() + ".webp)",
          })}
          onPointerDown={(e) => down(e)}
          onPointerMove={move}
          onPointerUp={(e) => finish(e)}
          onPointerCancel={(e) => finish(e, true)}
          onLostPointerCapture={(e) => finish(e, true)}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
              e.preventDefault();
              change(index + (e.key === "ArrowLeft" ? -1 : 1));
            }
            if (
              e.key.toLowerCase() === "s" &&
              !e.ctrlKey &&
              !e.metaKey &&
              !e.altKey &&
              step === 0
            )
              spawn(
                pieces.length % 2 ? 0.19 : 0.81,
                0.43 + Math.floor(pieces.length / 2) * 0.13,
              );
          }}
          onClick={(e) => {
            if (e.detail && suppress.current) return;
            change(index + 1);
          }}
        />
        <span className="sr-only" id="fruit-help">
          {tone.name}. Tap to swap or drag to split. Press S to make a mini on
          the first screen.
        </span>
        <span className="sr-only" role="status">
          {message}
        </span>
        <section
          className="orch-hero"
          data-stop
          id="top"
          ref={home}
          data-fruit={fruits[fruit].name.toLowerCase()}
        >
          <div className="orch-intro">
            <h1>
              <JellyType>What’s on your kitchen checklist?</JellyType>
            </h1>
            <p>
              Probe keeps your temperature logs, cleaning checks and inspection
              records in one place.
            </p>
          </div>
          <div className="orch-play">
            <Word kind={fruit} />
            <div className="fruit-pin" />
          </div>
          {stretch && (
            <div
              aria-hidden="true"
              className="orch-thread"
              style={{
                left: stretch.x,
                top: stretch.y,
                width: stretch.length + stretch.width * 0.4,
                height: stretch.width,
                transform: "translateY(-50%) rotate(" + stretch.angle + "rad)",
              }}
            />
          )}
          {pieces.map((p) => (
            <button
              type="button"
              key={p.id}
              className="orch-mini"
              data-selected={p.id === selected}
              data-joining={p.joining || false}
              data-moving={press && p.id === selected}
              style={css({
                "--left": p.x * 100 + "%",
                "--top": p.y * 100 + "%",
              })}
              aria-label={"Mini " + fruits[p.kind].name + " " + p.id}
              aria-pressed={p.id === selected}
              aria-keyshortcuts="Delete"
              disabled={p.joining}
              onPointerDown={(e) => down(e, p.id)}
              onPointerMove={move}
              onPointerUp={(e) => finish(e)}
              onPointerCancel={(e) => finish(e, true)}
              onLostPointerCapture={(e) => finish(e, true)}
              onKeyDown={(e) => {
                if (e.key === "Delete" || e.key === "Backspace") {
                  e.preventDefault();
                  merge(p.id);
                }
              }}
              onClick={() => {
                if (!p.joining) {
                  select(p.id);
                  setDraft("");
                }
              }}
            >
              <Portrait kind={p.kind} phase={p.id} />
              <span>{fruits[p.kind].name}</span>
            </button>
          ))}
          <div className="orch-baseline">
            <div className="orch-shortcuts">
              <Link prefetch={false} href="/demo#simulator">
                Kitchen demo <ArrowUpRight size={15} />
              </Link>
              <Link prefetch={false} href="/login">
                Sign in <ArrowUpRight size={15} />
              </Link>
            </div>
            <div className="orch-controls">
              <span className="orch-hint">{hint}</span>
              <form
                className="orch-dark orch-swap"
                onSubmit={(e) => {
                  e.preventDefault();
                  swap();
                }}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget)) {
                    edit(false);
                    setDraft("");
                  }
                }}
              >
                <label htmlFor="fruit-choice">
                  {picked ? "Make mini" : "Pick a fruit"}
                </label>
                <input
                  id="fruit-choice"
                  autoComplete="off"
                  spellCheck={false}
                  maxLength={24}
                  value={draft}
                  onChange={(e) => {
                    report("");
                    setDraft(e.target.value);
                    edit(true);
                  }}
                  onFocus={() => edit(true)}
                  onClick={() => edit(true)}
                  placeholder={fruits[current].name.toLowerCase()}
                />
                <button
                  type="button"
                  className="orch-choose"
                  aria-label="Show fruits"
                  aria-expanded={editing}
                  onClick={() => {
                    if (editing) {
                      input.current?.blur();
                      edit(false);
                    } else input.current?.focus();
                  }}
                >
                  <ChevronDown size={19} />
                </button>
                {picked && (
                  <button
                    className="orch-merge"
                    type="button"
                    onClick={() => merge(picked.id)}
                  >
                    Merge
                  </button>
                )}
                <button className="orch-submit">Swap</button>
                {editing && (
                  <div className="orch-options">
                    {fruits.map((f, i) => (
                      <button
                        type="button"
                        key={f.name}
                        onPointerDown={(e) => e.preventDefault()}
                        onClick={() => swap(i)}
                      >
                        <span style={{ background: f.skin }} />
                        {f.name}
                      </button>
                    ))}
                  </div>
                )}
              </form>
            </div>
            <div className="orch-functions">
              {!reduced && (
                <button
                  aria-label={still ? "Play motion" : "Pause motion"}
                  onClick={toggle}
                >
                  {still ? (
                    <Play size={18} fill="currentColor" />
                  ) : (
                    <Pause size={18} fill="currentColor" />
                  )}
                </button>
              )}
              <button
                aria-label={sound ? "Mute sound" : "Turn sound on"}
                onClick={toggleSound}
              >
                {sound ? <Volume2 size={21} /> : <VolumeX size={21} />}
              </button>
              <a aria-label="Explore Probe" href="#checks">
                <ArrowDown size={20} />
              </a>
            </div>
          </div>
        </section>
        <section className="orch-checks" id="checks" data-stop>
          <h2>
            <JellyType>One kitchen. Six daily checks.</JellyType>
          </h2>
          <div
            className="orch-lineup"
            onPointerDown={(e) => {
              swipe.current = e.clientX;
              swiped.current = false;
            }}
            onPointerUp={(e) => {
              if (
                swipe.current !== null &&
                Math.abs(e.clientX - swipe.current) > 42
              ) {
                swiped.current = true;
                change(fruit + (e.clientX < swipe.current ? 1 : -1));
              }
              swipe.current = null;
            }}
            onPointerCancel={() => {
              swipe.current = null;
            }}
          >
            <Word kind={fruit} />
            <div className="fruit-pin" />
            {[-2, -1, 1, 2].map((offset) => {
              const k = cycle(fruit + offset);
              return (
                <button
                  className="orch-side"
                  style={css({
                    "--offset": offset,
                    "--distance": Math.abs(offset),
                  })}
                  key={offset}
                  onClick={(e) => {
                    if (!e.detail || !swiped.current) change(fruit + offset);
                  }}
                  aria-label={"Choose " + fruits[k].name.toLowerCase()}
                >
                  <Portrait kind={k} />
                  <span>{fruits[k].name}</span>
                </button>
              );
            })}
          </div>
          <div className="orch-carousel">
            <button
              className="orch-dark"
              aria-label="Previous fruit"
              onClick={() => change(fruit - 1)}
            >
              <ChevronLeft />
            </button>
            <div key={fruit} aria-live="polite">
              <h3>{fruits[fruit].label}</h3>
              <p>{fruits[fruit].action}</p>
            </div>
            <button
              className="orch-dark"
              aria-label="Next fruit"
              onClick={() => change(fruit + 1)}
            >
              <ChevronRight />
            </button>
          </div>
          <p>
            Swipe to swap, or <a href="#top">choose a fruit.</a>
          </p>
        </section>
        <div id="how">
          {day.map(({ time, question, title, body }, i) => (
            <section key={time} className="orch-scene orch-day" data-stop>
              {i === 0 && (
                <h2>
                  <JellyType>A day in your kitchen.</JellyType>
                </h2>
              )}
              <div className="orch-visual">
                <div aria-hidden className="orch-clock">
                  {time}
                </div>
                <div className="fruit-pin" />
              </div>
              <div className="orch-copy">
                <span className="orch-dark thought">{question}</span>
                <h3>
                  <JellyType>{title}</JellyType>
                </h3>
                <p>{body}</p>
              </div>
            </section>
          ))}
        </div>
        <div id="team">
          <section className="orch-scene orch-team" data-stop data-part={part}>
            <div className="orch-copy">
              <h2>
                <JellyType>One shift. One team.</JellyType>
              </h2>
              <ol>
                {teamwork.map(([label, copy], i) => (
                  <li key={label}>
                    <button
                      aria-current={part === i ? "step" : undefined}
                      onClick={() => goToPart(i)}
                    >
                      {label}
                    </button>
                    {i === part && <p>{copy}</p>}
                  </li>
                ))}
              </ol>
            </div>
            <div className="orch-visual">
              <div className="fruit-pin" />
              {[0, 1, 2, 3].map((kind, i) => (
                <div
                  key={kind}
                  className="orch-helper"
                  style={css({
                    "--sx": i % 2 ? 1 : -1,
                    "--sy": i < 2 ? -1 : 1,
                  })}
                >
                  <Portrait kind={kind} />
                  <span>{fruits[kind].label}</span>
                </div>
              ))}
              <span className="orch-dark thought" key={part}>
                {
                  [
                    "Time for the morning round!",
                    "Checks in progress",
                    "Shift report ready!",
                  ][part]
                }
              </span>
            </div>
          </section>
        </div>
        <KitchenTrial />
        <Questions />
        <Footer />
      </main>
    </div>
  );
}
