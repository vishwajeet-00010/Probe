import type { Metadata } from "next";
import { InteractionLayer } from "@/components/interaction-layer";
import "./globals.css";
import "@/styles/ui-motion.css";
import "@/styles/interactions.css";
export const metadata: Metadata = {
  icons: { icon: "/icon.svg" },
  title: {
    default: "Probe — Food safety, reimagined",
    template: "%s | Probe",
  },
  description:
    "Food-safety logs, corrective actions and inspection-ready records for independent food businesses.",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {process.env.NODE_ENV === "development" &&
          process.env.NEXT_PUBLIC_PROBE_EMULATORS === "true" && (
            <aside
              aria-label="Test environment"
              className="notice local-note"
              style={{ textAlign: "center" }}
            >
              Local Firebase test workspace · Use sample records only. Data
              resets when the emulators stop.
            </aside>
          )}
        {children}
        <InteractionLayer />
      </body>
    </html>
  );
}
