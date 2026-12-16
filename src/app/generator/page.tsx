import { StudioHeading } from "@/components/studio";
import { MarketingLayout } from "@/components/marketing";
import { GeneratorForm } from "./generator-form";
export const metadata = { title: "Free printable food-safety log generator" };
export default function Page() {
  return (
    <MarketingLayout>
      <StudioHeading
        title="Your business. Your printable log."
        description="Add your equipment and generate a clean PDF. No account or email needed."
      />
      <div className="prose">
        <GeneratorForm />
        <p className="muted">
          Set safe limits according to your own food-safety plan and local
          requirements.
        </p>
      </div>
    </MarketingLayout>
  );
}
