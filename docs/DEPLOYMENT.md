# Deployment and activation (Firebase only, Spark plan)

Nothing here needs a paid Google Cloud product or a server. Cost at small scale is $0;
watch the free quotas (Firestore 50k reads / 20k writes / 20k deletes per day, Hosting
10 GB/month transfer).

## 1. Firebase project

1. Create a project at console.firebase.google.com (Spark plan is fine).
2. **Authentication** → enable Email/Password (and Google if wanted). Add your Hosting
   domain and `localhost` to _Authorized domains_.
3. **Firestore** → create a database (production mode, region near your users).
4. **Project settings → Your apps → Web app** → copy the config into `.env.local`
   (see `.env.example`). Register the Android/iOS apps with `flutterfire configure` from
   the Flutter project so both clients share this project.
5. Install the CLI and deploy rules + indexes:

```powershell
npm install -g firebase-tools
firebase login
firebase use --add            # pick the project, alias "default"
npm run deploy:rules          # firestore.rules + firestore.indexes.json
```

Indexes take a few minutes to build; queries that need them fail until they finish.

## 2. RevenueCat (billing)

### Test subscriptions locally

1. Use two RevenueCat Test Store subscriptions. Set Plus to $4.99 USD per month
   with offering and entitlement `plus`. Set Pro to $49.99 USD per year with
   offering and entitlement `pro`. Use the Monthly and Annual packages respectively.
   Probe checks the offering, billing period and price before checkout.
2. Set `NEXT_PUBLIC_REVENUECAT_WEB_API_KEY` to the public Test Store SDK key
   (`test_...`) in `.env.development.local` or `.env.local`. Restart the dev server.
3. Run `npm run emulators` and `npm run dev:local` in separate terminals. Create
   a sample owner account at http://127.0.0.1:3000/signup. Open **Settings → Billing**
   and confirm the Test Store notice. Use **Test Plus** or **Test Pro** to simulate
   a purchase. The Firebase services are local but the SDK contacts RevenueCat
   using the sample workspace ID. No Stripe account or real payment is needed.

### Live billing

Use the provider's public web SDK key in `.env.production.local` and rebuild.
Hosting exports disable checkout for empty or Test Store keys. Test purchases
do not grant production access. Never put a secret key in a public variable.
The web app uses the organization ID as the RevenueCat App User ID. A separate
Flutter client must use that same ID and the appropriate platform SDK key.

Plan limits are enforced in the apps (rules cannot see RevenueCat). If you later move to
Blaze, install the RevenueCat Firebase extension and add rule checks.

## 3. Build and host

```powershell
npm install
npm run build                 # writes the static site to out/
firebase deploy --only hosting
# or both: npm run deploy
```

`firebase.json` serves `out/` with clean URLs and the security headers
(nosniff, frame denial, referrer policy, permissions policy, HSTS).

## 4. Internal admin (optional)

```powershell
npm install --no-save firebase-admin@14.5.1
gcloud auth application-default login
node scripts/set-admin.mjs <project-id> you@example.com
```

## 5. Testing against the emulators (recommended before launch)

Use `npm run emulators` in one terminal and `npm run dev:local` in another.
This connects the development client to Authentication on 9099 and Firestore on
8085 with the isolated project ID `demo-probe-local`. See the [local signup](http://127.0.0.1:3000/signup)
and [emulator console](http://127.0.0.1:4000). Run `npm run test:local` with Chrome installed.
The CLI downloads the emulator on first use and requires Java 21+. Stop both
processes with Ctrl+C. Treat local data as temporary. Running the Hosting emulator
alone does not redirect Firebase SDK requests in a production export.
Add denial-path coverage against the recipes in `docs/FIREBASE_SCHEMA.md`.

## What a server-less setup cannot do

No invitation or notification **emails**, no **push** dispatch, no **photo uploads**
(Cloud Storage requires Blaze), no scheduled jobs (recurring due items, retention,
account-deletion execution), and no server-side plan enforcement. Each can be added later
as a small Cloud Function on Blaze without changing the data model.
