import { updateFollowupOutcomeAction } from "@/actions/followups";
import { Button } from "@/components/ui/button";

type UpdateFollowupOutcomeFormProps = {
  followupId: string;
  prospectId: string;
  defaultContent: string | null;
  defaultOutcome: string | null;
  defaultNextFollowUpAt: string | null;
};

const OUTCOME_OPTIONS = [
  "Draft",
  "Sent",
  "No response",
  "Replied",
  "Call booked",
  "Not interested",
  "Won",
  "Lost",
];

export function UpdateFollowupOutcomeForm({
  followupId,
  prospectId,
  defaultContent,
  defaultOutcome,
  defaultNextFollowUpAt,
}: UpdateFollowupOutcomeFormProps) {
  return (
    <form
      action={updateFollowupOutcomeAction}
      className="space-y-4 rounded-lg border bg-muted/20 p-4"
    >
      <input type="hidden" name="followup_id" value={followupId} />
      <input type="hidden" name="prospect_id" value={prospectId} />

      <div className="space-y-2">
        <label
          htmlFor={`outcome-${followupId}`}
          className="text-sm font-medium"
        >
          Outcome
        </label>

        <select
          id={`outcome-${followupId}`}
          name="outcome"
          defaultValue={defaultOutcome || "Draft"}
          className="w-full rounded-md border bg-background px-3 py-2 text-sm"
        >
          {OUTCOME_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <label
          htmlFor={`next-follow-up-${followupId}`}
          className="text-sm font-medium"
        >
          Next follow-up date
        </label>

        <input
          id={`next-follow-up-${followupId}`}
          name="next_follow_up_at"
          type="datetime-local"
          defaultValue={formatDateTimeLocal(defaultNextFollowUpAt)}
          className="w-full rounded-md border bg-background px-3 py-2 text-sm"
        />

        <p className="text-xs text-muted-foreground">
          This date will also be used as the due date if you create a next
          action.
        </p>
      </div>

      <label className="flex items-start gap-3 rounded-lg border bg-background p-3 text-sm">
        <input
          type="checkbox"
          name="create_next_action"
          className="mt-1"
          defaultChecked={false}
        />

        <span>
          <span className="font-medium">
            Create next action from this outcome
          </span>
          <span className="mt-1 block text-xs text-muted-foreground">
            Adds a task to the Next Actions tab and dashboard based on the
            selected outcome.
          </span>
        </span>
      </label>

      <Button type="submit" size="sm">
        Update follow-up
      </Button>

      <div className="space-y-2">
        <label
          htmlFor={`next-follow-up-${followupId}`}
          className="text-sm font-medium"
        >
          Next follow-up date
        </label>

        <input
          id={`next-follow-up-${followupId}`}
          name="next_follow_up_at"
          type="datetime-local"
          defaultValue={formatDateTimeLocal(defaultNextFollowUpAt)}
          className="w-full rounded-md border bg-background px-3 py-2 text-sm"
        />
      </div>

      <Button type="submit" size="sm">
        Update follow-up / create action
      </Button>
    </form>
  );
}

function formatDateTimeLocal(value: string | null) {
  if (!value) {
    return "";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const offset = date.getTimezoneOffset();
  const localDate = new Date(date.getTime() - offset * 60 * 1000);

  return localDate.toISOString().slice(0, 16);
}
