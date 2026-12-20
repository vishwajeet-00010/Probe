import Link from "next/link";
import {
  ArrowRight,
  ClipboardCheck,
  Snowflake,
  Thermometer,
} from "lucide-react";
import { MarketingLayout } from "@/components/marketing";
import { publicTemplates } from "@/lib/public-templates";
export const metadata = { title: "Free food-safety log templates" };
export default function Page() {
  return (
    <MarketingLayout>
      <header data-reveal>
        <h1>Less blank paper. More useful records.</h1>
        <p className="muted" style={{ margin: "15px 0 35px" }}>
          Free printable templates. No signup, no email required.
        </p>
      </header>
      <div className="feature-grid">
        {publicTemplates.map((t) => {
          const Icon =
            t.slug === "fridge-temperature-log"
              ? Thermometer
              : t.slug === "freezer-temperature-log"
                ? Snowflake
                : ClipboardCheck;
          return (
            <article key={t.slug} className="card" data-reveal data-spotlight>
              <span aria-hidden="true" className="template-symbol">
                <Icon size={23} />
              </span>
              <h2>{t.title}</h2>
              <p>{t.description}</p>
              <Link
                href={`/templates/${t.slug}`}
                className="btn"
                style={{ marginTop: 22 }}
              >
                Preview & download <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </article>
          );
        })}
      </div>
    </MarketingLayout>
  );
}
