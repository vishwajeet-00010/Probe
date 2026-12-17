"use client";
import { useId, useRef, useState, useEffect, type PointerEvent } from "react";

// The crown, face and body move on separate springs. The lower rim stays
// anchored while the top stretches toward the pointer.
export function Fruit({
  onSwap,
  still = false,
}: {
  onSwap?: () => void;
  still?: boolean;
}) {
  const id = useId().replace(/[^a-z0-9]/gi, "");
  const paint = (name: string) => "url(#" + id + name + ")";
  const node = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ x: number; y: number; pointer: number } | null>(null);
  const pulled = useRef(false);
  const [color, change] = useState(0);
  const elastic = useRef<Animation | null>(null);
  const skin = ["#fa3158", "#ff8219", "#72c426"][color];
  const deep = ["#ae0d43", "#d14307", "#08774e"][color];
  const glow = ["#ffb3ae", "#ffdf7e", "#edff9a"][color];
  useEffect(() => {
    if (still) elastic.current?.cancel();
  }, [still]);
  function motion() {
    return !still && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  function move(e: PointerEvent<HTMLButtonElement>) {
    if (!motion()) return;
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5,
      y = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty("--look-x", Math.max(-9, Math.min(9, x * 22)) + "px");
    el.style.setProperty("--look-y", Math.max(-7, Math.min(7, y * 19)) + "px");
    if (!drag.current || drag.current.pointer !== e.pointerId) return;
    const dx = (e.clientX - drag.current.x) / rect.width,
      dy = (e.clientY - drag.current.y) / rect.height;
    if (Math.hypot(dx, dy) > 0.035) pulled.current = true;
    const a = Math.tanh(dx * 2),
      b = Math.tanh(dy * 2);
    el.style.setProperty("--pull", a + "");
    el.style.setProperty("--lift", b + "");
  }
  function release() {
    const el = node.current;
    if (!el) return;
    drag.current = null;
    el.style.removeProperty("--pull");
    el.style.removeProperty("--lift");
    if (!motion()) return;
    elastic.current?.cancel();
    elastic.current = el.querySelector(".fruit-body")!.animate(
      [
        { scale: "1.18 .8", rotate: "-5deg" },
        { scale: ".83 1.2", rotate: "5deg" },
        { scale: "1.1 .91", rotate: "-3deg" },
        { scale: ".96 1.05", rotate: "1deg" },
        { scale: "1.02 .99", rotate: "-.5deg" },
        { scale: "1 1", rotate: "0deg" },
      ],
      { duration: 730, easing: "ease-out" },
    );
  }
  return (
    <button
      ref={node}
      className="fruit-toy"
      type="button"
      aria-label="Change jelly fruit"
      title="Tap to change fruit or drag to stretch"
      data-flavour={["berry", "orange", "lime"][color]}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0) return;
        drag.current = { x: e.clientX, y: e.clientY, pointer: e.pointerId };
        pulled.current = false;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={move}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={() => {
        if (drag.current) release();
      }}
      onPointerLeave={(e) => {
        e.currentTarget.style.removeProperty("--look-x");
        e.currentTarget.style.removeProperty("--look-y");
      }}
      onClick={(e) => {
        if (e.detail && pulled.current) return;
        if (!e.detail) release();
        change((v) => (v + 1) % 3);
        onSwap?.();
      }}
    >
      <svg aria-hidden="true" viewBox="0 0 320 320" className="fruit-body">
        <defs>
          <radialGradient id={id + "body"} cx=".37" cy=".33" r=".69">
            <stop stopColor={glow} />
            <stop offset=".48" stopColor={skin} />
            <stop offset=".8" stopColor={deep} />
            <stop offset=".94" stopColor={skin} />
            <stop offset="1" stopColor={glow} />
          </radialGradient>
          <linearGradient id={id + "glass"} x2=".3" y2="1">
            <stop stopColor="white" stopOpacity=".85" />
            <stop offset=".24" stopColor={glow} stopOpacity=".42" />
            <stop offset=".62" stopColor={skin} stopOpacity=".02" />
            <stop offset="1" stopColor={glow} stopOpacity=".8" />
          </linearGradient>
          <linearGradient id={id + "leaf"} x2=".5" y2="1">
            <stop stopColor="#deff84" />
            <stop offset=".4" stopColor="#82dc39" />
            <stop offset=".8" stopColor="#119555" />
            <stop offset="1" stopColor="#075338" />
          </linearGradient>
          <radialGradient id={id + "eye"} cx=".35" cy=".2" r=".8">
            <stop stopColor="#734840" />
            <stop offset=".53" stopColor="#2b1228" />
            <stop offset="1" stopColor="#150d1e" />
          </radialGradient>
        </defs>
        <path
          d="M160 64 C245 41 300 105 287 187 C278 249 221 293 156 294 C77 295 25 234 31 158 C36 92 83 44 160 64Z"
          fill={paint("body")}
          stroke={skin}
          strokeWidth="3"
        />
        <path
          d="M160 68 C243 45 293 110 282 182 C273 249 218 289 155 289 C88 289 30 234 36 158 C41 92 86 49 160 68Z"
          fill={paint("glass")}
          stroke="white"
          strokeOpacity=".38"
          strokeWidth="3"
        />
        <path
          d="M53 188 Q92 258 183 250 Q245 242 275 191 Q253 275 162 281 Q75 278 53 188"
          fill={glow}
          opacity=".32"
        />
        <path
          d="M48 145 Q56 91 111 79 Q129 78 126 87 Q68 109 58 148 Q49 159 48 145"
          fill="white"
          opacity=".94"
        />
        <ellipse cx="51" cy="165" rx="5" ry="8" fill="white" opacity=".75" />
        <path
          d="M226 82 Q278 103 279 159"
          fill="none"
          stroke="white"
          strokeWidth="5"
          strokeLinecap="round"
          opacity=".64"
        />
        <path
          d="M181 281 Q227 275 251 239"
          stroke="white"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
          opacity=".45"
        />
        <g className="fruit-crown">
          <path
            d="M157 74 Q108 88 90 37 Q144 20 157 65 Q167 9 228 18 Q222 77 165 75 Q186 82 202 99 Q166 109 155 80 Q143 104 111 94 Q125 77 157 74"
            fill={paint("leaf")}
            stroke="#188447"
            strokeWidth="2"
          />
          <path
            d="M103 43 Q123 40 136 48 M173 47 Q183 27 213 26"
            fill="none"
            stroke="white"
            strokeWidth="4"
            strokeLinecap="round"
            opacity=".82"
          />
        </g>
        <g className="fruit-face">
          {[115, 205].map((x) => (
            <g key={x}>
              <ellipse cx={x} cy="171" rx="14" ry="21" fill={paint("eye")} />
              <ellipse cx={x - 4} cy="162" rx="5" ry="7" fill="white" />
              <circle cx={x + 6} cy="179" r="2.6" fill="white" opacity=".87" />
            </g>
          ))}
          <path
            d="M147 191 Q160 207 173 191"
            stroke="#351527"
            strokeWidth="6"
            strokeLinecap="round"
            fill="none"
          />
          {[86, 234].map((x) => (
            <ellipse
              key={x}
              cx={x}
              cy="196"
              rx="15"
              ry="8"
              fill="#ffe9c6"
              opacity=".48"
            />
          ))}
        </g>
        {[
          [78, 132, 4],
          [228, 122, 3],
          [240, 136, 6],
          [98, 221, 4],
          [210, 241, 5],
          [118, 251, 3],
          [194, 115, 2],
        ].map(([x, y, r]) => (
          <circle
            key={x}
            cx={x}
            cy={y}
            r={r}
            fill={glow}
            stroke="white"
            strokeOpacity=".7"
            opacity=".62"
          />
        ))}
      </svg>
    </button>
  );
}
