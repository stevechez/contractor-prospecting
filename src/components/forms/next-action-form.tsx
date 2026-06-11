import { createNextActionAction } from "@/actions/next-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type NextActionFormProps = {
  prospectId: string;
};

export function NextActionForm({ prospectId }: NextActionFormProps) {
  return (
    <form action={createNextActionAction} className="space-y-4">
      <input type="hidden" name="prospect_id" value={prospectId} />

      <div className="space-y-2">
        <Label htmlFor="title">Next action *</Label>
        <Input
          id="title"
          name="title"
          required
          placeholder="Call owner, send SMS, follow up Friday..."
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="due_at">Due date</Label>
        <Input id="due_at" name="due_at" type="datetime-local" />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Details</Label>
        <Textarea
          id="description"
          name="description"
          rows={4}
          placeholder="Add context for what to do next..."
        />
      </div>

      <Button type="submit" className="w-full">
        Add next action
      </Button>
    </form>
  );
}
