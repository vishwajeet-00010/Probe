import type { NextConfig } from "next";

// Only expose the selected public SDK key to the static client. A Test Store
// key in .env.local must never enable simulated upgrades in a hosting export.
const key = process.env.NEXT_PUBLIC_REVENUECAT_WEB_API_KEY?.trim() ?? "";
const development = process.env.NODE_ENV === "development";
const testStore = /^test_[\w.-]+$/.test(key);
const webStore = /^(rcb|pdl|strp)_[\w.-]+$/.test(key);
const sandbox = /^(rcb|pdl|strp)_sb_/.test(key);
const allowed = development
  ? testStore || (sandbox && process.env.NEXT_PUBLIC_PROBE_EMULATORS !== "true")
  : webStore && !sandbox;
// Static export for Firebase Hosting (free Spark plan): no Node server runs.
// Security headers are set in firebase.json because static hosting ignores headers().
const config: NextConfig = {
  env: { PROBE_BILLING_PUBLIC_KEY: allowed ? key : "" },
  output: "export",
  poweredByHeader: false,
  devIndicators: false,
  images: { unoptimized: true },
};
export default config;
