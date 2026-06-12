import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Clock3,
  Inbox,
  Mail,
  Phone,
  UserRound,
} from "lucide-react";
import { revalidatePath } from "next/cache";

type LeadRecoveryIntake = {
  id: string;
  business_name: string | null;
  contact_name: string | null;
  role: string | null;
  email: string | null;
  phone: string | null;
  service_area: string | null;
  top_services: string | null;
  website_url: string | null;
  google_business_profile_url: string | null;
  lead_sources: string[] | null;
  leads_per_week: string | null;
  missed_call_process: string | null;
  response_speed: string | null;
  lead_tracking_method: string | null;
  follows_up: string | null;
  follow_up_method: string | null;
  biggest_frustration: string | null;
  known_process_issues: string | null;
  status: string | null;
  prospect_id: string | null;
  created_at: string;
};

export default async function IntakesPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login");
  }

  const { data, error } = await supabase
    .from("lead_recovery_intakes")
    .select(
      `
      id,
      business_name,
      contact_name,
      role,
      email,
      phone,
      service_area,
      top_services,
      website_url,
      google_business_profile_url,
      lead_sources,
      leads_per_week,
      missed_call_process,
      response_speed,
      lead_tracking_method,
      follows_up,
      follow_up_method,
      biggest_frustration,
      known_process_issues,
      status,
      prospect_id,
      created_at
    `,
    )
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  const intakes = (data ?? []) as LeadRecoveryIntake[];
  console.log("INTAKES DATA", {
    count: intakes.length,
    error,
    sample: intakes[0],
  });

  const newCount = intakes.filter(
    (intake) => !intake.status || intake.status === "new",
  ).length;

  const reviewedCount = intakes.filter(
    (intake) => intake.status === "reviewed",
  ).length;

  const prospectCreatedCount = intakes.filter(
    (intake) => intake.status === "prospect_created" || intake.prospect_id,
  ).length;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 px-4 py-6 sm:px-6 md:px-8 md:py-8">
      <section className="rounded-3xl border bg-card p-6 text-card-foreground shadow-sm md:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">
              Lead Recovery
            </p>

            <h1 className="mt-3 text-3xl font-bold tracking-tight md:text-5xl">
              Intake requests
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground md:text-base">
              Review submitted Lead Recovery Audit requests, turn qualified
              businesses into prospects, and track which intakes still need
              attention.
            </p>
          </div>

          <Button asChild variant="outline">
            <Link href="/lead-recovery/intake" target="_blank">
              Open intake form
              <ArrowUpRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <IntakeMetricCard
          label="New"
          value={newCount}
          description="Needs first review"
          icon={Inbox}
        />
        <IntakeMetricCard
          label="Reviewed"
          value={reviewedCount}
          description="Looked at but not yet converted"
          icon={Clock3}
        />
        <IntakeMetricCard
          label="Prospects created"
          value={prospectCreatedCount}
          description="Already moved into the pipeline"
          icon={CheckCircle2}
        />
      </section>

      {intakes.length === 0 ? (
        <section className="rounded-3xl border border-dashed bg-card p-10 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border bg-background/60">
            <Inbox className="h-5 w-5 text-muted-foreground" />
          </div>

          <h2 className="mt-4 text-xl font-semibold">No intakes yet</h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            When someone submits the Lead Recovery intake form, their request
            will appear here.
          </p>
        </section>
      ) : (
        <section className="grid gap-4">
          {intakes.map((intake) => (
            <IntakeCard key={intake.id} intake={intake} />
          ))}
        </section>
      )}
    </div>
  );
}

function IntakeMetricCard({
  label,
  value,
  description,
  icon: Icon,
}: {
  label: string;
  value: number;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <section className="rounded-3xl border bg-card p-5 text-card-foreground shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="mt-3 text-4xl font-bold tracking-tight">{value}</p>
        </div>

        <div className="rounded-2xl border bg-background/60 p-3">
          <Icon className="h-5 w-5 text-muted-foreground" />
        </div>
      </div>

      <p className="mt-5 text-sm leading-6 text-muted-foreground">
        {description}
      </p>
    </section>
  );
}

function IntakeCard({ intake }: { intake: LeadRecoveryIntake }) {
  const status = intake.prospect_id
    ? "prospect_created"
    : (intake.status ?? "new");

  return (
    <section className="rounded-3xl border bg-card p-6 text-card-foreground shadow-sm">
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
        <div className="min-w-0 flex-1">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={status} />
                <p className="text-xs font-medium text-muted-foreground">
                  Submitted {formatDateTime(intake.created_at)}
                </p>
              </div>

              <h2 className="mt-3 text-2xl font-semibold tracking-tight">
                {intake.business_name || "Unnamed business"}
              </h2>

              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="h-4 w-4" />
                  {intake.top_services || "Unknown trade"}
                </span>

                {intake.service_area ? (
                  <span>{intake.service_area}</span>
                ) : null}
              </div>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <InfoPill
              icon={UserRound}
              label="Contact"
              value={intake.contact_name || "—"}
            />
            <InfoPill icon={Mail} label="Email" value={intake.email || "—"} />
            <InfoPill icon={Phone} label="Phone" value={intake.phone || "—"} />
            <InfoPill
              icon={Clock3}
              label="Response speed"
              value={intake.response_speed || "—"}
            />
          </div>

          <div className="mt-5 grid gap-4 lg:grid-cols-2">
            <DetailBlock
              label="Biggest lead problem"
              value={intake.biggest_frustration}
            />

            <DetailBlock
              label="Missed-call process"
              value={intake.missed_call_process}
            />

            <DetailBlock
              label="Lead sources"
              value={
                intake.lead_sources?.length
                  ? intake.lead_sources.join(", ")
                  : null
              }
            />

            <DetailBlock
              label="Tracking / follow-up"
              value={[
                intake.lead_tracking_method
                  ? `Tracking: ${intake.lead_tracking_method}`
                  : null,
                intake.follows_up ? `Follows up: ${intake.follows_up}` : null,
                intake.follow_up_method
                  ? `Method: ${intake.follow_up_method}`
                  : null,
              ]
                .filter(Boolean)
                .join("\n")}
            />

            {intake.known_process_issues ? (
              <DetailBlock
                label="Known process issues"
                value={intake.known_process_issues}
              />
            ) : null}

            <DetailBlock
              label="Links"
              value={[
                intake.website_url ? `Website: ${intake.website_url}` : null,
                intake.google_business_profile_url
                  ? `Google: ${intake.google_business_profile_url}`
                  : null,
              ]
                .filter(Boolean)
                .join("\n")}
            />
          </div>
        </div>

        <div className="flex shrink-0 flex-col gap-3 lg:w-[240px]">
          {intake.prospect_id ? (
            <Button asChild>
              <Link href={`/dashboard/prospects/${intake.prospect_id}`}>
                Open prospect
              </Link>
            </Button>
          ) : (
            <form action={createProspectFromIntake}>
              <input type="hidden" name="intakeId" value={intake.id} />
              <Button type="submit" className="w-full">
                Create prospect
              </Button>
            </form>
          )}

          {!intake.prospect_id && status !== "reviewed" ? (
            <form action={markIntakeReviewed}>
              <input type="hidden" name="intakeId" value={intake.id} />
              <Button type="submit" variant="outline" className="w-full">
                Mark reviewed
              </Button>
            </form>
          ) : null}

          <Button asChild variant="outline">
            <Link href="/dashboard/prospects">Prospect pipeline</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

function InfoPill({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border bg-background/50 p-4">
      <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </div>
      <p className="mt-2 break-words text-sm font-semibold">{value}</p>
    </div>
  );
}

function DetailBlock({
  label,
  value,
}: {
  label: string;
  value: string | null | undefined;
}) {
  return (
    <div className="rounded-2xl border bg-background/50 p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
        {label}
      </p>
      <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
        {value || "—"}
      </p>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const config =
    status === "prospect_created"
      ? {
          label: "Prospect Created",
          className:
            "border-emerald-300/70 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300",
        }
      : status === "reviewed"
        ? {
            label: "Reviewed",
            className:
              "border-blue-300/70 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/50 dark:text-blue-300",
          }
        : {
            label: "New",
            className:
              "border-amber-300/70 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300",
          };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold leading-none shadow-sm ${config.className}`}
    >
      {config.label}
    </span>
  );
}

async function markIntakeReviewed(formData: FormData) {
  "use server";

  const intakeId = String(formData.get("intakeId") ?? "");

  if (!intakeId) {
    return;
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login");
  }

  const { error } = await supabase
    .from("lead_recovery_intakes")
    .update({ status: "reviewed" })
    .eq("id", intakeId);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/dashboard/intakes");
}

async function createProspectFromIntake(formData: FormData) {
  "use server";

  const intakeId = String(formData.get("intakeId") ?? "");

  if (!intakeId) {
    return;
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login");
  }

  const { data: intakeData, error: intakeError } = await supabase
    .from("lead_recovery_intakes")
    .select("*")
    .eq("id", intakeId)
    .maybeSingle();

  if (intakeError) {
    throw new Error(intakeError.message);
  }

  if (!intakeData) {
    throw new Error("Intake not found.");
  }

  if (intakeData.prospect_id) {
    redirect(`/dashboard/prospects/${intakeData.prospect_id}`);
  }

  const notesSummary = buildNotesSummary(intakeData as LeadRecoveryIntake);

  const { data: prospectData, error: prospectError } = await supabase
    .from("prospects")
    .insert({
      user_id: user.id,
      company_name: intakeData.business_name || "Unnamed business",
      trade: intakeData.top_services || null,
      city: intakeData.service_area || null,
      website_url: intakeData.website_url || null,
      google_business_url: intakeData.google_business_profile_url || null,
      contact_name: intakeData.contact_name || null,
      phone: intakeData.phone || null,
      email: intakeData.email || null,
      status: "new",
      priority: "medium",
      notes_summary: notesSummary,
    })
    .select("id")
    .single();

  if (prospectError || !prospectData) {
    throw new Error(prospectError?.message ?? "Unable to create prospect.");
  }

  const { error: updateError } = await supabase
    .from("lead_recovery_intakes")
    .update({
      status: "prospect_created",
      prospect_id: prospectData.id,
    })
    .eq("id", intakeId);

  if (updateError) {
    throw new Error(updateError.message);
  }

  revalidatePath("/dashboard/intakes");
  revalidatePath("/dashboard/prospects");
  redirect(`/dashboard/prospects/${prospectData.id}`);
}

function buildNotesSummary(intake: LeadRecoveryIntake) {
  return [
    "Submitted Lead Recovery intake.",
    intake.biggest_frustration
      ? `Main issue: ${intake.biggest_frustration}`
      : null,
    intake.lead_sources?.length
      ? `Lead sources: ${intake.lead_sources.join(", ")}.`
      : null,
    intake.response_speed ? `Response speed: ${intake.response_speed}.` : null,
    intake.missed_call_process
      ? `Missed-call process: ${intake.missed_call_process}`
      : null,
    intake.lead_tracking_method
      ? `Lead tracking: ${intake.lead_tracking_method}.`
      : null,
    intake.follows_up ? `Follows up: ${intake.follows_up}.` : null,
    intake.known_process_issues
      ? `Known issues: ${intake.known_process_issues}`
      : null,
  ]
    .filter(Boolean)
    .join("\n\n");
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
