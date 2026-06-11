import { DeleteProspectButton } from "@/components/dashboard/delete-prospect-button";
import { EditProspectDialog } from "@/components/dashboard/edit-prospect-dialog";
import { ProspectPriorityBadge } from "@/components/dashboard/prospect-priority-badge";
import { ProspectStatusBadge } from "@/components/dashboard/prospect-status-badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Prospect } from "@/types/prospect";
import Link from "next/link";

type ProspectsTableProps = {
  prospects: Prospect[];
  hasFilters?: boolean;
};

export function ProspectsTable({
  prospects,
  hasFilters = false,
}: ProspectsTableProps) {
  if (prospects.length === 0) {
    return (
      <div className="rounded-lg border bg-background p-8 text-center">
        <h2 className="text-lg font-semibold">
          {hasFilters ? "No matching prospects" : "No prospects yet"}
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          {hasFilters
            ? "Try clearing your filters or searching for a different company, trade, city, or contact."
            : "Add your first contractor prospect. Start with a local business that has a weak website, no website, or poor follow-up."}
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border bg-background">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Company</TableHead>
            <TableHead>Trade</TableHead>
            <TableHead>City</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Priority</TableHead>
            <TableHead>Contact</TableHead>
            <TableHead className="w-[220px] text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {prospects.map((prospect) => (
            <TableRow key={prospect.id}>
              <TableCell>
                <div className="space-y-1">
                  <p className="font-medium">{prospect.company_name}</p>

                  {prospect.website_url ? (
                    <a
                      href={prospect.website_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-muted-foreground underline underline-offset-2"
                    >
                      Website
                    </a>
                  ) : (
                    <p className="text-xs text-muted-foreground">No website</p>
                  )}
                </div>
              </TableCell>

              <TableCell>{prospect.trade ?? "—"}</TableCell>
              <TableCell>{prospect.city ?? "—"}</TableCell>

              <TableCell>
                <ProspectStatusBadge status={prospect.status} />
              </TableCell>

              <TableCell>
                <ProspectPriorityBadge priority={prospect.priority} />
              </TableCell>

              <TableCell>
                <div className="space-y-1 text-sm">
                  <p>{prospect.contact_name ?? "—"}</p>
                  {prospect.phone ? (
                    <p className="text-xs text-muted-foreground">
                      {prospect.phone}
                    </p>
                  ) : null}
                  {prospect.email ? (
                    <p className="text-xs text-muted-foreground">
                      {prospect.email}
                    </p>
                  ) : null}
                </div>
              </TableCell>

              <TableCell>
                <div className="flex justify-end gap-2">
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/dashboard/prospects/${prospect.id}`}>
                      View
                    </Link>
                  </Button>

                  <EditProspectDialog prospect={prospect} />

                  <DeleteProspectButton
                    prospectId={prospect.id}
                    companyName={prospect.company_name}
                  />
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
