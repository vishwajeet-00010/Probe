"use client";
import { StudioHeading } from "@/components/studio";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <StudioHeading
      title="We couldn’t load this workspace"
      description="Your records have not been changed. Please try again."
    >
      <button className="btn" onClick={reset}>
        Try again
      </button>
    </StudioHeading>
  );
}
