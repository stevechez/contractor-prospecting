import { deleteFollowupAction } from "@/actions/followups";
import { Button } from "@/components/ui/button";

type DeleteFollowupButtonProps = {
  followupId: string;
  prospectId: string;
};

export function DeleteFollowupButton({
  followupId,
  prospectId,
}: DeleteFollowupButtonProps) {
  return (
    <form action={deleteFollowupAction}>
      <input type="hidden" name="id" value={followupId} />
      <input type="hidden" name="prospect_id" value={prospectId} />

      <Button type="submit" variant="outline" size="sm">
        Delete
      </Button>
    </form>
  );
}
