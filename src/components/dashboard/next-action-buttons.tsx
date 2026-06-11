import {
  completeNextActionAction,
  deleteNextActionAction,
  reopenNextActionAction,
} from "@/actions/next-actions";
import { Button } from "@/components/ui/button";

type NextActionButtonsProps = {
  actionId: string;
  prospectId: string;
  isComplete: boolean;
};

export function NextActionButtons({
  actionId,
  prospectId,
  isComplete,
}: NextActionButtonsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <form
        action={isComplete ? reopenNextActionAction : completeNextActionAction}
      >
        <input type="hidden" name="id" value={actionId} />
        <input type="hidden" name="prospect_id" value={prospectId} />

        <Button type="submit" variant="outline" size="sm">
          {isComplete ? "Reopen" : "Complete"}
        </Button>
      </form>

      <form action={deleteNextActionAction}>
        <input type="hidden" name="id" value={actionId} />
        <input type="hidden" name="prospect_id" value={prospectId} />

        <Button type="submit" variant="outline" size="sm">
          Delete
        </Button>
      </form>
    </div>
  );
}
