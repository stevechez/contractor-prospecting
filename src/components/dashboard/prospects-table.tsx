import { DeleteProspectButton } from "@/components/dashboard/delete-prospect-button";
import { EditProspectDialog } from "@/components/dashboard/edit-prospect-dialog";
import { ProspectPriorityBadge } from "@/components/dashboard/prospect-priority-badge";
import { ProspectStatusBadge } from "@/components/dashboard/prospect-status-badge";
import { Button } from "@/components/ui/button";
import type { Prospect } from "@/types/prospect";
import { EmptyState } from "@/components/dashboard/empty-state";
import {
  ArrowUpRight,
  Building2,
  Globe2,
  Mail,
  MapPin,
  Phone,
  Search,
} from "lucide-react";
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
      <EmptyState
        title={hasFilters ? "No matching prospects" : "No prospects yet"}
        description={
          hasFilters
            ? "Try clearing your filters or searching for a different company, trade, city, or contact."
            : "Add your first contractor prospect. Start with a local business that has a weak website, no website, or poor follow-up."
        }
      />
    );
  }

  return (
    <section className="grid gap-4">
      {prospects.map((prospect) => (
        <ProspectCard key={prospect.id} prospect={prospect} />
      ))}
    </section>
  );
}

function ProspectCard({ prospect }: { prospect: Prospect }) {
  return (
    <section className="group rounded-3xl border bg-card p-6 text-card-foreground shadow-sm transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
      <div className="flex flex-col justify-between gap-6 xl:flex-row xl:items-start">
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                Prospect
              </p>

              <Link
                href={`/dashboard/prospects/${prospect.id}`}
                className="mt-2 inline-flex max-w-full items-start gap-2 text-2xl font-semibold tracking-tight transition hover:text-primary"
              >
                <span className="break-words">{prospect.company_name}</span>
                <ArrowUpRight className="h-5 w-5 shrink-0 text-muted-foreground opacity-0 transition group-hover:opacity-100" />
              </Link>

              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="h-4 w-4" />
                  {prospect.trade ?? "Unknown trade"}
                </span>

                {prospect.city ? (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4" />
                    {prospect.city}
                  </span>
                ) : null}

                {prospect.website_url ? (
                  <a
                    href={prospect.website_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 underline underline-offset-4 transition hover:text-foreground"
                  >
                    <Globe2 className="h-4 w-4" />
                    Website
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-1.5">
                    <Globe2 className="h-4 w-4" />
                    No website
                  </span>
                )}
              </div>
            </div>

            <div className="hidden shrink-0 rounded-2xl border bg-background/50 px-4 py-3 text-right md:block">
              <p className="text-xs font-medium text-muted-foreground">
                Updated
              </p>
              <p className="mt-1 text-sm font-semibold">
                {formatDate(prospect.updated_at)}
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <ProspectStatusBadge status={prospect.status} />
            <ProspectPriorityBadge priority={prospect.priority} />
          </div>

          {prospect.notes_summary ? (
            <p className="mt-5 line-clamp-2 text-sm leading-6 text-muted-foreground">
              {prospect.notes_summary}
            </p>
          ) : (
            <p className="mt-5 text-sm leading-6 text-muted-foreground">
              No summary yet. Open the prospect to add context, audits, outreach
              assets, follow-ups, and next actions.
            </p>
          )}

          <div className="mt-5 flex flex-wrap gap-3 text-sm text-muted-foreground">
            {prospect.contact_name ? (
              <span className="inline-flex items-center rounded-full border bg-background/50 px-3 py-1.5">
                {prospect.contact_name}
              </span>
            ) : null}

            {prospect.phone ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border bg-background/50 px-3 py-1.5">
                <Phone className="h-3.5 w-3.5" />
                {prospect.phone}
              </span>
            ) : null}

            {prospect.email ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border bg-background/50 px-3 py-1.5">
                <Mail className="h-3.5 w-3.5" />
                {prospect.email}
              </span>
            ) : null}
          </div>
        </div>

        <div className="flex shrink-0 flex-col gap-3 xl:min-w-[260px]">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
            <InfoStat label="Created" value={formatDate(prospect.created_at)} />
            <InfoStat label="Updated" value={formatDate(prospect.updated_at)} />
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:justify-start xl:justify-end">
            <Button asChild variant="outline" size="sm">
              <Link href={`/dashboard/prospects/${prospect.id}`}>View</Link>
            </Button>

            <EditProspectDialog prospect={prospect} />

            <DeleteProspectButton
              prospectId={prospect.id}
              companyName={prospect.company_name}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function InfoStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border bg-background/50 p-4">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm font-semibold">{value}</p>
    </div>
  );
}

function formatDate(value: string | null | undefined) {
  if (!value) return "—";

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}
