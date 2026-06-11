"use client";

import { generateLandingPageCopyAction } from "@/actions/generated-assets";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";
import { useFormStatus } from "react-dom";

type GenerateLandingPageButtonProps = {
  prospectId: string;
};

export function GenerateLandingPageButton({
  prospectId,
}: GenerateLandingPageButtonProps) {
  return (
    <form action={generateLandingPageCopyAction}>
      <input type="hidden" name="prospect_id" value={prospectId} />
      <SubmitButton />
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" variant="outline" disabled={pending}>
      <Sparkles className="mr-2 h-4 w-4" />
      {pending ? "Generating page copy..." : "Generate landing page copy"}
    </Button>
  );
}
