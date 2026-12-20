"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import { Check, Clock3, LoaderCircle, TriangleAlert, X } from "lucide-react";
export function WorkspaceLoading() {
  return (
    <main id="main" className="grid min-h-dvh place-items-center">
      <div role="status" aria-label="Loading workspace">
        <LoaderCircle
          aria-hidden
          size={28}
          color="var(--green)"
          className="motion-safe:animate-spin"
        />
      </div>
    </main>
  );
}

export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="Probe home">
      <svg viewBox="0 0 40 42" fill="none" aria-hidden="true">
        <path
          d="M36 3C27 7 5 3 3 22c-1 9 5 16 15 16C36 38 39 19 36 3Z"
          fill="currentColor"
        />
        <path
          d="M12 30 27 14m-8 9v-8m0 8h9"
          stroke="white"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="12.5" cy="29.5" r="3.3" fill="white" />
      </svg>{" "}
      Probe
    </Link>
  );
}
export function Badge({ status }: { status: string }) {
  const danger = [
      "High",
      "Out of range",
      "Failed",
      "Rejected",
      "Overdue",
      "Open",
    ].includes(status),
    amber = ["Medium", "Due", "In Progress", "Invited"].includes(status);
  return (
    <span className={`badge ${danger ? "red" : amber ? "amber" : ""}`}>
      {danger ? (
        <TriangleAlert size={11} />
      ) : amber ? (
        <Clock3 size={11} />
      ) : (
        <Check size={11} />
      )}{" "}
      {status}
    </span>
  );
}
export function Avatar({ name }: { name: string }) {
  return (
    <span className="avatar" aria-hidden="true">
      {name
        .split(" ")
        .slice(0, 2)
        .map((n) => n[0])
        .join("")}
    </span>
  );
}
export function Modal({
  title,
  children,
  onClose,
  drawer = false,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
  drawer?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={drawer ? "probe-dialog drawer" : "probe-dialog"}
      onCancel={onClose}
      aria-labelledby="dialog-heading"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="dialog-title">
        <h2 id="dialog-heading">{title}</h2>
        <button
          className="icon-btn"
          aria-label="Close dialog"
          onClick={onClose}
        >
          <X size={20} />
        </button>
      </div>
      <div className="dialog-body">{children}</div>
    </dialog>
  );
}
export function Empty({
  text = "No records yet. Add your first record to get started.",
}: {
  text?: string;
}) {
  return <div className="empty">{text}</div>;
}
export function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="probe-field">
      {label}
      {children}
    </label>
  );
}
