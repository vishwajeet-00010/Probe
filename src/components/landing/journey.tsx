"use client";
import { useRef, useState, useEffect, type ReactNode } from "react";
import { MotionConfig } from "motion/react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUpRight,
  ChevronRight,
  Pause,
  Play,
  Plus,
  ScanLine,
} from "lucide-react";
import { JellyType } from "@/components/jelly";
import { Fruit, flavours } from "../fruit";
import { Art, Device, Layer } from "./art";
import { chapters, checkpoints, routeSteps } from "./scenes";
import { ScrollSequence } from "./scroll-sequence";
import { useCinema } from "./sequence";
import { SpatialCarousel } from "./spatial";
import { InteractiveBento } from "./bento";

function Opening({ pause, toggle }: { pause: boolean; toggle: () => void }) {
  const [fruit, swap] = useState<(typeof flavours)[number]>("strawberry");
  const others = flavours.filter((name) => name !== fruit);
  return (
    <section className="opening" data-fruit={fruit} id="overview">
      <Layer name="field">
        <span key={fruit} className="fruit-wash" />
      </Layer>
      <Layer name="type">
        <div className="intro-type" aria-hidden="true">
          <JellyType>Freshness</JellyType>
        </div>
      </Layer>
      {(["near", "far", "citrus"] as const).map((position, i) => (
        <Layer key={position} name={position}>
          <Fruit pick flavour={others[i]} still={pause} onSwap={swap} />
        </Layer>
      ))}
      <Layer name="sprig">
        <Art name="mint" eager />
      </Layer>
      <Layer name="detail">
        <Art name="mint" eager />
      </Layer>
      <Layer name="pack">
        <div className="fruit-float">
          <Fruit flavour={fruit} still={pause} onSwap={swap} />
        </div>
        <span className="fruit-tip">Tap to swap · Drag for mini fruit</span>
        <span className="sr-only" aria-live="polite">
          Current fruit: {fruit}
        </span>
      </Layer>
      <Layer name="copy">
        <h1>
          <JellyType>Safety starts here.</JellyType>
        </h1>
        <p>Log temperatures, track checks and catch issues in your kitchen.</p>
      </Layer>
      <Layer name="actions">
        <Link prefetch={false} href="/signup" className="ink-button">
          Get started <ArrowUpRight />
        </Link>
        <a href="#how">
          Explore Probe <ArrowDown size={18} />
        </a>
      </Layer>
      <div className="cinema-tools">
        <button
          className="pause-intro"
          aria-label={pause ? "Enable motion" : "Pause motion"}
          title={pause ? "Enable motion" : "Pause motion"}
          onClick={toggle}
        >
          {pause ? <Play size={16} /> : <Pause size={16} />}
        </button>
        <a href="#simulator">
          Skip to demo <ChevronRight size={14} />
        </a>
      </div>
    </section>
  );
}
function SafetyFlip({ step, ready }: { step: number; ready: boolean }) {
  const [point, setPoint] = useState(0);
  const flip = useRef<HTMLElement>(null);
  const current = chapters[step];
  return (
    <section
      ref={flip}
      id="how"
      className="safety-flip"
      aria-label="Safety Flip"
    >
      <div
        className="flip-stage"
        data-active={step}
        style={{ color: current.ink }}
      >
        <div className="film-label">
          <ScanLine size={21} /> Safety flip
        </div>
        <a href="#collection" className="skip-film">
          Skip sequence <ArrowDown size={15} />
        </a>
        {chapters.map((chapter, i) => (
          <div
            key={chapter.name}
            className={"chapter ch" + i}
            aria-hidden={step !== i}
            style={{ background: chapter.bg, color: chapter.ink }}
          >
            <div
              className="word"
              aria-hidden="true"
              style={{ fontSize: chapter.size * 0.7 + "vw" }}
            >
              <JellyType>
                {chapter.word[0] + chapter.word.slice(1).toLowerCase()}
              </JellyType>
            </div>
            <div className="fragment-b">
              <Art name={chapter.far} />
            </div>
            <div className="flip-art">
              {i === 2 ? (
                <ScrollSequence initial={95} />
              ) : i === 4 ? (
                <Device screen="reports" />
              ) : (
                <Art name={chapter.image} alt={chapter.name} />
              )}
              {i === 3 &&
                checkpoints.map((label, n) => (
                  <button
                    key={label}
                    className={"marker marker" + n}
                    tabIndex={step === 3 ? 0 : -1}
                    aria-label={label}
                    aria-pressed={point === n}
                    onClick={() => setPoint(n)}
                  >
                    <Plus size={17} />
                  </button>
                ))}
            </div>
            <div className="fragment-a">
              <Art name={chapter.near} />
            </div>
          </div>
        ))}
        <div key={step} className="flip-copy" aria-live="polite">
          <b>0{step + 1} / 05</b>
          <h2>
            <JellyType>{current.headline}</JellyType>
          </h2>
          <p>{current.copy}</p>
        </div>
        <div aria-live="polite" className="signal">
          {step === 3 ? checkpoints[point] : current.signal}
        </div>
        <nav className="flip-nav" aria-label="Jump to chapter">
          {chapters.map((c, i) => (
            <button
              disabled={!ready}
              aria-pressed={step === i}
              key={c.name}
              onClick={() =>
                flip.current?.dispatchEvent(
                  new CustomEvent("chapter", { detail: i }),
                )
              }
            >
              {c.name}
            </button>
          ))}
        </nav>
        <div className="film-track" />
      </div>
    </section>
  );
}
function Service() {
  return (
    <section className="service">
      <h2>
        <JellyType>From storage</JellyType>
        <br />
        <JellyType>to service.</JellyType>
      </h2>
      <div className="route-grid">
        <div className="route-orbit">
          <div className="traveller">
            <Art name="kiwi" />
            <Art name="mint" />
          </div>
        </div>
        <ol>
          {routeSteps.map(([label, text], i) => (
            <li key={label} className="route-row">
              <b className="line-no">0{i + 1}</b>
              <div className="line-copy">
                <span>{label}</span>
                <p>{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
export function Journey({ children }: { children: ReactNode }) {
  const host = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [staticView, setStaticView] = useState(false);
  useEffect(() => {
    const media = matchMedia(
      "(prefers-reduced-motion: reduce), (max-height:610px) and (orientation:landscape)",
    );
    const update = () => setStaticView(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  const still = staticView || paused;
  const { step, ready } = useCinema(host, still);
  return (
    <MotionConfig reducedMotion={still ? "always" : "user"}>
      <div className={"journey" + (still ? " still-film" : "")} ref={host}>
        <Opening pause={still} toggle={() => setPaused(!paused)} />
        <SafetyFlip step={step} ready={ready} />
        <SpatialCarousel still={still} />
        <InteractiveBento still={still} />
        <Service />
        {children}
        <section className="finale">
          <div className="end-logo">
            <JellyType>Probe</JellyType>
          </div>
          {["berry", "orange", "mint"].map((name) => (
            <div className={"garnish " + name} key={name}>
              <Art name={name} />
            </div>
          ))}
          <h2>
            <JellyType>Make food safety part of every day.</JellyType>
          </h2>
          <div className="end-actions">
            <Link prefetch={false} className="ink-button" href="/signup">
              Get started <ArrowUpRight />
            </Link>
            <Link prefetch={false} href="/features">
              Explore the platform
            </Link>
            <Link prefetch={false} href="/login">
              Sign in
            </Link>
          </div>
        </section>
      </div>
    </MotionConfig>
  );
}
