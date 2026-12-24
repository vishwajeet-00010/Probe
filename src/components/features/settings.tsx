"use client";
import { useEffect, useState } from "react";
import { useApp } from "../app-provider";
import { paidPlans, planFeatures, planPrice } from "@/lib/plans";
import Link from "next/link";
import { Check } from "lucide-react";
import { Field } from "../ui";
import { ActionForm } from "../forms";
import { Heading } from "./heading";
import "@/styles/management-motion.css";
import { exportEntriesCsv } from "@/lib/data";
import {
  billingConfigured,
  loadCatalog,
  managementUrl,
  testStore,
  type Catalog,
  type PaidPlan,
} from "@/lib/billing";
export function SettingsPage({ section = "business" }: { section?: string }) {
  const { state, actor, run, act, busy } = useApp(),
    [error, setError] = useState(""),
    [limits, setLimits] = useState<string | null>(null),
    [deleting, setDeleting] = useState(false);
  const org = state.organization,
    equipment = state.equipment.find((e) => e.id === limits);
  return (
    <>
      <Heading
        title="Settings"
        description="Make Probe work for your business."
      >
        <Link href="/app/audit" className="btn">
          View audit log
        </Link>
      </Heading>
      <nav className="tabs" aria-label="Settings">
        {["Business", "Limits", "Notifications", "Billing"].map((t) => (
          <Link
            aria-current={section === t.toLowerCase() ? "page" : undefined}
            data-spotlight
            className={`tab ${section === t.toLowerCase() ? "active" : ""}`}
            href={`/app/settings/${t.toLowerCase()}`}
            key={t}
          >
            {t}
          </Link>
        ))}
      </nav>
      {section === "business" && (
        <div className="stack">
          <form
            className="card card-pad stack"
            data-reveal
            style={{ maxWidth: 780 }}
            onSubmit={async (e) => {
              e.preventDefault();
              const values = Object.fromEntries(new FormData(e.currentTarget));
              try {
                await run({ action: "settings.save", ...values });
                setError("");
              } catch (e) {
                setError(e instanceof Error ? e.message : "Unable to save.");
              }
            }}
          >
            <h2>Business details</h2>
            <div className="form-grid">
              {[
                { key: "name", label: "Business name" },
                { key: "address", label: "Address" },
                {
                  key: "registrationId",
                  label: "Food-business registration ID",
                },
                { key: "region", label: "Region pack" },
                { key: "timezone", label: "Timezone" },
              ].map((f) => (
                <Field key={f.key} label={f.label}>
                  <input
                    name={f.key}
                    defaultValue={String(org[f.key as keyof typeof org])}
                    required={
                      f.key === "name" ||
                      f.key === "timezone" ||
                      f.key === "region"
                    }
                  />
                </Field>
              ))}
              <Field label="Preferred measurement unit">
                <select name="units" defaultValue={org.units}>
                  <option value="C">Celsius</option>
                  <option value="F">Fahrenheit (display preference)</option>
                </select>
              </Field>
            </div>
            <p className="muted">
              P0 temperature inputs and stored limits use °C. Confirm suitable
              limits for your operation and region; Probe does not certify legal
              compliance.
            </p>
            {error && <p className="error">{error}</p>}
            <button
              className="btn primary"
              disabled={busy || actor.role !== "Owner"}
            >
              Save business details
            </button>
          </form>
          <div className="card card-pad" data-reveal>
            <h2>Your data stays yours</h2>
            <p className="muted" style={{ margin: "10px 0" }}>
              Historical records and exports remain accessible after downgrade
              or cancellation.
            </p>
            <div className="row wrap">
              <button
                className="btn"
                disabled={busy}
                onClick={() =>
                  act(() => exportEntriesCsv(actor), "Export ready.").catch(
                    () => {},
                  )
                }
              >
                Export all records
              </button>
              <Link href="/app/onboarding" className="btn">
                Resume setup
              </Link>
              {actor.role === "Owner" && (
                <button
                  className="btn danger"
                  onClick={() => setDeleting(true)}
                >
                  Request account deletion
                </button>
              )}
            </div>
            {org.deletionRequestedAt && (
              <p className="notice" style={{ marginTop: 12 }}>
                Deletion requested on{" "}
                {new Date(org.deletionRequestedAt).toLocaleDateString("en-GB", {
                  timeZone: "UTC",
                })}
                . Final deletion worker is not activated; no data has been
                deleted.
              </p>
            )}
          </div>
        </div>
      )}
      {section === "limits" && (
        <div className="card">
          {!state.equipment.length && (
            <div className="card-pad row between" data-reveal>
              <p className="muted">Add equipment to set temperature limits.</p>
              <Link className="btn" href="/app/equipment" data-spotlight>
                View equipment
              </Link>
            </div>
          )}
          {state.equipment.map((e) => (
            <div
              key={e.id}
              data-spotlight
              data-reveal
              className="card-pad row between"
              style={{ borderBottom: "1px solid var(--line)" }}
            >
              <div>
                <h3>{e.name}</h3>
                <p className="muted">
                  {e.min} to {e.max} °C
                </p>
              </div>
              <button
                className="btn"
                disabled={actor.role !== "Owner"}
                onClick={() => setLimits(e.id)}
              >
                Change limits
              </button>
            </div>
          ))}
        </div>
      )}
      {section === "notifications" && (
        <form
          className="card card-pad stack"
          data-reveal
          onSubmit={async (e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            try {
              await run({
                action: "notification.preferences",
                email: f.has("email"),
                push: f.has("push"),
                quietStart: f.get("quietStart"),
                quietEnd: f.get("quietEnd"),
              });
            } catch {}
          }}
        >
          <h2>Notification preferences</h2>
          <label className="check-label alert-preference">
            <input
              type="checkbox"
              name="email"
              defaultChecked={
                state.notificationPreferences.find(
                  (p) => p.userId === actor.uid,
                )?.email
              }
            />
            Email alerts
          </label>
          <label className="check-label alert-preference">
            <input
              type="checkbox"
              name="push"
              defaultChecked={
                state.notificationPreferences.find(
                  (p) => p.userId === actor.uid,
                )?.push
              }
            />
            Mobile push
          </label>
          <div className="form-grid">
            <Field label="Quiet hours start">
              <input
                name="quietStart"
                type="time"
                defaultValue="22:00"
                required
              />
            </Field>
            <Field label="Quiet hours end">
              <input
                name="quietEnd"
                type="time"
                defaultValue="07:00"
                required
              />
            </Field>
          </div>
          <p className="muted">
            Preferences are saved. Email and mobile-push delivery adapters are
            not active.
          </p>
          <button className="btn primary" disabled={busy}>
            Save preferences
          </button>
        </form>
      )}
      {section === "billing" && <Billing />}
      {equipment && (
        <ActionForm
          title="Change temperature limits"
          onClose={() => setLimits(null)}
          fields={[
            {
              name: "min",
              label: "Safe minimum (°C)",
              type: "number",
              value: equipment.min,
            },
            {
              name: "max",
              label: "Safe maximum (°C)",
              type: "number",
              value: equipment.max,
            },
            {
              name: "reason",
              label: "Reason for changing limits",
              type: "textarea",
            },
          ]}
          build={(v) => ({
            action: "limits.update",
            id: equipment.id,
            min: Number(v.min),
            max: Number(v.max),
            reason: v.reason,
          })}
        />
      )}{" "}
      {deleting && (
        <ActionForm
          title="Request account deletion"
          submitLabel="Record deletion request"
          onClose={() => setDeleting(false)}
          fields={[
            {
              name: "confirmation",
              label:
                "Type DELETE to request deletion after a 30-day grace period",
            },
          ]}
          build={(v) => ({
            action: "account.delete-request",
            confirmation: v.confirmation,
          })}
        />
      )}
    </>
  );
}
function Billing() {
  const { state, actor, act, busy, now } = useApp();
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, retry] = useState(0);
  const configured = billingConfigured();
  const testing = testStore();
  useEffect(() => {
    if (!configured) return;
    let current = true;
    loadCatalog(actor.organizationId).then(
      (plans) => {
        if (current) setCatalog(plans);
      },
      () => {
        if (current) setFailed(true);
      },
    );
    return () => {
      current = false;
    };
  }, [actor.organizationId, configured, attempt]);
  const trialEnd = new Date(state.organization.trialEndsAt);
  return (
    <div className="stack">
      <div className="notice">
        Current plan: {state.organization.plan}.
        {state.organization.plan === "Free" &&
          trialEnd.getTime() > now &&
          ` Pro trial ends ${trialEnd.toLocaleDateString("en-GB", { timeZone: "UTC" })}. No credit card required.`}
      </div>
      {testing && (
        <p className="notice">
          RevenueCat Test Store · Purchases are simulated. No money will be
          charged.
        </p>
      )}
      {configured &&
        (failed ? (
          <div className="row" role="alert">
            <p>
              Couldn’t load subscriptions. Check the store connection and
              published offerings.
            </p>
            <button
              className="btn"
              onClick={() => {
                setFailed(false);
                retry((n) => n + 1);
              }}
            >
              Retry
            </button>
          </div>
        ) : !catalog ? (
          <p role="status">Loading subscriptions…</p>
        ) : testing && (!catalog.Plus || !catalog.Pro) ? (
          <p className="muted">
            Check the Plus monthly and Pro yearly packages and prices in
            RevenueCat.
          </p>
        ) : null)}
      <div className="feature-grid plan-grid">
        {paidPlans.map((p) => (
          <div
            key={p.name}
            className="card card-pad stack"
            data-reveal
            data-spotlight
          >
            <h2>{p.name}</h2>
            <strong>{planPrice(p)}</strong>
            {planFeatures.map((f) => (
              <p className="row" key={f}>
                <Check size={14} />
                {f}
              </p>
            ))}
            {configured && <PlanButton plan={p.name} catalog={catalog} />}
          </div>
        ))}
      </div>
      {configured && !testing && (
        <button
          className="btn"
          disabled={busy || actor.role !== "Owner"}
          onClick={() =>
            act(async () => {
              const url = await managementUrl(actor.organizationId);
              if (!url)
                throw new Error("No active subscription to manage yet.");
              window.location.assign(url);
            }, "").catch(() => {})
          }
        >
          Manage subscription & invoices
        </button>
      )}
      <p className="muted">
        {testing
          ? "Test purchases apply to this workspace only."
          : configured
            ? "Payments are handled securely by RevenueCat. Subscriptions bought in the Probe mobile app apply here too."
            : "Billing is not configured for this environment."}{" "}
        Historical records, reports and export are never locked on downgrade.
      </p>
    </div>
  );
}

function PlanButton({
  plan,
  catalog,
}: {
  plan: PaidPlan;
  catalog: Catalog | null;
}) {
  const { actor, state, buyPlan, busy } = useApp();
  const pkg = catalog?.[plan];
  const active = state.organization.plan === plan;
  if (!pkg)
    return catalog ? <p className="muted">Currently unavailable</p> : null;
  return (
    <button
      className="btn primary"
      disabled={active || busy || actor.role !== "Owner"}
      onClick={() => buyPlan(plan, pkg).catch(() => {})}
    >
      {active ? "Current plan" : `${testStore() ? "Test" : "Choose"} ${plan}`}
    </button>
  );
}
