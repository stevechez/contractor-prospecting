import { generateAIAuditAction } from "@/actions/audits";
import { Button } from "@/components/ui/button";

type GenerateAIAuditButtonProps = {
  prospectId: string;
};

export function GenerateAIAuditButton({
  prospectId,
}: GenerateAIAuditButtonProps) {
  return (
    <form action={generateAIAuditAction}>
      <input type="hidden" name="prospect_id" value={prospectId} />

      <Button type="submit" className="w-full">
        Generate AI audit
      </Button>
    </form>
  );
}
