import { AddProspectDialog } from "@/components/dashboard/add-prospect-dialog";
import { ProspectsFilters } from "@/components/dashboard/prospects-filters";
import { ProspectsTable } from "@/components/dashboard/prospects-table";
import { createClient } from "@/lib/supabase/server";

import {
  prospectPriorities,
  prospectStatuses,
  type Prospect,
  type ProspectPriority,
  type ProspectStatus,
} from "@/types/prospect";
import { redirect } from "next/navigation";

type ProspectsPageProps = {
  searchParams: Promise<{
    q?: string;
    status?: string;
    priority?: string;
  }>;
};

function isValidStatus(value?: string): value is ProspectStatus {
  if (!value) {
    return false;
  }

  return prospectStatuses.includes(value as ProspectStatus);
}

function isValidPriority(value?: string): value is ProspectPriority {
  if (!value) {
    return false;
  }

  return prospectPriorities.includes(value as ProspectPriority);
}

export default async function ProspectsPage({
  searchParams,
}: ProspectsPageProps) {
  const params = await searchParams;

  const search = String(params.q ?? "").trim();
  const status = isValidStatus(params.status) ? params.status : "all";
  const priority = isValidPriority(params.priority) ? params.priority : "all";

  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login");
  }

  let query = supabase
    .from("prospects")
    .select(
      `
      id,
      user_id,
      company_name,
      trade,
      city,
      website_url,
      google_business_url,
      contact_name,
      phone,
      email,
      status,
      priority,
      notes_summary,
      created_at,
      updated_at
    `,
    )
    .eq("user_id", user.id);

  if (search) {
    const safeSearch = search.replace(/[%_]/g, "\\$&");

    query = query.or(
      [
        `company_name.ilike.%${safeSearch}%`,
        `trade.ilike.%${safeSearch}%`,
        `city.ilike.%${safeSearch}%`,
        `contact_name.ilike.%${safeSearch}%`,
        `phone.ilike.%${safeSearch}%`,
        `email.ilike.%${safeSearch}%`,
        `notes_summary.ilike.%${safeSearch}%`,
      ].join(","),
    );
  }

  if (status !== "all") {
    query = query.eq("status", status);
  }

  if (priority !== "all") {
    query = query.eq("priority", priority);
  }

  const { data, error } = await query.order("created_at", {
    ascending: false,
  });

  if (error) {
    throw new Error(error.message);
  }

  const prospects = (data ?? []) as Prospect[];

  const hasFilters =
    search.length > 0 || status !== "all" || priority !== "all";

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 px-4 py-8 md:px-8">
      <section className="rounded-3xl border bg-card p-6 text-card-foreground shadow-sm md:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">
              Prospect Pipeline
            </p>

            <h1 className="mt-3 text-3xl font-bold tracking-tight md:text-5xl">
              Contractor prospects
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground md:text-base">
              Track local contractors, audit opportunities, outreach status,
              report activity, and next actions from one focused pipeline.
            </p>
          </div>

          <AddProspectDialog />
        </div>
      </section>

      <section className="rounded-3xl border bg-card p-4 shadow-sm md:p-5">
        <ProspectsFilters search={search} status={status} priority={priority} />

        <div className="mt-4 rounded-2xl border bg-background/50 px-4 py-3 text-sm text-muted-foreground">
          Showing{" "}
          <span className="font-semibold text-foreground">
            {prospects.length}
          </span>{" "}
          {prospects.length === 1 ? "prospect" : "prospects"}
          {hasFilters ? " matching your filters" : ""}
        </div>
      </section>

      <ProspectsTable prospects={prospects} hasFilters={hasFilters} />
    </div>
  );
}
