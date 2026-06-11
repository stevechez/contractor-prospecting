import { createFollowupAction } from "@/actions/followups";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type FollowupFormProps = {
  prospectId: string;
};

export function FollowupForm({ prospectId }: FollowupFormProps) {
  return (
    <form action={createFollowupAction} className="space-y-4">
      <input type="hidden" name="prospect_id" value={prospectId} />

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="action_type">Action type</Label>
          <select
            id="action_type"
            name="action_type"
            defaultValue="call"
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="call">Call</option>
            <option value="email">Email</option>
            <option value="sms">SMS</option>
            <option value="voicemail">Voicemail</option>
            <option value="note">Note</option>
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="next_follow_up_at">Next follow-up</Label>
          <Input
            id="next_follow_up_at"
            name="next_follow_up_at"
            type="datetime-local"
          />
        </div>

        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="content">What happened?</Label>
          <Textarea
            id="content"
            name="content"
            rows={4}
            placeholder="Called owner. No answer. Left voicemail about quick website audit..."
          />
        </div>

        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="outcome">Outcome</Label>
          <Input
            id="outcome"
            name="outcome"
            placeholder="No answer, interested, booked call, asked to follow up Friday..."
          />
        </div>
      </div>

      <Button type="submit">Log follow-up</Button>
    </form>
  );
}
