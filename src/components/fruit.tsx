"use client";
import { useId, useRef, useState, useEffect, type PointerEvent } from "react";

export const flavours = ["strawberry", "orange", "kiwi", "lemon"] as const;
type Flavour = (typeof flavours)[number];
const shapes = {
  strawberry: {
    skin: "#fa214a",
    deep: "#b30736",
    glow: "#ffa6ac",
    path: "M160 65C266 29 314 125 259 206C227 254 191 297 157 297C121 297 84 252 56 205C7 123 50 30 160 65Z",
  },
  orange: {
    skin: "#ff891a",
    deep: "#d14b05",
    glow: "#ffda81",
    path: "M160 55C231 49 285 102 285 173C285 246 226 293 160 293C88 293 35 243 35 173C35 105 90 49 160 55Z",
  },
  kiwi: {
    skin: "#8ccf22",
    deep: "#29812e",
    glow: "#eeff92",
    path: "M160 45C232 45 286 102 286 171C286 240 232 297 160 297C90 297 34 240 34 171C34 102 90 45 160 45Z",
  },
  lemon: {
    skin: "#ffdc16",
    deep: "#e59103",
    glow: "#fff8a5",
    path: "M35 158C54 105 85 69 158 69C222 69 264 100 284 150C290 164 307 157 307 178C307 199 289 192 282 206C256 257 214 278 151 274C93 273 52 246 34 198C29 186 12 194 12 175C12 157 29 167 35 158Z",
  },
};

const copies = 7;

export function Fruit({
  onSwap,
  flavour,
  still = false,
  pick = false,
}: {
  onSwap?: (next: Flavour) => void;
  flavour?: Flavour;
  still?: boolean;
  pick?: boolean;
}) {
  const [local, change] = useState<Flavour>("strawberry");
  const kind = flavour ?? local;
  const id = useId().replace(/[^a-z0-9]/gi, "");
  const paint = (name: string) => "url(#" + id + name + ")";
  const node = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ x: number; y: number; pointer: number } | null>(null);
  const pulled = useRef(false);
  const elastic = useRef<Animation | null>(null);
  const { skin, deep, glow, path } = shapes[kind];

  useEffect(() => {
    const el = node.current!;
    function clear() {
      elastic.current?.cancel();
      drag.current = null;
      el.removeAttribute("data-drag");
      for (const key of [
        "--pull",
        "--lift",
        "--trail-x",
        "--trail-y",
        "--reach",
        "--look-x",
        "--look-y",
      ])
        el.style.removeProperty(key);
      for (const child of el.querySelectorAll(".fruit-mini")) {
        for (const animation of child.getAnimations()) animation.cancel();
      }
    }
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    reduce.addEventListener("change", clear);
    return () => {
      reduce.removeEventListener("change", clear);
      clear();
    };
  }, [kind, still]);
  function motion() {
    return !still && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  function move(e: PointerEvent<HTMLButtonElement>) {
    const el = e.currentTarget;
    const origin = drag.current;
    const dx = origin ? e.clientX - origin.x : 0;
    const dy = origin ? e.clientY - origin.y : 0;
    const length = Math.hypot(dx, dy);
    if (origin && origin.pointer !== e.pointerId) return;
    if (length > 7) pulled.current = true;
    if (!motion()) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5,
      y = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty("--look-x", Math.max(-9, Math.min(9, x * 22)) + "px");
    el.style.setProperty("--look-y", Math.max(-7, Math.min(7, y * 19)) + "px");
    if (!origin) return;
    el.style.setProperty("--pull", String(Math.tanh((dx * 2) / rect.width)));
    el.style.setProperty("--lift", String(Math.tanh((dy * 2) / rect.height)));
    // Start just inside the skin, then fan out along the actual pull vector.
    const reach = Math.min(1, Math.max(0, (length - 8) / (rect.width * 0.35)));
    const distance = length + reach * rect.width * 0.38;
    el.style.setProperty("--trail-x", (dx / (length || 1)) * distance + "px");
    el.style.setProperty("--trail-y", (dy / (length || 1)) * distance + "px");
    el.style.setProperty("--reach", String(reach));
    el.toggleAttribute("data-drag", length > 8);
  }
  function release() {
    const el = node.current;
    if (!el || !drag.current) return;
    drag.current = null;
    el.style.removeProperty("--pull");
    el.style.removeProperty("--lift");
    el.removeAttribute("data-drag");
    el.style.removeProperty("--reach");
    if (motion()) bounce(el);
  }
  function bounce(el: HTMLButtonElement) {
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
      aria-label={pick ? "Choose " + kind : "Change jelly fruit"}
      aria-describedby={id + "hint"}
      title={kind + " · Tap to swap or drag to stretch"}
      data-flavour={kind}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0 || drag.current) return;
        drag.current = { x: e.clientX, y: e.clientY, pointer: e.pointerId };
        pulled.current = false;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={move}
      onPointerUp={(e) => {
        if (e.pointerId === drag.current?.pointer) release();
      }}
      onPointerCancel={(e) => {
        if (e.pointerId === drag.current?.pointer) release();
      }}
      onLostPointerCapture={(e) => {
        if (e.pointerId === drag.current?.pointer) release();
      }}
      onPointerLeave={(e) => {
        e.currentTarget.style.removeProperty("--look-x");
        e.currentTarget.style.removeProperty("--look-y");
      }}
      onClick={(e) => {
        if (e.detail && pulled.current) return;
        const next = pick
          ? kind
          : flavours[(flavours.indexOf(kind) + 1) % flavours.length];
        if (onSwap) onSwap(next);
        else change(next);
      }}
    >
      <span id={id + "hint"} className="sr-only">
        {kind}. Tap to swap or drag to stretch.
      </span>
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
        <g id={id + "portrait"} key={kind} className="fruit-portrait">
          <path
            d={path}
            fill={paint("body")}
            stroke={kind === "kiwi" ? "#93602c" : deep}
            strokeWidth={kind === "kiwi" ? 13 : 3}
          />
          <path
            d={path}
            transform="translate(6.4 7) scale(.96)"
            fill={paint("glass")}
            stroke="white"
            strokeOpacity=".5"
            strokeWidth="3"
          />
          {kind === "kiwi" && (
            <>
              <circle cx="160" cy="171" r="105" fill="#cbf259" opacity=".52" />
              <circle cx="160" cy="171" r="62" fill="#ffffbc" opacity=".75" />
              {Array.from({ length: 32 }, (_, i) => (
                <g key={i} transform={"rotate(" + i * 11.25 + " 160 171)"}>
                  <path
                    d="M156 118L160 64L164 118Z"
                    fill="#f9ffb7"
                    opacity=".5"
                  />
                  <ellipse
                    cx="160"
                    cy={i % 2 ? 83 : 91}
                    rx="3.9"
                    ry="8"
                    fill="#433f22"
                  />
                </g>
              ))}
            </>
          )}
          {kind === "strawberry" &&
            [
              [87, 112],
              [129, 123],
              [181, 114],
              [229, 111],
              [65, 155],
              [250, 151],
              [114, 223],
              [154, 237],
              [199, 223],
              [156, 266],
              [92, 188],
              [225, 190],
            ].map(([x, y]) => (
              <g
                key={x}
                transform={
                  "translate(" +
                  x +
                  " " +
                  y +
                  ") rotate(" +
                  (160 - x) * 0.22 +
                  ")"
                }
              >
                <ellipse rx="5" ry="8" fill="#b81237" opacity=".58" />
                <ellipse cy="2" rx="3.6" ry="6" fill="#ffe590" />
              </g>
            ))}
          {kind === "orange" && (
            <path
              d="M85 130l3 1m-21 25l1 3m60-45l3 2m92 3l3 2m16 23l2 3m-48 96l2 2m-59 10l2 2m-34-26l2 2"
              stroke="#ffd994"
              strokeWidth="6"
              strokeLinecap="round"
            />
          )}
          <path
            d={
              kind === "lemon"
                ? "M68 144Q88 100 142 92"
                : kind === "strawberry"
                  ? "M55 134Q58 87 104 81"
                  : "M62 131Q75 90 117 78"
            }
            stroke="white"
            strokeWidth="12"
            opacity=".9"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M225 94Q249 105 255 125"
            stroke="white"
            strokeWidth="6"
            opacity=".7"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d={path}
            fill="none"
            stroke="white"
            strokeDasharray="80 710"
            strokeDashoffset="-325"
            strokeOpacity=".42"
            strokeWidth="5"
            transform="translate(12.8 14) scale(.92)"
            strokeLinecap="round"
          />
          {kind === "strawberry" && (
            <g className="fruit-crown">
              <path
                d="M155 63 Q137 22 158 8 Q182 17 169 59 Q219 22 249 52 Q225 75 190 69 Q211 77 216 104 Q181 104 162 77 Q146 105 109 104 Q113 84 133 71 Q89 78 72 47 Q119 27 155 63"
                fill={paint("leaf")}
                stroke="#138343"
                strokeWidth="2"
              />
              <path
                d="M93 49Q112 47 127 54M184 57Q205 45 223 49"
                fill="none"
                stroke="white"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </g>
          )}
          {(kind === "lemon" || kind === "orange") && (
            <g className="fruit-crown">
              <path
                d="M158 73 Q161 4 239 16 Q226 83 158 73"
                fill={paint("leaf")}
                stroke="#167443"
                strokeWidth="2"
              />
              <path
                d="M174 49Q190 26 218 25"
                stroke="white"
                strokeWidth="5"
                fill="none"
                strokeLinecap="round"
              />
              <path
                d="M158 72Q157 47 137 35"
                stroke="#488529"
                strokeWidth="10"
                fill="none"
                strokeLinecap="round"
              />
            </g>
          )}
          <g className="fruit-face">
            {[115, 205].map((x) => (
              <g key={x}>
                <ellipse cx={x} cy="171" rx="14" ry="21" fill={paint("eye")} />
                <ellipse cx={x - 4} cy="162" rx="5" ry="7" fill="white" />
                <circle
                  cx={x + 6}
                  cy="179"
                  r="2.6"
                  fill="white"
                  opacity=".87"
                />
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
                fill={kind === "strawberry" ? "#ffe9c6" : "#ff7e6b"}
                opacity=".48"
              />
            ))}
          </g>
        </g>
      </svg>
      <span className="fruit-trail" aria-hidden="true">
        {Array.from({ length: copies }, (_, i) => (
          <svg
            key={i}
            className="fruit-mini"
            viewBox="0 0 320 320"
            style={
              {
                "--part": 0.52 + i * 0.095,
                "--size": 1 - i * 0.103,
                "--tilt": (i % 2 ? -1 : 1) * (5 + i * 3) + "deg",
              } as React.CSSProperties
            }
          >
            <use href={"#" + id + "portrait"} />
          </svg>
        ))}
      </span>
    </button>
  );
}
