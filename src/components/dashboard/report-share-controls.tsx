import {
  createReportShareAction,
  revokeReportShareAction,
} from "@/actions/report-shares";
import { CopyShareLinkButton } from "@/components/dashboard/copy-share-link-button";
import { Button } from "@/components/ui/button";

type ReportShareControlsProps = {
  prospectId: string;
  activeShare:
    | {
        id: string;
        token: string;
        created_at: string;
        report_share_views?:
          | {
              id: string;
              viewed_at: string;
            }[]
          | null;
      }
    | null
    | undefined;
};

export function ReportShareControls({
  prospectId,
  activeShare,
}: ReportShareControlsProps) {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
    "http://localhost:3000";

  const publicUrl = activeShare
    ? `${baseUrl}/report/${activeShare.token}`
    : null;

  const views = activeShare?.report_share_views ?? [];
  const viewCount = views.length;

  const lastViewedAt =
    views.length > 0
      ? [...views].sort(
          (a, b) =>
            new Date(b.viewed_at).getTime() - new Date(a.viewed_at).getTime(),
        )[0]?.viewed_at
      : null;

  return (
    <section className="rounded-2xl border bg-background p-6 shadow-sm">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-semibold">Public Share Link</h2>

          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Create a private client report link. Anyone with the link can view
            the report, so only share it when the preview is ready.
          </p>

          {publicUrl ? (
            <div className="mt-4 rounded-lg border bg-muted/40 p-3">
              <p className="break-all font-mono text-xs text-muted-foreground">
                {publicUrl}
              </p>
            </div>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">
              No public link has been created yet.
            </p>
          )}

          {activeShare ? (
            <div className="mt-4 grid gap-3 text-sm md:grid-cols-3">
              <div className="rounded-lg border bg-muted/30 p-3">
                <p className="text-xs text-muted-foreground">Created</p>
                <p className="mt-1 font-medium">
                  {formatDateTime(activeShare.created_at)}
                </p>
              </div>

              <div className="rounded-lg border bg-muted/30 p-3">
                <p className="text-xs text-muted-foreground">Total views</p>
                <p className="mt-1 font-medium">{viewCount}</p>
              </div>

              <div className="rounded-lg border bg-muted/30 p-3">
                <p className="text-xs text-muted-foreground">Last viewed</p>
                <p className="mt-1 font-medium">
                  {lastViewedAt
                    ? formatDateTime(lastViewedAt)
                    : "Not viewed yet"}
                </p>
              </div>
            </div>
          ) : null}
        </div>

        <div className="flex shrink-0 flex-wrap gap-2">
          {activeShare && publicUrl ? (
            <>
              <CopyShareLinkButton url={publicUrl} />

              <form action={revokeReportShareAction}>
                <input type="hidden" name="share_id" value={activeShare.id} />
                <input type="hidden" name="prospect_id" value={prospectId} />

                <Button type="submit" variant="outline" size="sm">
                  Revoke link
                </Button>
              </form>
            </>
          ) : (
            <form action={createReportShareAction}>
              <input type="hidden" name="prospect_id" value={prospectId} />

              <Button type="submit" size="sm">
                Create public link
              </Button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}
