import { updateProspectAction } from "@/actions/prospects";
import { ProspectForm } from "@/components/forms/prospect-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { Prospect } from "@/types/prospect";

type EditProspectDialogProps = {
  prospect: Prospect;
};

export function EditProspectDialog({ prospect }: EditProspectDialogProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          Edit
        </Button>
      </DialogTrigger>

      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit prospect</DialogTitle>
          <DialogDescription>
            Update prospect details, status, priority, and contact information.
          </DialogDescription>
        </DialogHeader>

        <ProspectForm
          action={updateProspectAction}
          prospect={prospect}
          submitLabel="Save changes"
        />
      </DialogContent>
    </Dialog>
  );
}
