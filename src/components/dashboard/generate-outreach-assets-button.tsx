"use client";

import { generateOutreachAssetsAction } from "@/actions/generated-assets";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";
import { useFormStatus } from "react-dom";

type GenerateOutreachAssetsButtonProps = {
  prospectId: string;
};

export function GenerateOutreachAssetsButton({
  prospectId,
}: GenerateOutreachAssetsButtonProps) {
  return (
    <form action={generateOutreachAssetsAction}>
      <input type="hidden" name="prospect_id" value={prospectId} />

      <SubmitButton />
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" disabled={pending}>
      <Sparkles className="mr-2 h-4 w-4" />
      {pending ? "Generating outreach..." : "Generate outreach assets"}
    </Button>
  );
}
