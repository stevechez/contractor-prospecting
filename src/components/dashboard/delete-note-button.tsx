import { deleteNoteAction } from "@/actions/notes";
import { Button } from "@/components/ui/button";

type DeleteNoteButtonProps = {
  noteId: string;
  prospectId: string;
};

export function DeleteNoteButton({
  noteId,
  prospectId,
}: DeleteNoteButtonProps) {
  return (
    <form action={deleteNoteAction}>
      <input type="hidden" name="id" value={noteId} />
      <input type="hidden" name="prospect_id" value={prospectId} />

      <Button type="submit" variant="outline" size="sm">
        Delete
      </Button>
    </form>
  );
}
