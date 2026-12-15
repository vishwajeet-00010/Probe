import { MarketingLayout } from "@/components/marketing";
import { Journey } from "@/components/landing/journey";
import { Showcase } from "@/components/landing/showcase";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "./landing.css";
export default function Page() {
  return (
    <MarketingLayout home>
      <Journey />
      <Showcase />
    </MarketingLayout>
  );
}
