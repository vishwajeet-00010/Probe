import { Orchard } from "@/components/orchard/orchard";
import "@/components/orchard/orchard.css";

export default function Page() {
  return (
    <>
      <link
        rel="preload"
        href="/bagel-latin.woff2"
        as="font"
        type="font/woff2"
        crossOrigin="anonymous"
      />
      <link
        rel="preload"
        href="/orchard/strawberry.webp"
        as="image"
        type="image/webp"
      />
      <Orchard />
    </>
  );
}
