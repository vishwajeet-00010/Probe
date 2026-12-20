"use client";
import { useEffect, useRef, useState } from "react";
import { Check, Download, LoaderCircle } from "lucide-react";
import { printableLogPdf } from "@/lib/printable";

export function GeneratorForm() {
  const [error, setError] = useState(""),
    [status, setStatus] = useState<"idle" | "generating" | "ready">("idle"),
    list = useRef<HTMLTextAreaElement>(null);
  const busy = status === "generating";
  // Template pages link here with ?equipment=… to prefill the list.
  useEffect(() => {
    const preset = new URLSearchParams(window.location.search).get("equipment");
    if (preset && list.current) list.current.value = preset.slice(0, 1500);
  }, []);
  return (
    <form
      data-reveal
      className="card card-pad stack"
      style={{ marginTop: 30 }}
      onInput={() => {
        setError("");
        if (!busy) setStatus("idle");
      }}
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy) return;
        setError("");
        setStatus("generating");
        try {
          const f = new FormData(e.currentTarget);
          const bytes = await printableLogPdf(
            String(f.get("business")),
            String(f.get("equipment")),
          );
          const url = URL.createObjectURL(
            new Blob([bytes as BlobPart], { type: "application/pdf" }),
          );
          const a = Object.assign(document.createElement("a"), {
            href: url,
            download: "probe-food-safety-log.pdf",
          });
          a.click();
          setStatus("ready");
          setTimeout(() => URL.revokeObjectURL(url), 1000);
        } catch (err) {
          setStatus("idle");
          setError(err instanceof Error ? err.message : "Unable to generate.");
        }
      }}
    >
      <label>
        Business name
        <input
          name="business"
          readOnly={busy}
          required
          maxLength={120}
          placeholder="Green Table Café"
        />
      </label>
      <label>
        Equipment or tasks — one per line
        <textarea
          name="equipment"
          readOnly={busy}
          required
          maxLength={1500}
          ref={list}
          placeholder={"Walk-in fridge\nDisplay fridge\nMain freezer"}
        />
      </label>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <button className="btn primary" disabled={busy}>
        {busy ? (
          <LoaderCircle size={16} aria-hidden="true" />
        ) : status === "ready" ? (
          <Check size={16} aria-hidden="true" />
        ) : (
          <Download size={16} aria-hidden="true" />
        )}
        {busy ? "Generating…" : "Generate printable PDF"}
      </button>
      <span className="pdf-feedback" role="status">
        {status === "ready" ? "PDF generated. Check your downloads." : ""}
      </span>
    </form>
  );
}
