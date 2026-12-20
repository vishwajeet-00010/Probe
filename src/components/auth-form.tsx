"use client";

import Link from "next/link";
import { ArrowRight, Check, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  OAuthProvider,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import { clientAuth, localFirebase } from "@/lib/firebase/client";
import { Brand, Field } from "./ui";
import { LoginEmail, rememberEmail } from "./recent-emails";
import "@/styles/recent-emails.css";
import "@/styles/auth-motion.css";

export function AuthForm({
  signup = false,
  reset = false,
}: {
  signup?: boolean;
  reset?: boolean;
}) {
  const router = useRouter(),
    [remember, setRemember] = useState(true),
    [pending, setPending] = useState<"form" | "google" | "apple" | null>(null),
    busy = pending !== null,
    [message, setMessage] = useState(""),
    [error, setError] = useState("");
  // Firebase keeps the session in the browser; /app resolves the organization.
  async function session(user: User) {
    if (!user.emailVerified) {
      await sendEmailVerification(user).catch(() => {});
      if (localFirebase) {
        router.push("/app/dashboard");
        return;
      }
      await signOut(clientAuth());
      throw new Error(
        "Verify your email first. We’ve sent you a fresh verification link.",
      );
    }
    rememberEmail(user.email, remember);
    router.push("/app/dashboard");
  }
  async function provider(type: "google" | "apple") {
    setPending(type);
    setError("");
    try {
      router.prefetch("/app/dashboard");
      const result = await signInWithPopup(
        clientAuth(),
        type === "google"
          ? new GoogleAuthProvider()
          : new OAuthProvider("apple.com"),
      );
      await session(result.user);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sign-in failed.");
    } finally {
      setPending(null);
    }
  }
  return (
    <div className="auth-page">
      <aside className="auth-aside" data-spotlight>
        <Brand />
        <div className="auth-produce" aria-hidden="true" />
        <div data-reveal>
          <span className="eyebrow">LESS PAPER. MORE PEACE OF MIND.</span>
          <h2 style={{ margin: "20px 0" }}>
            Good food starts with good routines.
          </h2>
          <p className="muted" style={{ maxWidth: 360, fontSize: 16 }}>
            A simple home for your food-safety records, your team, and the
            little checks that matter.
          </p>
        </div>
        <small>Built for independent food businesses.</small>
      </aside>
      <main className="auth-main" id="main">
        <div className="auth-form">
          <h1 data-reveal>
            {reset
              ? "Reset your password"
              : signup
                ? "Start a better routine."
                : "Welcome back."}
          </h1>
          <p className="muted">
            {reset
              ? "We’ll send a reset link to your email."
              : signup
                ? "Your 14-day Pro trial starts here. No card required."
                : "A clear view of your business is one sign-in away."}
          </p>
          {error && (
            <p role="alert" className="error" style={{ marginTop: 18 }}>
              {error}
            </p>
          )}
          {message && (
            <p role="status" className="notice" style={{ marginTop: 18 }}>
              {message}
            </p>
          )}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setError("");
              setMessage("");
              setPending("form");
              const f = new FormData(e.currentTarget),
                email = String(f.get("email")),
                password = String(f.get("password"));
              try {
                const auth = clientAuth();
                if (reset) {
                  await sendPasswordResetEmail(auth, email);
                  setMessage(
                    "If this email has an account, a reset link will arrive shortly.",
                  );
                } else if (signup) {
                  const result = await createUserWithEmailAndPassword(
                    auth,
                    email,
                    password,
                  );
                  await sendEmailVerification(result.user);
                  rememberEmail(result.user.email, remember);
                  router.push("/app/dashboard");
                } else {
                  router.prefetch("/app/dashboard");
                  const result = await signInWithEmailAndPassword(
                    auth,
                    email,
                    password,
                  );
                  await session(result.user);
                }
              } catch (e) {
                setError(
                  e instanceof Error ? e.message : "Unable to continue.",
                );
              } finally {
                setPending(null);
              }
            }}
          >
            {!signup && !reset ? (
              <LoginEmail />
            ) : (
              <Field label="Email address">
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                  placeholder="you@yourbusiness.com"
                />
              </Field>
            )}
            {!reset && (
              <div className="auth-password">
                <Field label="Password">
                  <input
                    type="password"
                    name="password"
                    minLength={signup ? 10 : 1}
                    autoComplete={signup ? "new-password" : "current-password"}
                    aria-describedby={signup ? "password-hint" : undefined}
                    required
                  />
                </Field>
                {signup && (
                  <small id="password-hint">
                    <Check size={14} aria-hidden />
                    At least 10 characters
                  </small>
                )}
              </div>
            )}
            {!reset && (
              <div className="account-options">
                <label className="check-label">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                  />
                  Remember email on this device
                </label>
                {!signup && (
                  <Link
                    href="/forgot-password"
                    style={{
                      fontSize: 12,
                      textAlign: "right",
                      color: "var(--green)",
                    }}
                  >
                    Forgot password?
                  </Link>
                )}
              </div>
            )}
            <button
              className="btn primary"
              disabled={busy}
              aria-busy={pending === "form"}
              data-spotlight
            >
              {pending === "form"
                ? "Please wait…"
                : reset
                  ? "Send reset link"
                  : signup
                    ? "Create account"
                    : "Sign in"}
              {pending === "form" ? (
                <LoaderCircle size={16} aria-hidden />
              ) : (
                <ArrowRight size={16} aria-hidden />
              )}
            </button>
          </form>
          {!reset && !localFirebase && (
            <>
              <div className="divider">OR CONTINUE WITH</div>
              <div className="row">
                <button
                  className="btn"
                  style={{ flex: 1 }}
                  disabled={busy}
                  aria-busy={pending === "google"}
                  onClick={() => provider("google")}
                >
                  {pending === "google" && (
                    <LoaderCircle size={16} aria-hidden />
                  )}
                  Google
                </button>
                <button
                  className="btn"
                  style={{ flex: 1 }}
                  disabled={busy}
                  aria-busy={pending === "apple"}
                  onClick={() => provider("apple")}
                >
                  {pending === "apple" && (
                    <LoaderCircle size={16} aria-hidden />
                  )}
                  Apple
                </button>
              </div>
            </>
          )}
          <p
            className="muted"
            style={{ marginTop: 25, textAlign: "center", fontSize: 13 }}
          >
            {reset
              ? "Remember your password?"
              : signup
                ? "Already have an account?"
                : "New to Probe?"}{" "}
            <Link
              href={signup || reset ? "/login" : "/signup"}
              style={{ color: "var(--green)", fontWeight: 600 }}
            >
              {signup || reset ? "Sign in" : "Start free"}
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
