import { MarketingLayout } from "@/components/marketing";
import { Journey } from "@/components/landing/journey";
import { Showcase } from "@/components/landing/showcase";
import "../landing.css";
export default function Page() {
  return (
    <MarketingLayout home>
      <Journey>
        <Showcase />
      </Journey>
    </MarketingLayout>
  );
}
