"use client";
import dynamic from "next/dynamic";
import Image from "next/image";
import {
  Component,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import type { Rig } from "./sequence";

const Fridge = dynamic(() => import("../three/refrigerator"), { ssr: false });
export interface StageProps {
  rig: RefObject<Rig>;
  reduced: boolean;
  rotation: number;
  setRotation: (angle: number) => void;
  temp: number;
  warning: boolean;
  shelf: number;
}
export class GraphicsBoundary extends Component<{
  children: ReactNode;
  lost: () => void;
}> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.lost();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
export function Stage(props: StageProps) {
  const [enabled, enable] = useState(false),
    [live, setLive] = useState(false),
    [visible, show] = useState(false);
  const node = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; angle: number } | null>(null);
  const ready = useCallback(() => setLive(true), []);
  const failed = useRef(false);
  const lost = useCallback(() => {
    failed.current = true;
    setLive(false);
    enable(false);
  }, []);
  useEffect(() => {
    if (
      (navigator as Navigator & { connection?: { saveData?: boolean } })
        .connection?.saveData
    )
      return;
    let checked = false;
    const observer = new IntersectionObserver(([entry]) => {
      show(entry.isIntersecting);
      if (entry.isIntersecting && !checked && !failed.current) {
        checked = true;
        const gl = document.createElement("canvas").getContext("webgl2");
        if (!gl) return;
        gl.getExtension("WEBGL_lose_context")?.loseContext();
        enable(true);
      }
    });
    observer.observe(node.current!);
    return () => observer.disconnect();
  }, []);
  const rotate = (v: number) =>
    props.setRotation(Math.max(-1.35, Math.min(1.65, v)));
  return (
    <div
      className={"stage " + (live && enabled ? "active" : "still")}
      ref={node}
      role={live ? "slider" : "img"}
      aria-label={
        live ? "Rotate refrigerator" : "Illustration of a stocked refrigerator"
      }
      tabIndex={live ? 0 : undefined}
      aria-valuemin={live ? -77 : undefined}
      aria-valuemax={live ? 95 : undefined}
      aria-valuenow={
        live ? Math.round((props.rotation * 180) / Math.PI) : undefined
      }
      onKeyDown={(e) => {
        if (!live) return;
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          rotate(props.rotation + (e.key === "ArrowRight" ? 0.18 : -0.18));
        }
        if (e.key === "Home") rotate(0);
      }}
      onPointerDown={(e) => {
        if (!live) return;
        drag.current = { x: e.clientX, angle: props.rotation };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (drag.current)
          rotate(drag.current.angle + (e.clientX - drag.current.x) * 0.009);
      }}
      onLostPointerCapture={() => (drag.current = null)}
    >
      <Image
        src="/fridge.webp"
        alt=""
        fill
        loading="lazy"
        draggable={false}
        sizes="(max-width: 760px) 98vw, 48vw"
        style={{ objectFit: "contain" }}
      />
      {enabled && (
        <GraphicsBoundary lost={lost}>
          <Fridge {...props} visible={visible} ready={ready} lost={lost} />
        </GraphicsBoundary>
      )}
    </div>
  );
}
