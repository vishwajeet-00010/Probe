import { MarketingLayout } from "@/components/marketing";
import { Journey } from "@/components/landing/journey";
import { Showcase } from "@/components/landing/showcase";
import "@fontsource/anton/latin-400.css";
import "./landing.css";
export default function Page() {
  return (
    <MarketingLayout home>
      <Journey>
        <Showcase />
      </Journey>
    </MarketingLayout>
  );
}
