"use client";

import { generateAIAuditAction } from "@/actions/audits";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";
import { useFormStatus } from "react-dom";

type GenerateAIAuditButtonProps = {
  prospectId: string;
};

export function GenerateAIAuditButton({
  prospectId,
}: GenerateAIAuditButtonProps) {
  return (
    <form action={generateAIAuditAction}>
      <input type="hidden" name="prospect_id" value={prospectId} />

      <SubmitButton />
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" className="w-full" disabled={pending}>
      <Sparkles className="mr-2 h-4 w-4" />
      {pending ? "Generating audit..." : "Generate AI audit"}
    </Button>
  );
}
