"use client";
import { useId, useRef, useState } from "react";
import { Clock3, X } from "lucide-react";

const storageKey = "probe.recent-emails.v1";

function recentEmails(): string[] {
  try {
    const entries: unknown = JSON.parse(
      localStorage.getItem(storageKey) ?? "[]",
    );
    if (!Array.isArray(entries)) return [];
    return entries
      .filter(
        (item): item is string =>
          typeof item === "string" &&
          item.length <= 320 &&
          /^[^@\s]+@[^@\s]+$/.test(item),
      )
      .slice(0, 4);
  } catch {
    return [];
  }
}

// Only call with a Firebase-confirmed address or a suggestion being removed.
export function rememberEmail(email: string | null, remember: boolean) {
  const address = email?.trim().toLowerCase();
  if (!address) return;
  const next = recentEmails().filter((item) => item !== address);
  if (remember) next.unshift(address);
  try {
    if (next.length)
      localStorage.setItem(storageKey, JSON.stringify(next.slice(0, 4)));
    else localStorage.removeItem(storageKey);
  } catch {
    // Private browsing and storage limits must never block authentication.
  }
}

export function LoginEmail() {
  const field = useRef<HTMLInputElement>(null);
  const id = useId();
  const [choices, setChoices] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(-1);
  const matches = choices.filter((email) => email.startsWith(query));
  function show(filter = "") {
    setChoices(recentEmails());
    setQuery(filter.toLowerCase().trim());
    setActive(-1);
  }
  function close() {
    setChoices([]);
    setActive(-1);
  }
  function choose(address: string) {
    const input = field.current!;
    input.value = address;
    input.form
      ?.querySelector<HTMLInputElement>('input[name="password"]')
      ?.focus();
    close();
  }
  return (
    <div
      className="login-email"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          field.current?.focus();
          close();
        }
      }}
    >
      <label htmlFor={id}>Email address</label>
      <input
        id={id}
        ref={field}
        type="email"
        name="email"
        autoComplete="username"
        required
        placeholder="you@yourbusiness.com"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={!!matches.length}
        aria-controls={matches.length ? id + "-list" : undefined}
        aria-activedescendant={matches[active] ? id + "-" + active : undefined}
        onFocus={() => show()}
        onClick={() => show()}
        onChange={(e) => show(e.target.value)}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing) return;
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            if (!matches.length) return show();
            const count = matches.length;
            setActive(
              e.key === "ArrowDown"
                ? (active + 1) % count
                : active <= 0
                  ? count - 1
                  : active - 1,
            );
          } else if (e.key === "Enter" && matches[active]) {
            e.preventDefault();
            choose(matches[active]);
          }
        }}
      />
      {!!matches.length && (
        <div className="email-menu" onMouseDown={(e) => e.preventDefault()}>
          <small>Recent emails on this browser</small>
          <div role="listbox" id={id + "-list"} aria-label="Recent emails">
            {matches.map((address, index) => (
              <button
                type="button"
                key={address}
                role="option"
                tabIndex={-1}
                aria-selected={index === active}
                id={id + "-" + index}
                onClick={() => choose(address)}
              >
                <Clock3 size={16} aria-hidden />
                <span>{address}</span>
              </button>
            ))}
          </div>
          <div className="forget-emails">
            {matches.map((address) => (
              <button
                type="button"
                key={address}
                aria-label={"Forget " + address}
                title="Forget this email"
                onClick={() => {
                  rememberEmail(address, false);
                  const input = field.current!;
                  if (input.value.toLowerCase() === address) input.value = "";
                  input.focus();
                  show();
                }}
              >
                <X size={16} />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
