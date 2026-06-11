"use client";

import { generateReportFollowUpAction } from "@/actions/generated-assets";
import { Button } from "@/components/ui/button";
import { MessageSquareText } from "lucide-react";
import { useFormStatus } from "react-dom";

type GenerateReportFollowUpButtonProps = {
  prospectId: string;
};

export function GenerateReportFollowUpButton({
  prospectId,
}: GenerateReportFollowUpButtonProps) {
  return (
    <form action={generateReportFollowUpAction}>
      <input type="hidden" name="prospect_id" value={prospectId} />
      <SubmitButton />
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" variant="outline" disabled={pending}>
      <MessageSquareText className="mr-2 h-4 w-4" />
      {pending ? "Generating follow-up..." : "Generate report follow-up"}
    </Button>
  );
}
