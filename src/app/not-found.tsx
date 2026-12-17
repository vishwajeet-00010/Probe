import { StudioHeading } from "@/components/studio";
import Link from "next/link";
export default function NotFound() {
  return (
    <main id="main" className="marketing-main">
      <StudioHeading
        title="This page isn’t here."
        description="Check the link or return to Probe."
      />
      <Link className="btn primary" href="/">
        Back to home
      </Link>
    </main>
  );
}
