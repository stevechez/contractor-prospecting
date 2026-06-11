import { deleteGeneratedAssetAction } from "@/actions/generated-assets";
import { Button } from "@/components/ui/button";

type DeleteGeneratedAssetButtonProps = {
  assetId: string;
  prospectId: string;
};

export function DeleteGeneratedAssetButton({
  assetId,
  prospectId,
}: DeleteGeneratedAssetButtonProps) {
  return (
    <form action={deleteGeneratedAssetAction}>
      <input type="hidden" name="id" value={assetId} />
      <input type="hidden" name="prospect_id" value={prospectId} />

      <Button type="submit" variant="outline" size="sm">
        Delete
      </Button>
    </form>
  );
}
