import { spawn } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const child = spawn(
  process.execPath,
  [
    require.resolve("next/dist/bin/next"),
    "dev",
    "--webpack",
    "--hostname",
    "127.0.0.1",
    "--port",
    "3000",
  ],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      NEXT_PUBLIC_PROBE_EMULATORS: "true",
      NEXT_PUBLIC_REVENUECAT_WEB_API_KEY: "",
    },
  },
);
child.on("exit", (code) => (process.exitCode = code ?? 1));
