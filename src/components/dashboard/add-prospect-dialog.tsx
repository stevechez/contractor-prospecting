import { createProspectAction } from "@/actions/prospects";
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

export function AddProspectDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Add prospect</Button>
      </DialogTrigger>

      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Add prospect</DialogTitle>
          <DialogDescription>
            Save a local contractor or business you want to research, audit, and
            contact.
          </DialogDescription>
        </DialogHeader>

        <ProspectForm
          action={createProspectAction}
          submitLabel="Create prospect"
        />
      </DialogContent>
    </Dialog>
  );
}
