"use client";
import { JellyType } from "@/components/jelly";
import { Fruit } from "./fruit";
import dynamic from "next/dynamic";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type PointerEvent,
} from "react";
import { usePathname } from "next/navigation";
import { Pause, Play, Minus, Plus } from "lucide-react";
import { Art } from "./landing/art";
import { GraphicsBoundary } from "./landing/stage";
import { Brand } from "./ui";

const Inspection = dynamic(() => import("./three/inspect"), { ssr: false });

// Colour, focal object, rear layer and foreground layer.
const scenes = {
  dashboard: ["lime", "box", "mint", "orange"],
  login: ["lime", "box", "mint", "berry"],
  signup: ["peach", "box", "berry", "kiwi"],
  reset: ["blue", "ice", "mint", "orange"],
  verify: ["lime", "harvest-sm", "mint", "orange"],
  logs: ["blue", "probe", "ice", "mint"],
  equipment: ["blue", "ice", "mint", "probe"],
  issues: ["rose", "slice", "berry", "mint"],
  notifications: ["rose", "berry", "mint", "orange"],
  checklists: ["mint", "wash", "ice", "mint"],
  suppliers: ["peach", "harvest-sm", "mint", "berry"],
  team: ["lime", "kiwi", "orange", "slice"],
  reports: ["peach", "orange", "mint", "kiwi"],
  settings: ["mint", "kiwi", "mint", "ice"],
  limits: ["blue", "probe", "ice", "berry"],
  billing: ["lime", "harvest-sm", "mint", "kiwi"],
  onboarding: ["lime", "box", "berry", "kiwi"],
  audit: ["blue", "probe", "mint", "ice"],
  guides: ["lime", "harvest-sm", "berry", "mint"],
  templates: ["blue", "probe", "mint", "ice"],
  generator: ["mint", "wash", "orange", "mint"],
  privacy: ["blue", "ice", "mint", "kiwi"],
  terms: ["mint", "kiwi", "mint", "orange"],
  pricing: ["peach", "harvest-sm", "orange", "mint"],
  contact: ["rose", "berry", "mint", "kiwi"],
  inspect: ["mint", "harvest-sm", "mint", "ice"],
} as const;
type Scene = keyof typeof scenes;

function ProduceBox() {
  const node = useRef<HTMLDivElement>(null);
  const [open, lift] = useState(false);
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
        {!live && <Art name={open ? "open/95" : "open/0"} eager />}
        {enabled && (
          <GraphicsBoundary lost={lost}>
            <Inspection
              angle={0}
              opened={open}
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
        <button type="button" onClick={() => lift(!open)}>
          {open ? <Minus size={15} /> : <Plus size={15} />}
          {open ? "Close lid" : "Lift lid"}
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

function StillLife({ scene }: { scene: Scene }) {
  const [, subject, far, near] = scenes[scene];
  function move(e: PointerEvent<HTMLDivElement>) {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty(
      "--dx",
      String((e.clientX - rect.left) / rect.width - 0.5),
    );
    el.style.setProperty(
      "--dy",
      String((e.clientY - rect.top) / rect.height - 0.5),
    );
  }
  function reset(e: PointerEvent<HTMLDivElement>) {
    e.currentTarget.style.removeProperty("--dx");
    e.currentTarget.style.removeProperty("--dy");
  }
  return (
    <div
      className="studio-art"
      data-subject={subject}
      onPointerMove={move}
      onPointerDown={move}
      onPointerLeave={reset}
      onPointerCancel={reset}
      onPointerUp={(e) => {
        if (e.pointerType !== "mouse") reset(e);
      }}
    >
      <span className="gel-beads" aria-hidden>
        <i />
        <i />
        <i />
      </span>
      <span className="studio-far">
        <Art name={far} eager />
      </span>
      {subject === "box" ? (
        <ProduceBox />
      ) : (
        <span className="studio-subject">
          <Art name={subject} eager />
        </span>
      )}
      {subject === "box" ? (
        <span className="studio-near">
          <Art name={near} eager />
        </span>
      ) : (
        <div className="studio-buddy">
          <Fruit />
        </div>
      )}
    </div>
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
      <aside className="auth-aside studio-field" data-tone={scenes[mode][0]}>
        <Brand />
        <div className="studio-poster">
          <span aria-hidden>
            <JellyType>Freshness</JellyType>
          </span>
          <StillLife scene={mode} />
        </div>
        <h2>Good food starts with good routines.</h2>
      </aside>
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
    <header
      key={pathname}
      className="page-heading studio-field studio-banner"
      data-tone={scenes[scene][0]}
      data-scene={scene}
    >
      <div className="studio-copy">
        <h1>
          <JellyType>{title}</JellyType>
        </h1>
        <p>{description}</p>
      </div>
      {children && <div className="row studio-actions">{children}</div>}
      <StillLife scene={scene} />
    </header>
  );
}
