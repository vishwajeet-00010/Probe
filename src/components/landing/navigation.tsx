"use client";
import { useState, useEffect, useRef } from "react";
import { ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import Link from "next/link";
import { Brand } from "../ui";
import { motion, MotionConfig } from "motion/react";

const menus = {
  Product: [
    ["Features", "/features"],
    ["360° collection", "/demo#collection"],
    ["Storage simulator", "/demo#simulator"],
    ["Web & mobile", "/demo#showcase"],
  ],
  Resources: [
    ["Printable templates", "/templates"],
    ["Free log generator", "/generator"],
    ["Guides", "/guides"],
    ["About Probe", "/about"],
  ],
};
export function Navigation() {
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState<keyof typeof menus | null>(null);
  const header = useRef<HTMLElement>(null);
  function close() {
    setOpen(false);
    setMenu(null);
  }
  useEffect(() => {
    function away(e: Event) {
      if (!header.current?.contains(e.target as Node)) close();
    }
    document.addEventListener("pointerdown", away);
    document.addEventListener("focusin", away);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("focusin", away);
    };
  }, []);
  function dropdown(key: keyof typeof menus) {
    return (
      <div className="drop">
        <button
          aria-expanded={menu === key}
          onClick={() => setMenu(menu === key ? null : key)}
        >
          {key} <ChevronDown size={14} />
        </button>
        {menu === key && (
          <motion.div
            className="drop-items"
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16 }}
          >
            {menus[key].map(([label, url]) => (
              <Link prefetch={false} key={url} href={url} onClick={close}>
                {label}
              </Link>
            ))}
          </motion.div>
        )}
      </div>
    );
  }
  return (
    <MotionConfig reducedMotion="user">
      <header
        ref={header}
        className="probe-head"
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            header.current
              ?.querySelector<HTMLButtonElement>(
                ".drop button[aria-expanded=true],.nav-toggle[aria-expanded=true]",
              )
              ?.focus();
            close();
          }
        }}
      >
        <div className="probe-width flex items-center justify-between">
          <Brand />
          <nav
            aria-label="Main"
            id="public-nav"
            className={open ? "shown" : ""}
          >
            {dropdown("Product")}
            <Link prefetch={false} href="/#how" onClick={close}>
              How it works
            </Link>
            <Link prefetch={false} href="/pricing" onClick={close}>
              Pricing
            </Link>
            {dropdown("Resources")}
          </nav>
          <div className="nav-actions flex items-center">
            <Link prefetch={false} href="/login" onClick={close}>
              Sign in
            </Link>
            <Link
              prefetch={false}
              href="/signup"
              className="probe-action"
              onClick={close}
            >
              Get started <ArrowUpRight size={17} />
            </Link>
            <button
              className="nav-toggle"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="public-nav"
              onClick={() => {
                setOpen(!open);
                setMenu(null);
              }}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
    </MotionConfig>
  );
}
