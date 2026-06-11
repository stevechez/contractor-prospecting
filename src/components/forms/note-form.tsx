import { createNoteAction } from "@/actions/notes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type NoteFormProps = {
  prospectId: string;
};

export function NoteForm({ prospectId }: NoteFormProps) {
  return (
    <form action={createNoteAction} className="space-y-4">
      <input type="hidden" name="prospect_id" value={prospectId} />

      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          name="title"
          placeholder="Owner pain point, website issue, follow-up angle..."
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="raw_text">Note *</Label>
        <Textarea
          id="raw_text"
          name="raw_text"
          required
          rows={5}
          placeholder="Write anything useful about this prospect..."
        />
      </div>

      <Button type="submit">Save note</Button>
    </form>
  );
}
