"use client";

import { suggestNextActionAction } from "@/actions/next-actions";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";
import { useFormStatus } from "react-dom";

type SuggestNextActionButtonProps = {
  prospectId: string;
};

export function SuggestNextActionButton({
  prospectId,
}: SuggestNextActionButtonProps) {
  return (
    <form action={suggestNextActionAction}>
      <input type="hidden" name="prospect_id" value={prospectId} />
      <SubmitButton />
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      variant="outline"
      className="w-full"
      disabled={pending}
    >
      <Sparkles className="mr-2 h-4 w-4" />
      {pending ? "Suggesting..." : "Suggest next action"}
    </Button>
  );
}
