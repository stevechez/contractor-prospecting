import {
  prospectPriorities,
  prospectPriorityLabels,
  prospectStatuses,
  prospectStatusLabels,
  type Prospect,
} from "@/types/prospect";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type ProspectFormProps = {
  action: (formData: FormData) => void | Promise<void>;
  prospect?: Prospect;
  submitLabel?: string;
};

export function ProspectForm({
  action,
  prospect,
  submitLabel = "Save prospect",
}: ProspectFormProps) {
  return (
    <form action={action} className="space-y-4">
      {prospect ? <input type="hidden" name="id" value={prospect.id} /> : null}

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="company_name">Company name *</Label>
          <Input
            id="company_name"
            name="company_name"
            required
            defaultValue={prospect?.company_name ?? ""}
            placeholder="Mirelez Construction"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="trade">Trade</Label>
          <Input
            id="trade"
            name="trade"
            defaultValue={prospect?.trade ?? ""}
            placeholder="General Contractor"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="city">City</Label>
          <Input
            id="city"
            name="city"
            defaultValue={prospect?.city ?? ""}
            placeholder="Santa Cruz"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="website_url">Website URL</Label>
          <Input
            id="website_url"
            name="website_url"
            type="url"
            defaultValue={prospect?.website_url ?? ""}
            placeholder="https://example.com"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="google_business_url">Google Business URL</Label>
          <Input
            id="google_business_url"
            name="google_business_url"
            type="url"
            defaultValue={prospect?.google_business_url ?? ""}
            placeholder="https://maps.google.com/..."
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="contact_name">Contact name</Label>
          <Input
            id="contact_name"
            name="contact_name"
            defaultValue={prospect?.contact_name ?? ""}
            placeholder="Owner name"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone">Phone</Label>
          <Input
            id="phone"
            name="phone"
            defaultValue={prospect?.phone ?? ""}
            placeholder="(831) 555-1234"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            defaultValue={prospect?.email ?? ""}
            placeholder="owner@example.com"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="status">Status</Label>
          <select
            id="status"
            name="status"
            defaultValue={prospect?.status ?? "new"}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            {prospectStatuses.map((status) => (
              <option key={status} value={status}>
                {prospectStatusLabels[status]}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="priority">Priority</Label>
          <select
            id="priority"
            name="priority"
            defaultValue={prospect?.priority ?? "medium"}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            {prospectPriorities.map((priority) => (
              <option key={priority} value={priority}>
                {prospectPriorityLabels[priority]}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="notes_summary">Notes summary</Label>
          <Textarea
            id="notes_summary"
            name="notes_summary"
            defaultValue={prospect?.notes_summary ?? ""}
            placeholder="Quick context, pain points, or why this prospect matters..."
            rows={4}
          />
        </div>
      </div>

      <Button type="submit" className="w-full">
        {submitLabel}
      </Button>
    </form>
  );
}
