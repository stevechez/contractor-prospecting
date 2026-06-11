import { DeleteAuditButton } from "@/components/dashboard/delete-audit-button";
import { DeleteFollowupButton } from "@/components/dashboard/delete-followup-button";
import { DeleteNoteButton } from "@/components/dashboard/delete-note-button";
import { EditProspectDialog } from "@/components/dashboard/edit-prospect-dialog";
import { ProspectPriorityBadge } from "@/components/dashboard/prospect-priority-badge";
import { ProspectStatusBadge } from "@/components/dashboard/prospect-status-badge";
import { AuditForm } from "@/components/forms/audit-form";
import { FollowupForm } from "@/components/forms/followup-form";
import { NoteForm } from "@/components/forms/note-form";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { createClient } from "@/lib/supabase/server";
import type { Prospect } from "@/types/prospect";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { GenerateAIAuditButton } from "@/components/dashboard/generate-ai-audit-button";
import { GenerateOutreachAssetsButton } from "@/components/dashboard/generate-outreach-assets-button";
import { CopyAssetButton } from "@/components/dashboard/copy-asset-button";
import { DeleteGeneratedAssetButton } from "@/components/dashboard/delete-generated-asset-button";
import { NextActionButtons } from "@/components/dashboard/next-action-buttons";
import { NextActionForm } from "@/components/forms/next-action-form";
import { SuggestNextActionButton } from "@/components/dashboard/suggest-next-action-button";
import { GenerateLandingPageButton } from "@/components/dashboard/generate-landing-page-button";
import { GenerateReportFollowUpButton } from "@/components/dashboard/generate-report-follow-up-button";
import { ReportShareControls } from "@/components/dashboard/report-share-controls";
import { UpdateFollowupOutcomeForm } from "@/components/dashboard/update-followup-outcome-form";

type ProspectDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

type NextAction = {
  id: string;
  prospect_id: string;
  title: string;
  description: string | null;
  due_at: string | null;
  is_complete: boolean;
  completed_at: string | null;
  created_at: string;
};

type ActiveShare = {
  id: string;
  token: string;
  created_at: string;
  report_share_views:
    | {
        id: string;
        viewed_at: string;
      }[]
    | null;
};

type ProspectHealth = {
  score: number;
  reasons: string[];
  reportViewCount: number;
  openNextActionCount: number;
  overdueNextActionCount: number;
  lastReportViewedAt: string | null;
  recommendedMove: string;
};

type Audit = {
  id: string;
  prospect_id: string;
  website_url: string | null;
  overall_score: number | null;
  website_quality: string | null;
  trust_issues: string | null;
  conversion_issues: string | null;
  missed_opportunities: string | null;
  suggested_offer_angle: string | null;
  recommended_next_step: string | null;
  created_at: string;
};

type GeneratedAsset = {
  id: string;
  asset_type: string;
  title: string | null;
  content: string;
  created_at: string;
};

type Followup = {
  id: string;
  action_type: string;
  content: string | null;
  outcome: string | null;
  next_follow_up_at: string | null;
  created_at: string;
};

type Note = {
  id: string;
  title: string | null;
  raw_text: string;
  created_at: string;
};
type ActivityItem = {
  id: string;
  type: "audit" | "asset" | "followup" | "note" | "next_action";
  title: string;
  description: string;
  created_at: string;
  meta?: string;
};

export default async function ProspectDetailPage({
  params,
}: ProspectDetailPageProps) {
  const { id } = await params;

  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login");
  }

  const { data: prospectData, error: prospectError } = await supabase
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
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (prospectError || !prospectData) {
    notFound();
  }

  const prospect = prospectData as Prospect;

  const [
    auditsResult,
    assetsResult,
    followupsResult,
    notesResult,
    nextActionsResult,
    activeShareResult,
  ] = await Promise.all([
    supabase
      .from("audits")
      .select(
        `
      id,
      prospect_id,
      website_url,
      overall_score,
      website_quality,
      trust_issues,
      conversion_issues,
      missed_opportunities,
      suggested_offer_angle,
      recommended_next_step,
      created_at
    `,
      )
      .eq("prospect_id", prospect.id)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),

    supabase
      .from("generated_assets")
      .select(
        `
      id,
      asset_type,
      title,
      content,
      created_at
    `,
      )
      .eq("prospect_id", prospect.id)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),

    supabase
      .from("followups")
      .select(
        `
      id,
      action_type,
      content,
      outcome,
      next_follow_up_at,
      created_at
    `,
      )
      .eq("prospect_id", prospect.id)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),

    supabase
      .from("notes")
      .select(
        `
      id,
      title,
      raw_text,
      created_at
    `,
      )
      .eq("prospect_id", prospect.id)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),

    supabase
      .from("next_actions")
      .select(
        `
      id,
      prospect_id,
      title,
      description,
      due_at,
      is_complete,
      completed_at,
      created_at
    `,
      )
      .eq("prospect_id", prospect.id)
      .eq("user_id", user.id)
      .order("is_complete", { ascending: true })
      .order("due_at", { ascending: true, nullsFirst: false })
      .order("created_at", { ascending: false }),

    supabase
      .from("report_shares")
      .select(
        `
    id,
    token,
    created_at,
    report_share_views (
      id,
      viewed_at
    )
  `,
      )
      .eq("prospect_id", prospect.id)
      .eq("user_id", user.id)
      .eq("is_active", true)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  if (auditsResult.error) {
    throw new Error(auditsResult.error.message);
  }

  if (assetsResult.error) {
    throw new Error(assetsResult.error.message);
  }

  if (followupsResult.error) {
    throw new Error(followupsResult.error.message);
  }

  if (notesResult.error) {
    throw new Error(notesResult.error.message);
  }

  if (nextActionsResult.error) {
    throw new Error(nextActionsResult.error.message);
  }

  if (activeShareResult.error) {
    throw new Error(activeShareResult.error.message);
  }

  const audits = (auditsResult.data ?? []) as Audit[];
  const assets = (assetsResult.data ?? []) as GeneratedAsset[];
  const followups = (followupsResult.data ?? []) as Followup[];
  const notes = (notesResult.data ?? []) as Note[];
  const nextActions = (nextActionsResult.data ?? []) as NextAction[];
  const activeShare = activeShareResult.data as ActiveShare | null;
  const prospectHealth = calculateProspectHealth({
    prospect,
    nextActions,
    activeShare,
    followups,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
        <div className="space-y-3">
          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard/prospects">← Back to prospects</Link>
          </Button>

          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              {prospect.company_name}
            </h1>
            <p className="text-muted-foreground">
              {prospect.trade ?? "Unknown trade"}
              {prospect.city ? ` • ${prospect.city}` : ""}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <ProspectStatusBadge status={prospect.status} />
            <ProspectPriorityBadge priority={prospect.priority} />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link href={`/dashboard/prospects/${prospect.id}/preview`}>
              Preview report
            </Link>
          </Button>

          <EditProspectDialog prospect={prospect} />
        </div>
      </div>

      {/* return (
    <section className="rounded-lg border bg-background p-6">
      <div className="grid gap-6 lg:grid-cols-[180px_1fr_260px] lg:items-start">
        <div className="rounded-xl border bg-muted/30 p-5 text-center">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">
            Lead Health
          </p>
          <p className="mt-2 text-4xl font-bold">{health.score}</p>
          <p className="mt-1 text-sm font-medium">{scoreLabel}</p>
        </div>

        <div>
          <h2 className="text-lg font-semibold">Recommended Next Move</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {health.recommendedMove}
          </p>

          {health.reasons.length > 0 ? (
            <div className="mt-4 flex flex-wrap gap-2">
              {health.reasons.slice(0, 5).map((reason) => (
                <span
                  key={reason}
                  className="rounded-full border bg-muted/40 px-2.5 py-1 text-xs text-muted-foreground"
                >
                  {reason}
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">
              No strong buying signals yet.
            </p>
          )}
        </div>

        <div className="grid gap-3 text-sm">
          <HealthStat
            label="Report views"
            value={String(health.reportViewCount)}
          />
          <HealthStat
            label="Open actions"
            value={String(health.openNextActionCount)}
          />
          <HealthStat
            label="Overdue actions"
            value={String(health.overdueNextActionCount)}
          />
          <HealthStat
            label="Last viewed"
            value={
              health.lastReportViewedAt
                ? formatDateTime(health.lastReportViewedAt)
                : "Not viewed yet"
            }
          />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        <Button asChild variant="outline" size="sm">
  <Link href={`/dashboard/prospects/${prospect.id}?tab=report`}>
    Report tab
  </Link>
</Button>

        <Button asChild variant="outline" size="sm">
          <Link href={`/dashboard/prospects/${prospect.id}/compose`}>
            Compose message
          </Link>
        </Button>

        <Button asChild variant="outline" size="sm">
          <Link href={`/dashboard/prospects/${prospect.id}/preview`}>
            Preview report
          </Link>
        </Button>
      </div>
    </section>
  );
} */}

      <ProspectHealthCard prospect={prospect} health={prospectHealth} />

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 lg:grid-cols-8">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
          <TabsTrigger value="next-actions">Next Actions</TabsTrigger>
          <TabsTrigger value="report">Report</TabsTrigger>
          <TabsTrigger value="audit">Audit</TabsTrigger>
          <TabsTrigger value="assets">Assets</TabsTrigger>
          <TabsTrigger value="followups">Follow-ups</TabsTrigger>
          <TabsTrigger value="notes">Notes</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <OverviewTab prospect={prospect} />
        </TabsContent>

        <TabsContent value="activity">
          <ActivityTab
            audits={audits}
            assets={assets}
            followups={followups}
            notes={notes}
            nextActions={nextActions}
          />
        </TabsContent>

        <TabsContent value="next-actions">
          <NextActionsTab nextActions={nextActions} prospect={prospect} />
        </TabsContent>

        <TabsContent value="report">
          <ReportTab prospect={prospect} activeShare={activeShare} />
        </TabsContent>

        <TabsContent value="audit">
          <AuditTab audits={audits} prospect={prospect} />
        </TabsContent>

        <TabsContent value="assets">
          <AssetsTab assets={assets} prospectId={prospect.id} />
        </TabsContent>

        <TabsContent value="followups">
          <FollowupsTab followups={followups} prospectId={prospect.id} />
        </TabsContent>

        <TabsContent value="notes">
          <NotesTab notes={notes} prospect={prospect} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ProspectHealthCard({
  prospect,
  health,
}: {
  prospect: Prospect;
  health: ProspectHealth;
}) {
  const scoreLabel =
    health.score >= 70
      ? "Hot"
      : health.score >= 40
        ? "Warm"
        : health.score > 0
          ? "Developing"
          : "Cold";

  return (
    <section className="rounded-lg border bg-background p-6">
      <div className="grid gap-6 lg:grid-cols-[180px_1fr_260px] lg:items-start">
        <div className="rounded-xl border bg-muted/30 p-5 text-center">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">
            Lead Health
          </p>
          <p className="mt-2 text-4xl font-bold">{health.score}</p>
          <p className="mt-1 text-sm font-medium">{scoreLabel}</p>
        </div>

        <div>
          <h2 className="text-lg font-semibold">Recommended Next Move</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {health.recommendedMove}
          </p>

          {health.reasons.length > 0 ? (
            <div className="mt-4 flex flex-wrap gap-2">
              {health.reasons.slice(0, 5).map((reason) => (
                <span
                  key={reason}
                  className="rounded-full border bg-muted/40 px-2.5 py-1 text-xs text-muted-foreground"
                >
                  {reason}
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">
              No strong buying signals yet.
            </p>
          )}
        </div>

        <div className="grid gap-3 text-sm">
          <HealthStat
            label="Report views"
            value={String(health.reportViewCount)}
          />
          <HealthStat
            label="Open actions"
            value={String(health.openNextActionCount)}
          />
          <HealthStat
            label="Overdue actions"
            value={String(health.overdueNextActionCount)}
          />
          <HealthStat
            label="Last viewed"
            value={
              health.lastReportViewedAt
                ? formatDateTime(health.lastReportViewedAt)
                : "Not viewed yet"
            }
          />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        <Button asChild variant="outline" size="sm">
          <Link href={`/dashboard/prospects/${prospect.id}/compose`}>
            Compose message
          </Link>
        </Button>

        <Button asChild variant="outline" size="sm">
          <Link href={`/dashboard/prospects/${prospect.id}/preview`}>
            Preview report
          </Link>
        </Button>
      </div>
    </section>
  );
}

function OverviewTab({ prospect }: { prospect: Prospect }) {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <section className="rounded-lg border bg-background p-6 lg:col-span-2">
        <h2 className="text-lg font-semibold">Business Overview</h2>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <InfoItem label="Company" value={prospect.company_name} />
          <InfoItem label="Trade" value={prospect.trade} />
          <InfoItem label="City" value={prospect.city} />
          <InfoItem label="Contact" value={prospect.contact_name} />
          <InfoItem label="Phone" value={prospect.phone} />
          <InfoItem label="Email" value={prospect.email} />

          <LinkItem label="Website" href={prospect.website_url} />
          <LinkItem
            label="Google Business"
            href={prospect.google_business_url}
          />
        </div>
      </section>

      <section className="rounded-lg border bg-background p-6">
        <h2 className="text-lg font-semibold">Quick Context</h2>

        {prospect.notes_summary ? (
          <p className="mt-3 whitespace-pre-wrap text-sm text-muted-foreground">
            {prospect.notes_summary}
          </p>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">
            No quick context yet. Add a short summary from the edit button.
          </p>
        )}
      </section>
    </div>
  );
}

function ActivityTab({
  audits,
  assets,
  followups,
  notes,
  nextActions,
}: {
  audits: Audit[];
  assets: GeneratedAsset[];
  followups: Followup[];
  notes: Note[];
  nextActions: NextAction[];
}) {
  const activityItems: ActivityItem[] = [
    ...audits.map((audit) => ({
      id: audit.id,
      type: "audit" as const,
      title: "Website audit created",
      description:
        audit.recommended_next_step ||
        audit.suggested_offer_angle ||
        "Audit saved for this prospect.",
      created_at: audit.created_at,
      meta:
        audit.overall_score !== null && audit.overall_score !== undefined
          ? `Score: ${audit.overall_score}`
          : undefined,
    })),

    ...assets.map((asset) => ({
      id: asset.id,
      type: "asset" as const,
      title: asset.title ?? formatAssetType(asset.asset_type),
      description: asset.content,
      created_at: asset.created_at,
      meta: formatAssetType(asset.asset_type),
    })),

    ...followups.map((followup) => ({
      id: followup.id,
      type: "followup" as const,
      title:
        followup.action_type === "draft"
          ? "Follow-up draft saved"
          : `${formatAssetType(followup.action_type)} logged`,
      description:
        followup.outcome || followup.content || "Follow-up activity logged.",
      created_at: followup.created_at,
      meta: followup.next_follow_up_at
        ? `Next: ${formatDateTime(followup.next_follow_up_at)}`
        : undefined,
    })),

    ...nextActions.map((action) => ({
      id: action.id,
      type: "next_action" as const,
      title: action.is_complete
        ? `Completed: ${action.title}`
        : `Next action: ${action.title}`,
      description: action.description || "Next action created.",
      created_at: action.completed_at ?? action.created_at,
      meta: action.due_at ? `Due: ${formatDateTime(action.due_at)}` : undefined,
    })),

    ...notes.map((note) => ({
      id: note.id,
      type: "note" as const,
      title: note.title ?? "Note added",
      description: note.raw_text,
      created_at: note.created_at,
      meta: "Note",
    })),
  ].sort(
    (a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );

  if (activityItems.length === 0) {
    return (
      <EmptySection
        title="No activity yet"
        description="Generate an audit, create outreach assets, log a follow-up, or add a note to start building this prospect history."
      />
    );
  }

  return (
    <section className="rounded-lg border bg-background p-6">
      <div>
        <h2 className="text-lg font-semibold">Activity Timeline</h2>
        <p className="text-sm text-muted-foreground">
          Everything that has happened with this prospect, newest first.
        </p>
      </div>

      <div className="mt-6 space-y-4">
        {activityItems.map((item) => (
          <ActivityCard key={`${item.type}-${item.id}`} item={item} />
        ))}
      </div>
    </section>
  );
}

function NextActionsTab({
  nextActions,
  prospect,
}: {
  nextActions: NextAction[];
  prospect: Prospect;
}) {
  const openActions = nextActions.filter((action) => !action.is_complete);
  const completedActions = nextActions.filter((action) => action.is_complete);

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <section className="rounded-lg border bg-background p-6 lg:col-span-1">
        <h2 className="text-lg font-semibold">Add Next Action</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Create a clear next step for this prospect.
        </p>

        <div className="mt-6 space-y-6">
          <SuggestNextActionButton prospectId={prospect.id} />

          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs text-muted-foreground">
              or add manually
            </span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <NextActionForm prospectId={prospect.id} />
        </div>
      </section>

      <section className="space-y-6 lg:col-span-2">
        <div className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold">Open Actions</h2>
            <p className="text-sm text-muted-foreground">
              What needs to happen next.
            </p>
          </div>

          {openActions.length === 0 ? (
            <EmptySection
              title="No open next actions"
              description="Add a next action to make sure this prospect does not stall."
            />
          ) : (
            openActions.map((action) => (
              <NextActionCard
                key={action.id}
                action={action}
                prospectId={prospect.id}
              />
            ))
          )}
        </div>

        {completedActions.length > 0 ? (
          <div className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold">Completed Actions</h2>
              <p className="text-sm text-muted-foreground">
                Actions you already handled.
              </p>
            </div>

            {completedActions.map((action) => (
              <NextActionCard
                key={action.id}
                action={action}
                prospectId={prospect.id}
              />
            ))}
          </div>
        ) : null}
      </section>
    </div>
  );
}

function NextActionCard({
  action,
  prospectId,
}: {
  action: NextAction;
  prospectId: string;
}) {
  const isOverdue =
    action.due_at &&
    !action.is_complete &&
    new Date(action.due_at).getTime() < Date.now();

  return (
    <section
      className={
        isOverdue
          ? "rounded-lg border border-destructive/30 bg-destructive/5 p-6"
          : "rounded-lg border bg-background p-6"
      }
    >
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-start">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold">{action.title}</h3>

            {action.is_complete ? (
              <span className="rounded-full border px-2 py-0.5 text-xs text-muted-foreground">
                Complete
              </span>
            ) : isOverdue ? (
              <span className="rounded-full border border-destructive/30 bg-destructive/10 px-2 py-0.5 text-xs text-destructive">
                Overdue
              </span>
            ) : (
              <span className="rounded-full border px-2 py-0.5 text-xs text-muted-foreground">
                Open
              </span>
            )}
          </div>

          <p className="mt-1 text-xs text-muted-foreground">
            Created {formatDateTime(action.created_at)}
          </p>

          {action.due_at ? (
            <p className="mt-1 text-sm text-muted-foreground">
              Due: {formatDateTime(action.due_at)}
            </p>
          ) : null}

          {action.completed_at ? (
            <p className="mt-1 text-sm text-muted-foreground">
              Completed: {formatDateTime(action.completed_at)}
            </p>
          ) : null}
        </div>

        <NextActionButtons
          actionId={action.id}
          prospectId={prospectId}
          isComplete={action.is_complete}
        />
      </div>

      {action.description ? (
        <p className="mt-4 whitespace-pre-wrap text-sm text-muted-foreground">
          {action.description}
        </p>
      ) : null}
    </section>
  );
}

function ReportTab({
  prospect,
  activeShare,
}: {
  prospect: Prospect;
  activeShare: ActiveShare | null;
}) {
  const views = activeShare?.report_share_views ?? [];

  const sortedViews = [...views].sort(
    (a, b) => new Date(b.viewed_at).getTime() - new Date(a.viewed_at).getTime(),
  );

  const lastViewedAt = sortedViews[0]?.viewed_at ?? null;

  return (
    <div className="space-y-6">
      <ReportShareControls prospectId={prospect.id} activeShare={activeShare} />

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-lg border bg-background p-6">
          <p className="text-sm text-muted-foreground">Total views</p>
          <p className="mt-2 text-3xl font-bold">{views.length}</p>
        </div>

        <div className="rounded-lg border bg-background p-6">
          <p className="text-sm text-muted-foreground">Last viewed</p>
          <p className="mt-2 text-lg font-semibold">
            {lastViewedAt ? formatDateTime(lastViewedAt) : "Not viewed yet"}
          </p>
        </div>

        <div className="rounded-lg border bg-background p-6">
          <p className="text-sm text-muted-foreground">Share status</p>
          <p className="mt-2 text-lg font-semibold">
            {activeShare ? "Active link" : "No active link"}
          </p>
        </div>
      </section>

      <section className="rounded-lg border bg-background p-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h2 className="text-lg font-semibold">Report Actions</h2>
            <p className="text-sm text-muted-foreground">
              Preview the report or generate a follow-up based on report views.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link href={`/dashboard/prospects/${prospect.id}/preview`}>
                Preview report
              </Link>
            </Button>

            <GenerateReportFollowUpButton prospectId={prospect.id} />
          </div>
        </div>
      </section>

      <section className="rounded-lg border bg-background p-6">
        <h2 className="text-lg font-semibold">View Timeline</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Each public report page load is recorded as a view.
        </p>

        {sortedViews.length === 0 ? (
          <div className="mt-6 rounded-lg border border-dashed p-6 text-center">
            <h3 className="font-medium">No views yet</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Once someone opens the public report link, views will appear here.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-3">
            {sortedViews.map((view, index) => (
              <div
                key={view.id}
                className="flex flex-col justify-between gap-2 rounded-lg border p-4 md:flex-row md:items-center"
              >
                <div>
                  <p className="font-medium">
                    View #{sortedViews.length - index}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Public report opened
                  </p>
                </div>

                <p className="text-sm text-muted-foreground">
                  {formatDateTime(view.viewed_at)}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function ActivityCard({ item }: { item: ActivityItem }) {
  return (
    <div className="relative rounded-lg border p-4">
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-start">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <ActivityTypeBadge type={item.type} />
            <h3 className="font-semibold">{item.title}</h3>
          </div>

          <p className="text-xs text-muted-foreground">
            {formatDateTime(item.created_at)}
          </p>
        </div>

        {item.meta ? (
          <div className="rounded-md border bg-muted/40 px-3 py-1 text-xs text-muted-foreground">
            {item.meta}
          </div>
        ) : null}
      </div>

      <p className="mt-4 whitespace-pre-wrap text-sm text-muted-foreground">
        {item.description}
      </p>
    </div>
  );
}

function ActivityTypeBadge({ type }: { type: ActivityItem["type"] }) {
  const labelMap: Record<ActivityItem["type"], string> = {
    audit: "Audit",
    asset: "Asset",
    followup: "Follow-up",
    note: "Note",
    next_action: "Next Action",
  };

  const classMap: Record<ActivityItem["type"], string> = {
    audit: "bg-blue-500/10 text-blue-700 border-blue-500/20",
    asset: "bg-purple-500/10 text-purple-700 border-purple-500/20",
    followup: "bg-amber-500/10 text-amber-700 border-amber-500/20",
    note: "bg-emerald-500/10 text-emerald-700 border-emerald-500/20",
    next_action: "bg-slate-500/10 text-slate-700 border-slate-500/20",
  };

  return (
    <span
      className={`rounded-full border px-2 py-0.5 text-xs font-medium ${classMap[type]}`}
    >
      {labelMap[type]}
    </span>
  );
}

function AuditTab({
  audits,
  prospect,
}: {
  audits: Audit[];
  prospect: Prospect;
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <section className="rounded-lg border bg-background p-6 lg:col-span-1">
        <h2 className="text-lg font-semibold">Manual Website Audit</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Save your own audit first. Phase 6B will generate this automatically
          with AI.
        </p>

        <div className="mt-6 space-y-6">
          <GenerateAIAuditButton prospectId={prospect.id} />

          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs text-muted-foreground">
              or add manually
            </span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <AuditForm
            prospectId={prospect.id}
            defaultWebsiteUrl={prospect.website_url}
          />
        </div>
      </section>

      <section className="space-y-4 lg:col-span-2">
        {audits.length === 0 ? (
          <EmptySection
            title="No audits yet"
            description={
              prospect.website_url
                ? "Create your first manual audit. This proves the save/display workflow before AI generation."
                : "Add a website URL or paste one directly into the audit form."
            }
          />
        ) : (
          audits.map((audit, index) => (
            <section
              key={audit.id}
              className="rounded-lg border bg-background p-6"
            >
              <div className="flex flex-col justify-between gap-4 md:flex-row">
                <div>
                  <h2 className="text-lg font-semibold">
                    {index === 0 ? "Latest Website Audit" : "Website Audit"}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Created {formatDateTime(audit.created_at)}
                  </p>

                  {audit.website_url ? (
                    <a
                      href={audit.website_url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 block break-all text-sm text-muted-foreground underline underline-offset-2"
                    >
                      {audit.website_url}
                    </a>
                  ) : null}
                </div>

                <div className="flex items-start gap-3">
                  <div className="rounded-lg border px-4 py-3 text-center">
                    <p className="text-xs text-muted-foreground">Score</p>
                    <p className="text-2xl font-bold">
                      {audit.overall_score ?? "—"}
                    </p>
                  </div>

                  <DeleteAuditButton
                    auditId={audit.id}
                    prospectId={prospect.id}
                  />
                </div>
              </div>

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <InfoBlock
                  title="Website Quality"
                  value={audit.website_quality}
                />
                <InfoBlock title="Trust Issues" value={audit.trust_issues} />
                <InfoBlock
                  title="Conversion Issues"
                  value={audit.conversion_issues}
                />
                <InfoBlock
                  title="Missed Opportunities"
                  value={audit.missed_opportunities}
                />
                <InfoBlock
                  title="Suggested Offer Angle"
                  value={audit.suggested_offer_angle}
                />
                <InfoBlock
                  title="Recommended Next Step"
                  value={audit.recommended_next_step}
                />
              </div>
            </section>
          ))
        )}
      </section>
    </div>
  );
}

function AssetsTab({
  assets,
  prospectId,
}: {
  assets: GeneratedAsset[];
  prospectId: string;
}) {
  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 rounded-lg border bg-background p-6 md:flex-row md:items-center">
        <div>
          <h2 className="text-lg font-semibold">Outreach Assets</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Generate SMS, cold email, voicemail, and follow-up copy from the
            prospect and latest audit.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <GenerateOutreachAssetsButton prospectId={prospectId} />
          <GenerateLandingPageButton prospectId={prospectId} />
          <GenerateReportFollowUpButton prospectId={prospectId} />

          <Button asChild variant="outline">
            <Link href={`/dashboard/prospects/${prospectId}/preview`}>
              Preview report
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href={`/dashboard/prospects/${prospectId}/compose`}>
              Compose message
            </Link>
          </Button>
        </div>
      </section>

      {assets.length === 0 ? (
        <EmptySection
          title="No outreach assets yet"
          description="Generate your first outreach set. The app will use the prospect details and latest audit if one exists."
        />
      ) : (
        <div className="space-y-4">
          {assets.map((asset) => (
            <section
              key={asset.id}
              className="rounded-lg border bg-background p-6"
            >
              <div className="mb-3 flex flex-col justify-between gap-3 md:flex-row md:items-start">
                <div>
                  <h2 className="font-semibold">
                    {asset.title ?? formatAssetType(asset.asset_type)}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {formatAssetType(asset.asset_type)} •{" "}
                    {formatDate(asset.created_at)}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <CopyAssetButton value={asset.content} />
                  <DeleteGeneratedAssetButton
                    assetId={asset.id}
                    prospectId={prospectId}
                  />
                </div>
              </div>

              <pre className="whitespace-pre-wrap rounded-md bg-muted p-4 text-sm">
                {asset.content}
              </pre>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
function FollowupsTab({
  followups,
  prospectId,
}: {
  followups: Followup[];
  prospectId: string;
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <section className="rounded-lg border bg-background p-6 lg:col-span-1">
        <h2 className="text-lg font-semibold">Log Follow-up</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Track calls, emails, SMS, voicemails, notes, and next follow-up dates.
        </p>

        <div className="mt-6">
          <FollowupForm prospectId={prospectId} />
        </div>
      </section>

      <section className="space-y-4 lg:col-span-2">
        {followups.length === 0 ? (
          <EmptySection
            title="No follow-ups yet"
            description="Log your first call, email, SMS, voicemail, or follow-up note."
          />
        ) : (
          followups.map((followup) => (
            <section
              key={followup.id}
              className="rounded-lg border bg-background p-6"
            >
              <div className="flex flex-col justify-between gap-3 md:flex-row">
                <div>
                  <h2 className="font-semibold">
                    {formatAssetType(followup.action_type)}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Logged {formatDateTime(followup.created_at)}
                  </p>
                </div>

                <DeleteFollowupButton
                  followupId={followup.id}
                  prospectId={prospectId}
                />
              </div>

              {followup.next_follow_up_at ? (
                <div className="mt-4 rounded-md border bg-muted/40 p-3 text-sm">
                  <span className="font-medium">Next follow-up:</span>{" "}
                  {formatDateTime(followup.next_follow_up_at)}
                </div>
              ) : null}

              {followup.content ? (
                <p className="mt-4 whitespace-pre-wrap text-sm text-muted-foreground">
                  {followup.content}
                </p>
              ) : null}

              {followup.outcome ? (
                <div className="mt-4 rounded-md border bg-muted/40 p-3 text-sm">
                  <span className="font-medium">Outcome:</span>{" "}
                  {followup.outcome}
                </div>
              ) : null}
              <div className="mt-4">
                <UpdateFollowupOutcomeForm
                  followupId={followup.id}
                  prospectId={prospectId}
                  defaultContent={followup.content}
                  defaultOutcome={followup.outcome}
                  defaultNextFollowUpAt={followup.next_follow_up_at}
                />
              </div>
            </section>
          ))
        )}
      </section>
    </div>
  );
}

function NotesTab({ notes, prospect }: { notes: Note[]; prospect: Prospect }) {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <section className="rounded-lg border bg-background p-6 lg:col-span-1">
        <h2 className="text-lg font-semibold">Add Note</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Save context, owner details, pain points, website issues, and outreach
          angles.
        </p>

        <div className="mt-6">
          <NoteForm prospectId={prospect.id} />
        </div>
      </section>

      <section className="space-y-4 lg:col-span-2">
        {notes.length === 0 ? (
          <EmptySection
            title="No notes yet"
            description={`Add your first note for ${prospect.company_name}. Later, this becomes the prospect memory folder.`}
          />
        ) : (
          notes.map((note) => (
            <section
              key={note.id}
              className="rounded-lg border bg-background p-6"
            >
              <div className="flex flex-col justify-between gap-3 md:flex-row">
                <div>
                  <h2 className="font-semibold">
                    {note.title ?? "Untitled note"}
                  </h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {formatDateTime(note.created_at)}
                  </p>
                </div>

                <DeleteNoteButton noteId={note.id} prospectId={prospect.id} />
              </div>

              <p className="mt-4 whitespace-pre-wrap text-sm text-muted-foreground">
                {note.raw_text}
              </p>
            </section>
          ))
        )}
      </section>
    </div>
  );
}

function InfoItem({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="space-y-1">
      <p className="text-sm font-medium">{label}</p>
      <p className="text-sm text-muted-foreground">{value || "—"}</p>
    </div>
  );
}

function LinkItem({ label, href }: { label: string; href: string | null }) {
  return (
    <div className="space-y-1 md:col-span-2">
      <p className="text-sm font-medium">{label}</p>

      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          className="break-all text-sm text-muted-foreground underline underline-offset-2"
        >
          {href}
        </a>
      ) : (
        <p className="text-sm text-muted-foreground">—</p>
      )}
    </div>
  );
}

function InfoBlock({ title, value }: { title: string; value: string | null }) {
  return (
    <div className="rounded-lg border p-4">
      <h3 className="text-sm font-semibold">{title}</h3>
      <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">
        {value || "—"}
      </p>
    </div>
  );
}

function EmptySection({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <section className="rounded-lg border border-dashed bg-background p-10 text-center">
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mx-auto mt-2 max-w-lg text-sm text-muted-foreground">
        {description}
      </p>
    </section>
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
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

function formatAssetType(value: string) {
  return value
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function calculateProspectHealth({
  prospect,
  nextActions,
  activeShare,
  followups,
}: {
  prospect: Prospect;
  nextActions: NextAction[];
  activeShare: ActiveShare | null;
  followups: Followup[];
}): ProspectHealth {
  let score = 0;
  const reasons: string[] = [];

  if (prospect.priority === "high") {
    score += 20;
    reasons.push("High priority prospect");
  }

  if (prospect.priority === "medium") {
    score += 10;
    reasons.push("Medium priority prospect");
  }

  if (prospect.status === "contacted") {
    score += 10;
    reasons.push("Already contacted");
  }

  if (prospect.status === "replied") {
    score += 30;
    reasons.push("Prospect replied");
  }

  if (prospect.status === "call_booked") {
    score += 40;
    reasons.push("Call booked");
  }

  if (prospect.status === "won") {
    score -= 30;
    reasons.push("Already won");
  }

  if (prospect.status === "lost") {
    score -= 40;
    reasons.push("Marked lost");
  }

  const views = activeShare?.report_share_views ?? [];
  const reportViewCount = views.length;

  if (reportViewCount > 0) {
    score += 25;
    reasons.push(
      `${reportViewCount} report view${reportViewCount === 1 ? "" : "s"}`,
    );
  }

  const lastReportViewedAt = getLastViewedAt(views);

  if (lastReportViewedAt) {
    const daysSinceView = getDaysSince(lastReportViewedAt);

    if (daysSinceView <= 1) {
      score += 15;
      reasons.push("Viewed report recently");
    } else if (daysSinceView <= 7) {
      score += 8;
      reasons.push("Viewed report this week");
    }
  }

  const openActions = nextActions.filter((action) => !action.is_complete);
  const openNextActionCount = openActions.length;

  if (openNextActionCount > 0) {
    score += Math.min(openNextActionCount * 5, 15);
    reasons.push(
      `${openNextActionCount} open action${openNextActionCount === 1 ? "" : "s"}`,
    );
  }

  const overdueNextActionCount = openActions.filter(
    (action) => action.due_at && new Date(action.due_at).getTime() < Date.now(),
  ).length;

  if (overdueNextActionCount > 0) {
    score += 10;
    reasons.push(
      `${overdueNextActionCount} overdue action${
        overdueNextActionCount === 1 ? "" : "s"
      }`,
    );
  }

  const recentFollowups = followups.filter((followup) => {
    const daysSince = getDaysSince(followup.created_at);
    return daysSince <= 7;
  });

  if (recentFollowups.length > 0) {
    score += 5;
    reasons.push("Recent follow-up activity");
  }

  const recommendedMove = getRecommendedMove({
    prospect,
    reportViewCount,
    openNextActionCount,
    overdueNextActionCount,
    lastReportViewedAt,
  });

  return {
    score: Math.max(score, 0),
    reasons,
    reportViewCount,
    openNextActionCount,
    overdueNextActionCount,
    lastReportViewedAt,
    recommendedMove,
  };
}

function getRecommendedMove({
  prospect,
  reportViewCount,
  openNextActionCount,
  overdueNextActionCount,
  lastReportViewedAt,
}: {
  prospect: Prospect;
  reportViewCount: number;
  openNextActionCount: number;
  overdueNextActionCount: number;
  lastReportViewedAt: string | null;
}) {
  if (prospect.status === "won") {
    return "Plan onboarding or the next project step.";
  }

  if (prospect.status === "lost") {
    return "Leave closed unless you want to schedule a long-term check-in.";
  }

  if (prospect.status === "call_booked") {
    return "Prepare call notes and review the audit before the call.";
  }

  if (prospect.status === "replied") {
    return "Respond quickly while the conversation is warm.";
  }

  if (overdueNextActionCount > 0) {
    return "Handle the overdue next action first.";
  }

  if (lastReportViewedAt) {
    const daysSinceView = getDaysSince(lastReportViewedAt);

    if (daysSinceView <= 2) {
      return "Follow up while the report view is still fresh.";
    }

    return "Send a light report follow-up referencing the main opportunity.";
  }

  if (reportViewCount === 0 && prospect.status === "contacted") {
    return "Send or resend the report link with a short low-pressure note.";
  }

  if (openNextActionCount > 0) {
    return "Complete the next open action to keep the prospect moving.";
  }

  if (prospect.status === "audited") {
    return "Generate outreach assets or create a public report link.";
  }

  if (prospect.status === "new" || prospect.status === "researched") {
    return "Create an audit to find a useful reason to reach out.";
  }

  return "Review the prospect and choose the next best action.";
}

function getLastViewedAt(
  views: {
    id: string;
    viewed_at: string;
  }[],
) {
  if (views.length === 0) {
    return null;
  }

  return [...views].sort(
    (a, b) => new Date(b.viewed_at).getTime() - new Date(a.viewed_at).getTime(),
  )[0].viewed_at;
}

function getDaysSince(value: string) {
  const time = new Date(value).getTime();

  if (Number.isNaN(time)) {
    return Number.POSITIVE_INFINITY;
  }

  const diff = Date.now() - time;

  return diff / (1000 * 60 * 60 * 24);
}

function HealthStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border bg-muted/30 p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 font-medium">{value}</p>
    </div>
  );
}
