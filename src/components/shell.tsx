"use client";
import { signOut } from "firebase/auth";
import { clientAuth } from "@/lib/firebase/client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import "./dashboard/workspace.css";
import "@/styles/shell-motion.css";
import { useState, useEffect, useRef } from "react";
import {
  LayoutDashboard,
  ClipboardList,
  ListChecks,
  TriangleAlert,
  FileChartColumn,
  Truck,
  Thermometer,
  Users,
  Settings,
  Search,
  Bell,
  Sun,
  MapPin,
  Menu,
  X,
  Moon,
  LogOut,
  CircleHelp,
  ArrowUpRight,
} from "lucide-react";
import { useApp } from "./app-provider";
import { Avatar, Brand } from "./ui";
const links = [
  ["Dashboard", "dashboard", LayoutDashboard],
  ["Logs", "logs", ClipboardList],
  ["Checklists", "checklists", ListChecks],
  ["Issues", "issues", TriangleAlert],
  ["Reports", "reports", FileChartColumn],
  ["Suppliers", "suppliers", Truck],
  ["Equipment", "equipment", Thermometer],
  ["Team", "team", Users],
  ["Settings", "settings", Settings],
] as const;
export function Shell({ children }: { children: React.ReactNode }) {
  const { state, actor, site, setSite, search, setSearch } = useApp(),
    pathname = usePathname(),
    router = useRouter();
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion();
  const trigger = useRef<HTMLButtonElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const openIssues = state.issues.filter(
    (issue) => issue.status === "Open",
  ).length;
  useEffect(() => {
    if (!open) return;
    close.current?.focus();
    const desktop = matchMedia("(min-width: 761px)");
    const dismiss = () => setOpen(false);
    desktop.addEventListener("change", dismiss);
    return () => desktop.removeEventListener("change", dismiss);
  }, [open]);
  function dismissMenu() {
    setOpen(false);
    requestAnimationFrame(() => trigger.current?.focus());
  }
  useEffect(() => () => document.documentElement.classList.remove("dark"), []);
  return (
    <div
      className="shell probe-workspace"
      data-section={pathname.split("/")[2]}
      onKeyDown={(e) => {
        if (open && e.key === "Escape") dismissMenu();
      }}
    >
      {open && (
        <div aria-hidden="true" className="rail-scrim" onClick={dismissMenu} />
      )}
      <aside
        className={`sidebar ${open ? "open" : ""}`}
        aria-label="Main navigation"
        id="workspace-navigation"
      >
        <div className="row between">
          <Brand />
          <button
            className="icon-btn mobile-menu"
            ref={close}
            onClick={dismissMenu}
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        </div>
        <nav>
          {links.map(([label, path, Icon]) => (
            <Link
              key={path}
              data-spotlight
              href={`/app/${path}`}
              onClick={() => setOpen(false)}
              className={`nav-link ${pathname.startsWith(`/app/${path}`) ? "active" : ""}`}
              aria-current={
                pathname.startsWith(`/app/${path}`) ? "page" : undefined
              }
            >
              {pathname.startsWith(`/app/${path}`) && (
                <motion.span
                  className="rail-active"
                  layoutId="workspace-active"
                  transition={
                    reduced
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 370, damping: 34 }
                  }
                />
              )}
              <Icon size={20} strokeWidth={1.85} />
              {label}
              {path === "issues" && openIssues > 0 && (
                <span key={openIssues} className="badge red">
                  {openIssues}
                </span>
              )}
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <Link
            href="/app/settings/billing"
            data-spotlight
            onClick={() => setOpen(false)}
            className="nav-link"
            aria-label="View plans"
          >
            <ArrowUpRight size={19} />
            Plans
          </Link>
          <Link
            href="/guides"
            data-spotlight
            className="nav-link"
            aria-label="Help & resources"
          >
            <CircleHelp size={19} />
            Help
          </Link>
          <button
            className="icon-btn"
            aria-label="Sign out"
            onClick={async () => {
              await signOut(clientAuth());
              router.replace("/login");
            }}
          >
            <LogOut size={19} />
          </button>
        </div>
      </aside>
      <div className="shell-body" inert={open}>
        <header className="topbar">
          <div className="row">
            <button
              className="icon-btn mobile-menu"
              ref={trigger}
              aria-controls="workspace-navigation"
              aria-expanded={open}
              aria-label="Open navigation"
              onClick={() => setOpen(true)}
            >
              <Menu size={20} />
            </button>
            <strong className="org-name" title={state.organization.name}>
              {state.organization.name}
            </strong>
            <MapPin key={site} size={16} className="site-pin" />
            <select
              aria-label="Current site"
              className="site-select"
              value={site}
              onChange={(e) => setSite(e.target.value)}
            >
              {state.sites.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div className="row">
            <form
              className="search"
              onSubmit={(e) => {
                e.preventDefault();
                router.push("/app/logs");
              }}
            >
              <Search size={16} />
              <input
                aria-label="Search logs"
                placeholder="Search records, notes…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <kbd aria-hidden="true">↵</kbd>
            </form>
            <button
              className="icon-btn theme-toggle"
              aria-label="Toggle dark mode"
              onClick={() => document.documentElement.classList.toggle("dark")}
            >
              <Moon size={17} />
              <Sun size={17} />
            </button>
            <Link
              href="/app/notifications"
              className="icon-btn notifications-link"
              aria-label="Notifications"
              aria-current={
                pathname === "/app/notifications" ? "page" : undefined
              }
            >
              <Bell size={18} />
              {state.notifications.some(
                (n) => !n.readBy.includes(actor.uid),
              ) && (
                <span
                  aria-label="Unread notifications"
                  style={{
                    width: 5,
                    height: 5,
                    background: "var(--green)",
                    borderRadius: "50%",
                    alignSelf: "start",
                  }}
                />
              )}
            </Link>
            <Link
              className="profile-link row"
              href="/app/team"
              aria-label={actor.name + ", " + actor.role + ", view team"}
            >
              <Avatar name={actor.name} />
              <span>
                {actor.name}
                <small>{actor.role}</small>
              </span>
            </Link>
          </div>
        </header>
        <main id="main" className="content" key={pathname}>
          {children}
          <p className="muted" style={{ fontSize: 10, marginTop: 24 }}>
            Record dates and times shown in UTC.
          </p>
        </main>
      </div>
    </div>
  );
}
