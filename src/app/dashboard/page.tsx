import { ProspectPriorityBadge } from "@/components/dashboard/prospect-priority-badge";
import { ProspectStatusBadge } from "@/components/dashboard/prospect-status-badge";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import {
  prospectStatusLabels,
  prospectStatuses,
  type ProspectPriority,
  type ProspectStatus,
} from "@/types/prospect";
import Link from "next/link";
import { redirect } from "next/navigation";

type PipelineProspect = {
  id: string;
  company_name: string;
  trade: string | null;
  city: string | null;
  status: ProspectStatus;
  priority: ProspectPriority;
  updated_at: string;
  created_at: string;
};

type HotProspect = PipelineProspect & {
  score: number;
  reasons: string[];
  reportViewCount: number;
  openNextActionCount: number;
  overdueNextActionCount: number;
  lastReportViewedAt: string | null;
};

type FollowupProspect = {
  id: string;
  company_name: string;
  trade: string | null;
  city: string | null;
  status: ProspectStatus;
  priority: ProspectPriority;
};

type RawFollowupWithProspect = {
  id: string;
  prospect_id: string;
  action_type: string;
  content: string | null;
  outcome: string | null;
  next_follow_up_at: string | null;
  created_at: string;
  prospects: FollowupProspect[] | FollowupProspect | null;
};

type FollowupWithProspect = {
  id: string;
  prospect_id: string;
  action_type: string;
  content: string | null;
  outcome: string | null;
  next_follow_up_at: string | null;
  created_at: string;
  prospect: FollowupProspect | null;
};

type ReportShareWithProspect = {
  id: string;
  prospect_id: string;
  token: string;
  is_active: boolean;
  created_at: string;
  report_share_views:
    | {
        id: string;
        viewed_at: string;
      }[]
    | null;
  prospects:
    | {
        id: string;
        company_name: string;
        trade: string | null;
        city: string | null;
        status: ProspectStatus;
        priority: ProspectPriority;
      }[]
    | {
        id: string;
        company_name: string;
        trade: string | null;
        city: string | null;
        status: ProspectStatus;
        priority: ProspectPriority;
      }
    | null;
};

type NormalizedReportShare = {
  id: string;
  prospect_id: string;
  token: string;
  is_active: boolean;
  created_at: string;
  views: {
    id: string;
    viewed_at: string;
  }[];
  prospect: {
    id: string;
    company_name: string;
    trade: string | null;
    city: string | null;
    status: ProspectStatus;
    priority: ProspectPriority;
  } | null;
};

type NextActionWithProspect = {
  id: string;
  prospect_id: string;
  title: string;
  description: string | null;
  due_at: string | null;
  is_complete: boolean;
  completed_at: string | null;
  created_at: string;
  prospects:
    | {
        id: string;
        company_name: string;
        trade: string | null;
        city: string | null;
        status: ProspectStatus;
        priority: ProspectPriority;
      }[]
    | {
        id: string;
        company_name: string;
        trade: string | null;
        city: string | null;
        status: ProspectStatus;
        priority: ProspectPriority;
      }
    | null;
};

type NormalizedNextAction = {
  id: string;
  prospect_id: string;
  title: string;
  description: string | null;
  due_at: string | null;
  is_complete: boolean;
  completed_at: string | null;
  created_at: string;
  prospect: {
    id: string;
    company_name: string;
    trade: string | null;
    city: string | null;
    status: ProspectStatus;
    priority: ProspectPriority;
  } | null;
};

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login");
  }

  const nowIso = new Date().toISOString();

  const [
    prospectsResult,
    overdueFollowupsResult,
    upcomingFollowupsResult,
    nextActionsResult,
    reportSharesResult,
  ] = await Promise.all([
    supabase
      .from("prospects")
      .select(
        `
    id,
    company_name,
    trade,
    city,
    status,
    priority,
    updated_at,
    created_at
  `,
      )
      .eq("user_id", user.id),

    supabase
      .from("followups")
      .select(
        `
        id,
        prospect_id,
        action_type,
        content,
        outcome,
        next_follow_up_at,
        created_at,
        prospects (
          id,
          company_name,
          trade,
          city,
          status,
          priority
        )
      `,
      )
      .eq("user_id", user.id)
      .not("next_follow_up_at", "is", null)
      .lte("next_follow_up_at", nowIso)
      .order("next_follow_up_at", { ascending: true })
      .limit(8),

    supabase
      .from("followups")
      .select(
        `
        id,
        prospect_id,
        action_type,
        content,
        outcome,
        next_follow_up_at,
        created_at,
        prospects (
          id,
          company_name,
          trade,
          city,
          status,
          priority
        )
      `,
      )
      .eq("user_id", user.id)
      .not("next_follow_up_at", "is", null)
      .gt("next_follow_up_at", nowIso)
      .order("next_follow_up_at", { ascending: true })
      .limit(8),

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
    created_at,
    prospects (
      id,
      company_name,
      trade,
      city,
      status,
      priority
    )
  `,
      )
      .eq("user_id", user.id)
      .eq("is_complete", false)
      .order("due_at", { ascending: true, nullsFirst: false })
      .order("created_at", { ascending: false })
      .limit(20),

    supabase
      .from("report_shares")
      .select(
        `
    id,
    prospect_id,
    token,
    is_active,
    created_at,
    report_share_views (
      id,
      viewed_at
    ),
    prospects (
      id,
      company_name,
      trade,
      city,
      status,
      priority
    )
  `,
      )
      .eq("user_id", user.id)
      .eq("is_active", true)
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  if (prospectsResult.error) {
    throw new Error(prospectsResult.error.message);
  }

  if (overdueFollowupsResult.error) {
    throw new Error(overdueFollowupsResult.error.message);
  }

  if (upcomingFollowupsResult.error) {
    throw new Error(upcomingFollowupsResult.error.message);
  }

  if (nextActionsResult.error) {
    throw new Error(nextActionsResult.error.message);
  }

  if (reportSharesResult.error) {
    throw new Error(reportSharesResult.error.message);
  }

  const prospects = (prospectsResult.data ?? []) as PipelineProspect[];
  const overdueFollowups = normalizeFollowups(
    (overdueFollowupsResult.data ?? []) as RawFollowupWithProspect[],
  );

  const upcomingFollowups = normalizeFollowups(
    (upcomingFollowupsResult.data ?? []) as RawFollowupWithProspect[],
  );

  const nextActions = normalizeNextActions(
    (nextActionsResult.data ?? []) as NextActionWithProspect[],
  );

  const reportShares = normalizeReportShares(
    (reportSharesResult.data ?? []) as ReportShareWithProspect[],
  );

  const viewedReportShares = reportShares.filter(
    (share) => share.views.length > 0,
  );

  const unviewedReportShares = reportShares.filter(
    (share) => share.views.length === 0,
  );

  const recentlyViewedReportShares = viewedReportShares
    .map((share) => ({
      ...share,
      lastViewedAt: getLastViewedAt(share.views),
    }))
    .filter((share) => share.lastViewedAt !== null)
    .sort(
      (a, b) =>
        new Date(b.lastViewedAt as string).getTime() -
        new Date(a.lastViewedAt as string).getTime(),
    )
    .slice(0, 5);

  const overdueNextActions = nextActions.filter(
    (action) =>
      action.due_at &&
      new Date(action.due_at).getTime() < new Date(nowIso).getTime(),
  );

  const dueSoonNextActions = nextActions.filter((action) => {
    if (!action.due_at) {
      return false;
    }

    const dueTime = new Date(action.due_at).getTime();
    const nowTime = new Date(nowIso).getTime();
    const sevenDaysFromNow = nowTime + 7 * 24 * 60 * 60 * 1000;

    return dueTime >= nowTime && dueTime <= sevenDaysFromNow;
  });

  const noDateNextActions = nextActions.filter((action) => !action.due_at);

  const totalProspects = prospects.length;
  const highPriorityProspects = prospects.filter(
    (prospect) => prospect.priority === "high",
  ).length;

  const contactedOrBeyond = prospects.filter((prospect) =>
    ["contacted", "replied", "call_booked", "won"].includes(prospect.status),
  ).length;

  const activePipeline = prospects.filter(
    (prospect) => !["won", "lost"].includes(prospect.status),
  ).length;

  const pipelineCounts = prospectStatuses.map((status) => ({
    status,
    label: prospectStatusLabels[status],
    count: prospects.filter((prospect) => prospect.status === status).length,
  }));

  const hotProspects = calculateHotProspects({
    prospects,
    reportShares,
    nextActions,
    overdueFollowups,
  }).slice(0, 6);

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Your contractor prospecting command center.
          </p>
        </div>

        <Button asChild>
          <Link href="/dashboard/prospects">Open prospects</Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        <MetricCard label="Total prospects" value={totalProspects} />
        <MetricCard label="Active pipeline" value={activePipeline} />
        <MetricCard label="Contacted or beyond" value={contactedOrBeyond} />
        <MetricCard label="High priority" value={highPriorityProspects} />
        <MetricCard label="Open next actions" value={nextActions.length} />
        <MetricCard label="Viewed reports" value={viewedReportShares.length} />
        <MetricCard label="Hot prospects" value={hotProspects.length} />
      </div>

      <section className="rounded-lg border bg-background p-6">
        <div className="flex flex-col justify-between gap-2 md:flex-row md:items-center">
          <div>
            <h2 className="text-lg font-semibold">Hot Prospects</h2>
            <p className="text-sm text-muted-foreground">
              Prospects most worth focusing on based on priority, report views,
              status, and open actions.
            </p>
          </div>

          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard/prospects">View all prospects</Link>
          </Button>
        </div>

        {hotProspects.length === 0 ? (
          <div className="mt-6 rounded-lg border border-dashed p-6 text-center">
            <h3 className="font-medium">No hot prospects yet</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Add prospects, create report links, log follow-ups, and track
              views to generate hot lead signals.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid gap-4 lg:grid-cols-3">
            {hotProspects.map((prospect) => (
              <HotProspectCard key={prospect.id} prospect={prospect} />
            ))}
          </div>
        )}
      </section>

      <section className="rounded-lg border bg-background p-6">
        <div className="flex flex-col justify-between gap-2 md:flex-row md:items-center">
          <div>
            <h2 className="text-lg font-semibold">Today’s Work</h2>
            <p className="text-sm text-muted-foreground">
              Open next actions across all prospects.
            </p>
          </div>

          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard/prospects">View all prospects</Link>
          </Button>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <NextActionPanel
            title="Overdue"
            description="Handle these first."
            emptyTitle="No overdue actions"
            emptyDescription="Nothing is past due."
            actions={overdueNextActions}
            tone="urgent"
          />

          <NextActionPanel
            title="Due Soon"
            description="Due within the next 7 days."
            emptyTitle="Nothing due soon"
            emptyDescription="No actions due in the next week."
            actions={dueSoonNextActions}
            tone="normal"
          />

          <NextActionPanel
            title="No Due Date"
            description="Open actions without a scheduled time."
            emptyTitle="No unscheduled actions"
            emptyDescription="Every open action has a due date."
            actions={noDateNextActions}
            tone="muted"
          />
        </div>
      </section>

      <section className="rounded-lg border bg-background p-6">
        <div className="flex flex-col justify-between gap-2 md:flex-row md:items-center">
          <div>
            <h2 className="text-lg font-semibold">Report Activity</h2>
            <p className="text-sm text-muted-foreground">
              Track which shared reports have been viewed.
            </p>
          </div>

          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard/prospects">View prospects</Link>
          </Button>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <ReportSharePanel
            title="Recently Viewed"
            description="Prospects who opened a report."
            emptyTitle="No viewed reports yet"
            emptyDescription="When someone opens a public report, it will appear here."
            shares={recentlyViewedReportShares}
            tone="hot"
          />

          <ReportSharePanel
            title="Shared, Not Viewed"
            description="Reports sent or ready, but not opened yet."
            emptyTitle="No unviewed shared reports"
            emptyDescription="Every active report link has at least one view."
            shares={unviewedReportShares}
            tone="warm"
          />

          <ReportSharePanel
            title="All Active Links"
            description="Current active report links."
            emptyTitle="No active report links"
            emptyDescription="Create a public link from a prospect preview page."
            shares={reportShares.slice(0, 5)}
            tone="muted"
          />
        </div>
      </section>

      <section className="rounded-lg border bg-background p-6">
        <div className="flex flex-col justify-between gap-2 md:flex-row md:items-center">
          <div>
            <h2 className="text-lg font-semibold">Pipeline by Status</h2>
            <p className="text-sm text-muted-foreground">
              See where your contractor prospects are in the sales workflow.
            </p>
          </div>

          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard/prospects">Manage pipeline</Link>
          </Button>
        </div>

        <div className="mt-6 grid gap-3 md:grid-cols-4">
          {pipelineCounts.map((item) => (
            <Link
              key={item.status}
              href={`/dashboard/prospects?status=${item.status}`}
              className="rounded-lg border p-4 transition hover:bg-muted/50"
            >
              <p className="text-sm text-muted-foreground">{item.label}</p>
              <p className="mt-2 text-2xl font-bold">{item.count}</p>
            </Link>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <FollowupPanel
          title="Overdue Follow-ups"
          description="These need attention first."
          emptyTitle="No overdue follow-ups"
          emptyDescription="Good. Nothing is currently past due."
          followups={overdueFollowups}
          tone="urgent"
        />

        <FollowupPanel
          title="Upcoming Follow-ups"
          description="Scheduled follow-ups coming next."
          emptyTitle="No upcoming follow-ups"
          emptyDescription="Add next follow-up dates from a prospect detail page."
          followups={upcomingFollowups}
          tone="normal"
        />
      </div>

      <section className="rounded-lg border bg-background p-6">
        <h2 className="text-lg font-semibold">Suggested Workflow</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-4">
          <WorkflowStep
            number="1"
            title="Add prospects"
            description="Start with local contractors in your area."
          />
          <WorkflowStep
            number="2"
            title="Generate audit"
            description="Create a useful reason to reach out."
          />
          <WorkflowStep
            number="3"
            title="Generate outreach"
            description="Draft SMS, email, voicemail, and follow-ups."
          />
          <WorkflowStep
            number="4"
            title="Log follow-up"
            description="Track what happened and when to follow up next."
          />
        </div>
      </section>
    </div>
  );
}

function normalizeReportShares(
  shares: ReportShareWithProspect[],
): NormalizedReportShare[] {
  return shares.map((share) => {
    const prospect = Array.isArray(share.prospects)
      ? (share.prospects[0] ?? null)
      : share.prospects;

    return {
      id: share.id,
      prospect_id: share.prospect_id,
      token: share.token,
      is_active: share.is_active,
      created_at: share.created_at,
      views: share.report_share_views ?? [],
      prospect,
    };
  });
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

function ReportSharePanel({
  title,
  description,
  emptyTitle,
  emptyDescription,
  shares,
  tone,
}: {
  title: string;
  description: string;
  emptyTitle: string;
  emptyDescription: string;
  shares: NormalizedReportShare[];
  tone: "hot" | "warm" | "muted";
}) {
  return (
    <section className="rounded-lg border p-4">
      <div>
        <h3 className="font-semibold">{title}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>

      {shares.length === 0 ? (
        <div className="mt-4 rounded-lg border border-dashed p-4 text-center">
          <p className="text-sm font-medium">{emptyTitle}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {emptyDescription}
          </p>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {shares.map((share) => (
            <ReportShareDashboardCard
              key={share.id}
              share={share}
              tone={tone}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function ReportShareDashboardCard({
  share,
  tone,
}: {
  share: NormalizedReportShare;
  tone: "hot" | "warm" | "muted";
}) {
  const prospect = share.prospect;

  if (!prospect) {
    return null;
  }

  const lastViewedAt = getLastViewedAt(share.views);

  const toneClass =
    tone === "hot"
      ? "border-emerald-500/30 bg-emerald-500/5"
      : tone === "warm"
        ? "border-amber-500/30 bg-amber-500/5"
        : "bg-background";

  return (
    <Link
      href={`/dashboard/prospects/${prospect.id}/preview`}
      className={`block rounded-lg border p-4 transition hover:bg-muted/60 ${toneClass}`}
    >
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <h4 className="font-medium">{prospect.company_name}</h4>

          {share.views.length > 0 ? (
            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-xs text-emerald-700">
              Viewed
            </span>
          ) : (
            <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-xs text-amber-700">
              Not viewed
            </span>
          )}
        </div>

        <p className="text-sm text-muted-foreground">
          {prospect.trade ?? "Unknown trade"}
          {prospect.city ? ` • ${prospect.city}` : ""}
        </p>

        <div className="flex flex-wrap gap-2">
          <ProspectStatusBadge status={prospect.status} />
          <ProspectPriorityBadge priority={prospect.priority} />
        </div>

        <div className="rounded-md border bg-muted/30 p-2 text-xs text-muted-foreground">
          <p>Total views: {share.views.length}</p>
          <p>
            Last viewed:{" "}
            {lastViewedAt ? formatDateTime(lastViewedAt) : "Not viewed yet"}
          </p>
        </div>
      </div>
    </Link>
  );
}

function normalizeFollowups(
  followups: RawFollowupWithProspect[],
): FollowupWithProspect[] {
  return followups.map((followup) => {
    const prospect = Array.isArray(followup.prospects)
      ? (followup.prospects[0] ?? null)
      : followup.prospects;

    return {
      id: followup.id,
      prospect_id: followup.prospect_id,
      action_type: followup.action_type,
      content: followup.content,
      outcome: followup.outcome,
      next_follow_up_at: followup.next_follow_up_at,
      created_at: followup.created_at,
      prospect,
    };
  });
}

function normalizeNextActions(
  actions: NextActionWithProspect[],
): NormalizedNextAction[] {
  return actions.map((action) => {
    const prospect = Array.isArray(action.prospects)
      ? (action.prospects[0] ?? null)
      : action.prospects;

    return {
      id: action.id,
      prospect_id: action.prospect_id,
      title: action.title,
      description: action.description,
      due_at: action.due_at,
      is_complete: action.is_complete,
      completed_at: action.completed_at,
      created_at: action.created_at,
      prospect,
    };
  });
}

function NextActionPanel({
  title,
  description,
  emptyTitle,
  emptyDescription,
  actions,
  tone,
}: {
  title: string;
  description: string;
  emptyTitle: string;
  emptyDescription: string;
  actions: NormalizedNextAction[];
  tone: "urgent" | "normal" | "muted";
}) {
  return (
    <section className="rounded-lg border p-4">
      <div>
        <h3 className="font-semibold">{title}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>

      {actions.length === 0 ? (
        <div className="mt-4 rounded-lg border border-dashed p-4 text-center">
          <p className="text-sm font-medium">{emptyTitle}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {emptyDescription}
          </p>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {actions.map((action) => (
            <NextActionDashboardCard
              key={action.id}
              action={action}
              tone={tone}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function NextActionDashboardCard({
  action,
  tone,
}: {
  action: NormalizedNextAction;
  tone: "urgent" | "normal" | "muted";
}) {
  const prospect = action.prospect;

  if (!prospect) {
    return null;
  }

  const toneClass =
    tone === "urgent"
      ? "border-destructive/30 bg-destructive/5"
      : tone === "normal"
        ? "bg-background"
        : "bg-muted/30";

  return (
    <Link
      href={`/dashboard/prospects/${prospect.id}`}
      className={`block rounded-lg border p-4 transition hover:bg-muted/60 ${toneClass}`}
    >
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <h4 className="font-medium">{action.title}</h4>
        </div>

        <p className="text-sm font-medium text-muted-foreground">
          {prospect.company_name}
        </p>

        <div className="flex flex-wrap gap-2">
          <ProspectStatusBadge status={prospect.status} />
          <ProspectPriorityBadge priority={prospect.priority} />
        </div>

        {action.due_at ? (
          <p className="text-xs text-muted-foreground">
            Due: {formatDateTime(action.due_at)}
          </p>
        ) : (
          <p className="text-xs text-muted-foreground">No due date</p>
        )}

        {action.description ? (
          <p className="text-sm text-muted-foreground">{action.description}</p>
        ) : null}
      </div>
    </Link>
  );
}

function MetricCard({ label, value }: { label: string; value: number }) {
  return (
    <section className="rounded-lg border bg-background p-6">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 text-3xl font-bold">{value}</p>
    </section>
  );
}

function FollowupPanel({
  title,
  description,
  emptyTitle,
  emptyDescription,
  followups,
  tone,
}: {
  title: string;
  description: string;
  emptyTitle: string;
  emptyDescription: string;
  followups: FollowupWithProspect[];
  tone: "urgent" | "normal";
}) {
  return (
    <section className="rounded-lg border bg-background p-6">
      <div>
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>

      {followups.length === 0 ? (
        <div className="mt-6 rounded-lg border border-dashed p-6 text-center">
          <h3 className="font-medium">{emptyTitle}</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {emptyDescription}
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {followups.map((followup) => (
            <FollowupCard key={followup.id} followup={followup} tone={tone} />
          ))}
        </div>
      )}
    </section>
  );
}

function FollowupCard({
  followup,
  tone,
}: {
  followup: FollowupWithProspect;
  tone: "urgent" | "normal";
}) {
  const prospect = followup.prospect;

  if (!prospect) {
    return null;
  }

  return (
    <Link
      href={`/dashboard/prospects/${prospect.id}`}
      className="block rounded-lg border p-4 transition hover:bg-muted/50"
    >
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-start">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold">{prospect.company_name}</h3>
            <ProspectStatusBadge status={prospect.status} />
            <ProspectPriorityBadge priority={prospect.priority} />
          </div>

          <p className="mt-1 text-sm text-muted-foreground">
            {prospect.trade ?? "Unknown trade"}
            {prospect.city ? ` • ${prospect.city}` : ""}
          </p>
        </div>

        <div
          className={
            tone === "urgent"
              ? "rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
              : "rounded-md border px-3 py-2 text-sm text-muted-foreground"
          }
        >
          {followup.next_follow_up_at
            ? formatDateTime(followup.next_follow_up_at)
            : "No date"}
        </div>
      </div>

      <div className="mt-3 text-sm text-muted-foreground">
        <span className="font-medium text-foreground">
          {formatAssetType(followup.action_type)}
        </span>
        {followup.outcome ? ` — ${followup.outcome}` : ""}
      </div>

      {followup.content ? (
        <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
          {followup.content}
        </p>
      ) : null}
    </Link>
  );
}

function WorkflowStep({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-lg border p-4">
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
        {number}
      </div>
      <h3 className="mt-4 font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{description}</p>
    </div>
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

function formatAssetType(value: string) {
  return value
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function calculateHotProspects({
  prospects,
  reportShares,
  nextActions,
  overdueFollowups,
}: {
  prospects: PipelineProspect[];
  reportShares: NormalizedReportShare[];
  nextActions: NormalizedNextAction[];
  overdueFollowups: FollowupWithProspect[];
}): HotProspect[] {
  const activeProspects = prospects.filter(
    (prospect) => !["won", "lost"].includes(prospect.status),
  );

  return activeProspects
    .map((prospect) => {
      let score = 0;
      const reasons: string[] = [];

      if (prospect.priority === "high") {
        score += 20;
        reasons.push("High priority");
      }

      if (prospect.priority === "medium") {
        score += 10;
        reasons.push("Medium priority");
      }

      if (prospect.status === "replied") {
        score += 30;
        reasons.push("Replied");
      }

      if (prospect.status === "call_booked") {
        score += 40;
        reasons.push("Call booked");
      }

      if (prospect.status === "contacted") {
        score += 10;
        reasons.push("Contacted");
      }

      const sharesForProspect = reportShares.filter(
        (share) => share.prospect_id === prospect.id,
      );

      const reportViewCount = sharesForProspect.reduce(
        (total, share) => total + share.views.length,
        0,
      );

      if (reportViewCount > 0) {
        score += 25;
        reasons.push(
          `${reportViewCount} report view${reportViewCount === 1 ? "" : "s"}`,
        );
      }

      const lastReportViewedAt = getLastViewedAt(
        sharesForProspect.flatMap((share) => share.views),
      );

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

      const openActionsForProspect = nextActions.filter(
        (action) => action.prospect_id === prospect.id,
      );

      const openNextActionCount = openActionsForProspect.length;

      if (openNextActionCount > 0) {
        score += Math.min(openNextActionCount * 5, 15);
        reasons.push(
          `${openNextActionCount} open action${openNextActionCount === 1 ? "" : "s"}`,
        );
      }

      const overdueNextActionCount = openActionsForProspect.filter(
        (action) =>
          action.due_at && new Date(action.due_at).getTime() < Date.now(),
      ).length;

      if (overdueNextActionCount > 0) {
        score += 10;
        reasons.push(
          `${overdueNextActionCount} overdue action${overdueNextActionCount === 1 ? "" : "s"}`,
        );
      }

      const overdueFollowupCount = overdueFollowups.filter(
        (followup) => followup.prospect_id === prospect.id,
      ).length;

      if (overdueFollowupCount > 0) {
        score += 8;
        reasons.push("Overdue follow-up");
      }

      const daysSinceUpdated = getDaysSince(prospect.updated_at);

      if (daysSinceUpdated <= 2) {
        score += 5;
        reasons.push("Recent activity");
      }

      return {
        ...prospect,
        score,
        reasons,
        reportViewCount,
        openNextActionCount,
        overdueNextActionCount,
        lastReportViewedAt,
      };
    })
    .filter((prospect) => prospect.score > 0)
    .sort((a, b) => b.score - a.score);
}

function HotProspectCard({ prospect }: { prospect: HotProspect }) {
  return (
    <Link
      href={`/dashboard/prospects/${prospect.id}`}
      className="block rounded-lg border bg-background p-5 transition hover:bg-muted/50"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="truncate font-semibold">{prospect.company_name}</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {prospect.trade ?? "Unknown trade"}
            {prospect.city ? ` • ${prospect.city}` : ""}
          </p>
        </div>

        <div className="rounded-lg border bg-muted/40 px-3 py-2 text-center">
          <p className="text-xs text-muted-foreground">Score</p>
          <p className="text-lg font-bold">{prospect.score}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <ProspectStatusBadge status={prospect.status} />
        <ProspectPriorityBadge priority={prospect.priority} />

        {prospect.reportViewCount > 0 ? (
          <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-xs text-emerald-700">
            {prospect.reportViewCount} view
            {prospect.reportViewCount === 1 ? "" : "s"}
          </span>
        ) : null}

        {prospect.overdueNextActionCount > 0 ? (
          <span className="rounded-full border border-destructive/30 bg-destructive/10 px-2 py-0.5 text-xs text-destructive">
            {prospect.overdueNextActionCount} overdue
          </span>
        ) : null}
      </div>

      {prospect.lastReportViewedAt ? (
        <p className="mt-4 text-xs text-muted-foreground">
          Last viewed report: {formatDateTime(prospect.lastReportViewedAt)}
        </p>
      ) : null}

      {prospect.reasons.length > 0 ? (
        <div className="mt-4 rounded-md border bg-muted/30 p-3">
          <p className="text-xs font-medium text-muted-foreground">
            Why this is hot
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-muted-foreground">
            {prospect.reasons.slice(0, 4).map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </Link>
  );
}

function getDaysSince(value: string) {
  const time = new Date(value).getTime();

  if (Number.isNaN(time)) {
    return Number.POSITIVE_INFINITY;
  }

  const diff = Date.now() - time;

  return diff / (1000 * 60 * 60 * 24);
}
