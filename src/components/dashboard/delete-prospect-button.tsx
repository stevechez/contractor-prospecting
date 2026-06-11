import { deleteProspectAction } from "@/actions/prospects";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

type DeleteProspectButtonProps = {
  prospectId: string;
  companyName: string;
};

export function DeleteProspectButton({
  prospectId,
  companyName,
}: DeleteProspectButtonProps) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="destructive" size="sm">
          Delete
        </Button>
      </AlertDialogTrigger>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this prospect?</AlertDialogTitle>
          <AlertDialogDescription>
            This will permanently delete {companyName}. Related audits, notes,
            follow-ups, and generated assets will also be removed.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>

          <form action={deleteProspectAction}>
            <input type="hidden" name="id" value={prospectId} />
            <AlertDialogAction asChild>
              <button type="submit">Delete prospect</button>
            </AlertDialogAction>
          </form>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
