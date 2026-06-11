import { deleteAuditAction } from "@/actions/audits";
import { Button } from "@/components/ui/button";

type DeleteAuditButtonProps = {
  auditId: string;
  prospectId: string;
};

export function DeleteAuditButton({
  auditId,
  prospectId,
}: DeleteAuditButtonProps) {
  return (
    <form action={deleteAuditAction}>
      <input type="hidden" name="id" value={auditId} />
      <input type="hidden" name="prospect_id" value={prospectId} />

      <Button type="submit" variant="outline" size="sm">
        Delete
      </Button>
    </form>
  );
}
