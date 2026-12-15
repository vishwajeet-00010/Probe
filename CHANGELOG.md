# Changelog

## 2026-12-15 — Safety Flip

- Rebuilt the public homepage around a layered introduction, five scroll chapters and an interactive 360° produce box. Added a reusable 96-frame sequence and a procedural Blender alternative.
- Linked a simulated kitchen round to cleaning, reporting, storage, freshness and alerts. Reused the real fridge controls and added responsive captures of the web application.
- Added skip and motion controls, mobile and landscape layouts, reverse-playback tests, visual previews and a browser recording. Authentication, Firestore, billing and operational routes are unchanged.

## 2026-12-15 — Interactive product experience

- Replaced the homepage with a layered, scroll-driven refrigerator demonstration. Added a shared responsive header, revised identity, locally hosted fonts, keyboard rotation and a WebP fallback.
- Added four food categories, an adjustable example warning band, a sample date, an interactive history plot, business scenarios and a labelled device concept. The public experience never reads private business records.
- Added site and equipment history, date windows and recent delivery records to the dashboard. Kept original numeric readings and historical flags independent from the current chart band. Replaced the hard-coded organisation avatar.
- Added reduced motion, adaptive rendering, GPU cleanup and compact-screen controls. Turned off speculative public route prefetch and added Windows static navigation compatibility.
- Extended Chrome coverage with owner routes, protected redirects, simulator interactions, accessibility and fallback checks. Added a repeatable local measurement harness, previews, licence notices and implementation documentation.
- Verified all 37 pages, 59 unit tests and seven browser tests. No production deployment, data migration or Firestore rule change.

## 2026-12-15 — Local Firebase development

- Added separate emulator and web launch commands for local testing without cloud credentials.
- Connected development sign-up and verification to the Firebase Auth emulator and exercised owner setup, equipment creation and excursion logging against the Firestore rules.
- Moved the Firestore emulator to port 8085 to avoid a local port conflict. Kept legacy demo data out of Git.

## 0.2.0 — 2026-11-17 (Firebase-only)

- Removed the Next.js server: all API routes, server sessions, Firebase Admin, Stripe and the
  file-based demo. The site is now a static export for Firebase Hosting (free Spark plan).
- Browser talks to Firestore directly; `firestore.rules` now enforces tenancy, roles, Staff site
  scope, immutable entries with append-only amendments, out-of-range ⇒ issue integrity, issue
  transitions, append-only audit log and expiring/revocable inspector links.
- Shared schema for web and the Flutter app in `docs/FIREBASE_SCHEMA.md`.
- Signup creates the organization in one atomic batch; invitations are matched to the invitee's
  verified email (no email is sent).
- Real-time Firestore listeners replace `/api/state`; windows are ordered by time, fixing the old
  random-250 window for issues, notifications, reports and template versions.
- Reports, PDFs, CSV export and the free printable generator are generated in the browser.
- Inspector links moved to `/inspect#token` (token never reaches server logs).
- Billing via RevenueCat Web Billing (`appUserId = organizationId`, entitlements `pro`/`group`).

## 0.1.0 — 2026-11-13

- Established Next.js/React/TypeScript application with green design tokens, responsive navigation, dark mode, dialogs and forms.
- Added independent persistent demo organizations and realistic Green Table Café records.
- Implemented tenant permissions, immutable entries, amendments, automatic excursion issues and manager verification.
- Added equipment, versioned template builder, suppliers/team records, settings, notifications and audit history.
- Implemented inspection snapshots, real server PDFs, full record CSV and expiring/revocable inspector links.
- Added Firebase/Firestore and Stripe integration paths; provider activation remains outstanding.
- Added public website, SEO templates, free printable generator and protected admin metadata search.
- Added 52 domain/security tests and a browser/API workflow suite.
- Fixed old-record point access beyond the operational window and split feature modules.
- Verified Webpack production build after a Windows Turbopack worker failure.
- Documented partial integrations and launch gaps explicitly.
- Fixed locale/timezone hydration errors and a Tailwind ring class collision; verified layout at 1440, 820 and 390 pixels.
- Patched Firebase's transitive gRPC dependency to 1.14.7; production dependency audit is clean.
