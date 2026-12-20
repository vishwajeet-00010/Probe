"use client";
import { usePathname } from "next/navigation";
import Image from "next/image";

// Only the dashboard uses the original Probe word treatment.
function Title({ title, dashboard }: { title: string; dashboard: boolean }) {
  const index = title.indexOf("o");
  if (!dashboard || index < 0) return <h1>{title}</h1>;
  const start = title.lastIndexOf(" ", index) + 1;
  return (
    <h1 aria-label={title}>
      {title.slice(0, start)}
      <span className="produce-word">
        {title.slice(start, index)}
        <span className="produce-letter">o</span>
        {title.slice(index + 1)}
      </span>
    </h1>
  );
}

export function Heading({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  const section = usePathname().split("/")[2];
  const dashboard = section === "dashboard";
  const art =
    section === "audit"
      ? "logs"
      : section === "onboarding"
        ? "checklists"
        : section;
  return (
    <header
      className="page-heading probe-heading"
      data-art={art}
      data-spotlight
    >
      <div className="heading-copy">
        <Title title={title} dashboard={dashboard} />
        <p>{description}</p>
        {children && <div className="row heading-actions">{children}</div>}
      </div>
      <div aria-hidden="true" className="heading-art">
        <Image
          alt=""
          width={dashboard ? 270 : 418}
          height={dashboard ? 216 : 418}
          loading="eager"
          src={dashboard ? "/studio/harvest-sm.webp" : `/workspace/${art}.webp`}
        />
        {dashboard && (
          <Image
            alt=""
            width={84}
            height={84}
            loading="eager"
            src="/studio/orange.webp"
          />
        )}
      </div>
    </header>
  );
}
