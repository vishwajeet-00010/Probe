import Image from "next/image";
import { layers } from "./scenes";
import type { ReactNode, CSSProperties } from "react";
export function Pack() {
  return (
    <picture>
      <source media="(max-width:760px)" srcSet="/studio/harvest-sm.webp" />
      <Image
        fetchPriority="high"
        loading="eager"
        src="/studio/harvest.webp"
        width={1200}
        height={940}
        alt="Fresh strawberries, kiwi and citrus in a sealed Probe container"
      />
    </picture>
  );
}
export function Art({
  name,
  alt = "",
  eager = false,
}: {
  name: string;
  alt?: string;
  eager?: boolean;
}) {
  return (
    <Image
      width={600}
      height={600}
      loading={eager ? "eager" : "lazy"}
      src={"/studio/" + name + ".webp"}
      alt={alt}
      draggable={false}
    />
  );
}
export function Layer({
  name,
  children,
}: {
  name: keyof typeof layers;
  children?: ReactNode;
}) {
  const [x, y, s, r, z, , , gain] = layers[name];
  return (
    <div
      data-plane={name}
      className={"plane plane-" + name}
      style={
        {
          "--x": x + "%",
          "--y": y + "%",
          "--s": s,
          "--r": r + "deg",
          "--gain": gain,
          zIndex: z,
        } as CSSProperties
      }
    >
      {children}
    </div>
  );
}
export function Device({
  screen,
}: {
  screen: "dashboard" | "reports" | "equipment";
}) {
  return (
    <div className={"device " + screen}>
      <Art name={screen} alt={"Probe " + screen + " with sample data"} />
    </div>
  );
}
