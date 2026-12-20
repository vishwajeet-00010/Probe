"use client";
import { JellyType } from "@/components/jelly";
import { FruitStage } from "./orchard/stage";
import { fruits } from "./orchard/fruit-data";
import dynamic from "next/dynamic";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type CSSProperties,
} from "react";
import { usePathname } from "next/navigation";
import { Pause, Play, Minus } from "lucide-react";
import { Art } from "./landing/art";
import { GraphicsBoundary } from "./landing/stage";
import { Brand } from "./ui";

const Inspection = dynamic(() => import("./three/inspect"), { ssr: false });

// The first fruit hints at the section before the carousel starts.
const scenes = {
  dashboard: 2,
  login: 0,
  signup: 1,
  reset: 4,
  verify: 5,
  logs: 0,
  equipment: 4,
  issues: 0,
  notifications: 3,
  checklists: 2,
  suppliers: 1,
  team: 5,
  reports: 4,
  settings: 5,
  business: 2,
  limits: 4,
  billing: 3,
  onboarding: 2,
  audit: 1,
  guides: 0,
  templates: 4,
  generator: 2,
  privacy: 4,
  terms: 5,
  pricing: 3,
  contact: 0,
  inspect: 5,
  features: 2,
  about: 1,
  admin: 4,
} as const;
type Scene = keyof typeof scenes;

function ProduceBox({ close }: { close: () => void }) {
  const node = useRef<HTMLDivElement>(null);

  const [paused, pause] = useState(true);
  const [visible, show] = useState(false);
  const [enabled, enable] = useState(false);
  const [live, setLive] = useState(false);
  const ready = useCallback(() => setLive(true), []);
  const lost = useCallback(() => {
    enable(false);
    setLive(false);
  }, []);
  useEffect(() => {
    if (
      (navigator as Navigator & { connection?: { saveData?: boolean } })
        .connection?.saveData
    )
      return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    function update() {
      let stopped = motion.matches;
      try {
        stopped ||= localStorage.getItem("probe.pause-spin") === "true";
      } catch {}
      pause(stopped);
    }
    let checked = false;
    const observer = new IntersectionObserver(([entry]) => {
      show(entry.isIntersecting);
      if (!checked && entry.isIntersecting) {
        checked = true;
        const gl = document.createElement("canvas").getContext("webgl2");
        if (!gl) return;
        gl.getExtension("WEBGL_lose_context")?.loseContext();
        enable(true);
      }
    });
    update();
    motion.addEventListener("change", update);
    observer.observe(node.current!);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", update);
    };
  }, []);
  return (
    <>
      <div className="studio-model" ref={node} data-live={live} aria-hidden>
        {!live && <Art name={"open/95"} eager />}
        {enabled && (
          <GraphicsBoundary lost={lost}>
            <Inspection
              angle={0}
              opened
              idle={!paused}
              visible={visible}
              still={paused}
              ready={ready}
              lost={lost}
            />
          </GraphicsBoundary>
        )}
      </div>
      <div className="studio-tools">
        <button type="button" onClick={close}>
          <Minus size={15} />
          Close lid
        </button>
        {live && (
          <button
            type="button"
            aria-label={paused ? "Play rotation" : "Pause rotation"}
            onClick={() => {
              pause(!paused);
              try {
                localStorage.setItem("probe.pause-spin", String(!paused));
              } catch {}
            }}
          >
            {paused ? <Play size={15} /> : <Pause size={15} />}
          </button>
        )}
      </div>
    </>
  );
}

function Stage({
  scene,
  poster = false,
  children,
}: {
  scene: Scene;
  poster?: boolean;
  children: ReactNode;
}) {
  const [kind, change] = useState<number>(scenes[scene]);
  const [opened, lift] = useState(false);
  const box = ["dashboard", "signup", "login", "onboarding"].includes(scene);
  const Tag = poster ? "aside" : "header";
  const fruit = fruits[kind];
  return (
    <Tag
      className={
        poster
          ? "auth-aside studio-field"
          : "page-heading studio-field studio-banner"
      }
      style={
        { "--fruit-sky": fruit.sky, "--fruit-ink": fruit.ink } as CSSProperties
      }
      data-scene={scene}
    >
      <div aria-hidden className="orch-wash">
        <i key={kind} />
      </div>
      {children}
      <div className={poster ? "studio-poster" : "studio-art"}>
        {opened ? (
          <ProduceBox close={() => lift(false)} />
        ) : (
          <FruitStage
            kind={kind}
            change={change}
            lift={box ? () => lift(true) : undefined}
          />
        )}
      </div>
    </Tag>
  );
}

export function AccountLayout({
  mode,
  children,
}: {
  mode: "login" | "signup" | "reset" | "verify";
  children: ReactNode;
}) {
  return (
    <div className="auth-page studio-account">
      <Stage key={mode} scene={mode} poster>
        <Brand />
        <h2>Good food starts with good routines.</h2>
      </Stage>
      <main className="auth-main" id="main">
        <div className="auth-form">{children}</div>
      </main>
    </div>
  );
}

export function StudioHeading({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  const pathname = usePathname();
  const scene =
    pathname
      .split("/")
      .reverse()
      .find((part): part is Scene => Object.hasOwn(scenes, part)) ?? "guides";
  return (
    <Stage key={pathname} scene={scene}>
      <div className="studio-copy">
        <h1>
          <JellyType>{title}</JellyType>
        </h1>
        <p>{description}</p>
      </div>
      {children && <div className="row studio-actions">{children}</div>}
    </Stage>
  );
}
