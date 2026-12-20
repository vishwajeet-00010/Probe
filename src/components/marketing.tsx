import "@/styles/nav.css";
import "@/styles/marketing-motion.css";
import Link from "next/link";
import { Navigation } from "./landing/navigation";
import { Brand } from "./ui";
export function MarketingLayout({
  children,
  home = false,
}: {
  children: React.ReactNode;
  home?: boolean;
}) {
  return (
    <div className={home ? "probe-home" : "probe-public"}>
      <Navigation />
      <main id="main" className={home ? "" : "marketing-main"}>
        {children}
      </main>
      <footer className="probe-foot">
        <div
          data-reveal
          className="probe-width flex flex-wrap items-center justify-between gap-6"
        >
          <Brand />
          <nav className="flex flex-wrap gap-5" aria-label="Footer">
            {[
              "Features",
              "Templates",
              "Guides",
              "About",
              "Contact",
              "Terms",
              "Privacy",
            ].map((t) => (
              <Link prefetch={false} key={t} href={"/" + t.toLowerCase()}>
                {t}
              </Link>
            ))}
            <Link prefetch={false} href="/generator">
              Free log generator
            </Link>
          </nav>
          <span>© {new Date().getFullYear()} Probe</span>
        </div>
      </footer>
    </div>
  );
}
