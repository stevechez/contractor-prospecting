import { ProspectPriorityBadge } from "@/components/dashboard/prospect-priority-badge";
import { ProspectStatusBadge } from "@/components/dashboard/prospect-status-badge";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import type React from "react";
import { type ProspectPriority, type ProspectStatus } from "@/types/prospect";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  Clock3,
  Flame,
  MailCheck,
  Radar,
  Sparkles,
  Target,
} from "lucide-react";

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

  const pipelineCounts = prospects.reduce(
    (acc, prospect) => {
      acc[prospect.status] = (acc[prospect.status] ?? 0) + 1;
      return acc;
    },
    {} as Record<ProspectStatus, number>,
  );

  const hotProspects = calculateHotProspects({
    prospects,
    reportShares,
    nextActions,
    overdueFollowups,
  }).slice(0, 6);

  const recentlyViewedReportShares = reportShares
    .filter((share) => share.views.length > 0)
    .sort((a, b) => {
      const aLast = getLastViewedAt(a.views);
      const bLast = getLastViewedAt(b.views);

      return new Date(bLast ?? 0).getTime() - new Date(aLast ?? 0).getTime();
    })
    .slice(0, 5);

  const sharedNotViewedReportShares = reportShares
    .filter((share) => share.views.length === 0)
    .slice(0, 5);

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 md:px-8">
        <DashboardHero
          totalProspects={totalProspects}
          hotProspectsCount={hotProspects.length}
          overdueCount={overdueNextActions.length + overdueFollowups.length}
          viewedReportsCount={viewedReportShares.length}
        />

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <PremiumMetricCard
            label="Hot prospects"
            value={hotProspects.length}
            description="Best opportunities to focus on now"
            icon={Flame}
            tone="hot"
          />

          <PremiumMetricCard
            label="Open actions"
            value={nextActions.length}
            description="Tasks currently moving the pipeline"
            icon={Target}
            tone="blue"
          />

          <PremiumMetricCard
            label="Viewed reports"
            value={viewedReportShares.length}
            description="Prospects showing intent"
            icon={MailCheck}
            tone="green"
          />

          <PremiumMetricCard
            label="Overdue"
            value={overdueNextActions.length + overdueFollowups.length}
            description="Needs attention today"
            icon={Clock3}
            tone="red"
          />
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
          <CommandPanel
            title="Today’s Work"
            eyebrow="Priority Queue"
            description="Start here. These are the items most likely to move deals forward today."
            icon={Radar}
          >
            <div className="space-y-5">
              <NextActionPanel
                title="Overdue next actions"
                actions={overdueNextActions}
                emptyTitle="No overdue next actions"
                emptyDescription="Nothing is currently past due."
              />

              <NextActionPanel
                title="Due soon"
                actions={dueSoonNextActions}
                emptyTitle="Nothing due soon"
                emptyDescription="Your near-term action queue is clear."
              />

              <FollowupPanel
                title="Overdue follow-ups"
                followups={overdueFollowups}
                emptyTitle="No overdue follow-ups"
                emptyDescription="No prospects are waiting on a follow-up right now."
              />
            </div>
          </CommandPanel>

          <CommandPanel
            title="Hot Prospects"
            eyebrow="Sales Signals"
            description="Ranked by priority, activity, report views, status, and open actions."
            icon={Flame}
            action={
              <Button asChild variant="outline" size="sm">
                <Link href="/dashboard/prospects">
                  View all
                  <ArrowUpRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
            }
          >
            {hotProspects.length === 0 ? (
              <PremiumEmptyState
                title="No hot prospects yet"
                description="Create audits, send reports, and log follow-ups to generate buying signals."
              />
            ) : (
              <div className="space-y-3">
                {hotProspects.slice(0, 5).map((prospect) => (
                  <HotProspectCompactCard
                    key={prospect.id}
                    prospect={prospect}
                  />
                ))}
              </div>
            )}
          </CommandPanel>
        </section>

        <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          <CommandPanel
            title="Report Activity"
            eyebrow="Intent Tracking"
            description="See who opened a report and who may need a resend."
            icon={Sparkles}
          >
            <div className="space-y-5">
              <ReportSharePanel
                title="Recently viewed"
                shares={recentlyViewedReportShares}
                emptyTitle="No recent report views"
                emptyDescription="When a prospect opens a report, it will show here."
              />

              <ReportSharePanel
                title="Shared, not viewed"
                shares={sharedNotViewedReportShares}
                emptyTitle="No unopened reports"
                emptyDescription="All shared reports have either been viewed or none have been shared yet."
              />
            </div>
          </CommandPanel>

          <CommandPanel
            title="Pipeline Snapshot"
            eyebrow="Status Overview"
            description="A quick look at where prospects currently sit."
            icon={BarChart3}
          >
            <div className="grid gap-3 md:grid-cols-2">
              <PipelineStageCard
                label="New"
                value={pipelineCounts.new ?? 0}
                href="/dashboard/prospects?status=new"
              />
              <PipelineStageCard
                label="Researched"
                value={pipelineCounts.researched ?? 0}
                href="/dashboard/prospects?status=researched"
              />
              <PipelineStageCard
                label="Audited"
                value={pipelineCounts.audited ?? 0}
                href="/dashboard/prospects?status=audited"
              />
              <PipelineStageCard
                label="Contacted"
                value={pipelineCounts.contacted ?? 0}
                href="/dashboard/prospects?status=contacted"
              />
              <PipelineStageCard
                label="Replied"
                value={pipelineCounts.replied ?? 0}
                href="/dashboard/prospects?status=replied"
              />
              <PipelineStageCard
                label="Call booked"
                value={pipelineCounts.call_booked ?? 0}
                href="/dashboard/prospects?status=call_booked"
              />
            </div>
          </CommandPanel>
        </section>
      </div>
    </div>
  );
}

function DashboardHero({
  totalProspects,
  hotProspectsCount,
  overdueCount,
  viewedReportsCount,
}: {
  totalProspects: number;
  hotProspectsCount: number;
  overdueCount: number;
  viewedReportsCount: number;
}) {
  return (
    <section className="overflow-hidden rounded-2xl border bg-background shadow-sm">
      <div className="relative p-6 md:p-8">
        <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute bottom-0 left-1/2 h-32 w-32 rounded-full bg-emerald-500/10 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="inline-flex items-center rounded-full border bg-muted/40 px-3 py-1 text-xs font-medium text-foreground/75">
              <Sparkles className="mr-1.5 h-3.5 w-3.5" />
              Contractor Prospecting Command Center
            </div>

            <h1 className="mt-5 text-3xl font-bold tracking-tight md:text-5xl">
              Focus on the prospects most likely to move.
            </h1>

            <p className="mt-4 max-w-xl text-base text-muted-foreground md:text-lg">
              Track audits, report views, follow-ups, and next actions from one
              focused dashboard built for contractor growth work.
            </p>
          </div>

          <div className="grid min-w-full gap-3 sm:grid-cols-3 lg:min-w-[420px]">
            <HeroStat label="Total prospects" value={totalProspects} />
            <HeroStat label="Hot" value={hotProspectsCount} />
            <HeroStat label="Overdue" value={overdueCount} />
          </div>
        </div>

        <div className="relative mt-8 rounded-xl border bg-muted/30 p-4">
          <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
            <div>
              <p className="text-sm font-medium">Today’s signal</p>
              <p className="text-sm text-muted-foreground">
                {viewedReportsCount > 0
                  ? `${viewedReportsCount} report view signal${
                      viewedReportsCount === 1 ? "" : "s"
                    } detected. Prioritize follow-up while interest is fresh.`
                  : "No report views yet. Focus on creating and sending strong audit reports."}
              </p>
            </div>

            <Button asChild size="sm">
              <Link href="/dashboard/prospects">
                Open prospect list
                <ArrowUpRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

function HeroStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border bg-background/70 p-4 shadow-sm backdrop-blur">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
    </div>
  );
}

function PremiumMetricCard({
  label,
  value,
  description,
  icon: Icon,
  tone = "neutral",
}: {
  label: string;
  value: number;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  tone?: "neutral" | "hot" | "blue" | "green" | "red";
}) {
  const toneClassMap = {
    neutral: "bg-muted text-foreground",
    hot: "bg-amber-500/10 text-amber-700",
    blue: "bg-blue-500/10 text-blue-700",
    green: "bg-emerald-500/10 text-emerald-700",
    red: "bg-destructive/10 text-destructive",
  };

  return (
    <section className="rounded-2xl border bg-background p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight">{value}</p>
        </div>

        <div className={`rounded-xl p-2.5 ${toneClassMap[tone]}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>

      <p className="mt-4 text-sm text-muted-foreground">{description}</p>
    </section>
  );
}

function CommandPanel({
  title,
  eyebrow,
  description,
  icon: Icon,
  action,
  children,
}: {
  title: string;
  eyebrow: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border bg-background p-6 shadow-sm">
      <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-start">
        <div className="flex gap-3">
          <div className="mt-1 rounded-xl border bg-muted/40 p-2">
            <Icon className="h-5 w-5 text-muted-foreground" />
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {eyebrow}
            </p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight">
              {title}
            </h2>
            <p className="mt-1 max-w-xl text-sm text-muted-foreground">
              {description}
            </p>
          </div>
        </div>

        {action ? <div className="shrink-0">{action}</div> : null}
      </div>

      {children}
    </section>
  );
}

function PremiumEmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-xl border border-dashed bg-muted/20 p-6 text-center">
      <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border bg-background">
        <CheckCircle2 className="h-5 w-5 text-muted-foreground" />
      </div>
      <h3 className="mt-3 font-medium">{title}</h3>
      <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
        {description}
      </p>
    </div>
  );
}

function HotProspectCompactCard({ prospect }: { prospect: HotProspect }) {
  return (
    <Link
      href={`/dashboard/prospects/${prospect.id}`}
      className="group block rounded-xl border bg-muted/20 p-4 transition hover:border-primary/30 hover:bg-muted/40"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="truncate font-semibold">{prospect.company_name}</h3>
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground opacity-0 transition group-hover:opacity-100" />
          </div>

          <p className="mt-1 text-sm text-muted-foreground">
            {prospect.trade ?? "Unknown trade"}
            {prospect.city ? ` • ${prospect.city}` : ""}
          </p>
        </div>

        <div className="rounded-lg border bg-background px-3 py-2 text-center">
          <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
            Score
          </p>
          <p className="text-lg font-bold">{prospect.score}</p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <ProspectStatusBadge status={prospect.status} />
        <ProspectPriorityBadge priority={prospect.priority} />
      </div>

      {prospect.reasons.length > 0 ? (
        <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">
          {prospect.reasons.slice(0, 3).join(" • ")}
        </p>
      ) : null}
    </Link>
  );
}

function PipelineStageCard({
  label,
  value,
  href,
}: {
  label: string;
  value: number;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="rounded-xl border bg-muted/20 p-4 transition hover:border-primary/30 hover:bg-muted/40"
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-1 text-2xl font-bold">{value}</p>
        </div>

        <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
      </div>
    </Link>
  );
}

function NextActionPanel({
  title,
  actions,
  emptyTitle,
  emptyDescription,
}: {
  title: string;
  actions: NormalizedNextAction[];
  emptyTitle: string;
  emptyDescription: string;
}) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-semibold">{title}</h3>
        <span className="rounded-full border bg-muted/40 px-2 py-0.5 text-xs text-muted-foreground">
          {actions.length}
        </span>
      </div>

      {actions.length === 0 ? (
        <PremiumEmptyState title={emptyTitle} description={emptyDescription} />
      ) : (
        <div className="space-y-3">
          {actions.map((action) => (
            <NextActionDashboardCard key={action.id} action={action} />
          ))}
        </div>
      )}
    </section>
  );
}

function NextActionDashboardCard({ action }: { action: NormalizedNextAction }) {
  return (
    <Link
      href={
        action.prospect
          ? `/dashboard/prospects/${action.prospect.id}`
          : "/dashboard/prospects"
      }
      className="block rounded-xl border bg-muted/20 p-4 transition hover:border-primary/30 hover:bg-muted/40"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h4 className="font-medium">{action.title}</h4>
          <p className="mt-1 text-sm text-muted-foreground">
            {action.prospect?.company_name ?? "Unknown prospect"}
          </p>

          {action.due_at ? (
            <p className="mt-2 text-xs text-muted-foreground">
              Due {formatDateTime(action.due_at)}
            </p>
          ) : (
            <p className="mt-2 text-xs text-muted-foreground">No due date</p>
          )}
        </div>

        <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground" />
      </div>
    </Link>
  );
}

function FollowupPanel({
  title,
  followups,
  emptyTitle,
  emptyDescription,
}: {
  title: string;
  followups: FollowupWithProspect[];
  emptyTitle: string;
  emptyDescription: string;
}) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-semibold">{title}</h3>
        <span className="rounded-full border bg-muted/40 px-2 py-0.5 text-xs text-muted-foreground">
          {followups.length}
        </span>
      </div>

      {followups.length === 0 ? (
        <PremiumEmptyState title={emptyTitle} description={emptyDescription} />
      ) : (
        <div className="space-y-3">
          {followups.map((followup) => (
            <FollowupDashboardCard key={followup.id} followup={followup} />
          ))}
        </div>
      )}
    </section>
  );
}

function FollowupDashboardCard({
  followup,
}: {
  followup: FollowupWithProspect;
}) {
  return (
    <Link
      href={
        followup.prospect
          ? `/dashboard/prospects/${followup.prospect.id}`
          : "/dashboard/prospects"
      }
      className="block rounded-xl border bg-muted/20 p-4 transition hover:border-primary/30 hover:bg-muted/40"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h4 className="font-medium">
            {formatAssetType(followup.action_type)}
          </h4>
          <p className="mt-1 text-sm text-muted-foreground">
            {followup.prospect?.company_name ?? "Unknown prospect"}
          </p>

          {followup.next_follow_up_at ? (
            <p className="mt-2 text-xs text-muted-foreground">
              Due {formatDateTime(followup.next_follow_up_at)}
            </p>
          ) : null}
        </div>

        <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground" />
      </div>
    </Link>
  );
}

function ReportSharePanel({
  title,
  shares,
  emptyTitle,
  emptyDescription,
}: {
  title: string;
  shares: NormalizedReportShare[];
  emptyTitle: string;
  emptyDescription: string;
}) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-semibold">{title}</h3>
        <span className="rounded-full border bg-muted/40 px-2 py-0.5 text-xs text-muted-foreground">
          {shares.length}
        </span>
      </div>

      {shares.length === 0 ? (
        <PremiumEmptyState title={emptyTitle} description={emptyDescription} />
      ) : (
        <div className="space-y-3">
          {shares.map((share) => (
            <ReportShareDashboardCard key={share.id} share={share} />
          ))}
        </div>
      )}
    </section>
  );
}

function ReportShareDashboardCard({ share }: { share: NormalizedReportShare }) {
  const lastViewedAt = getLastViewedAt(share.views);

  return (
    <Link
      href={
        share.prospect
          ? `/dashboard/prospects/${share.prospect.id}`
          : "/dashboard/prospects"
      }
      className="block rounded-xl border bg-muted/20 p-4 transition hover:border-primary/30 hover:bg-muted/40"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h4 className="font-medium">
            {share.prospect?.company_name ?? "Unknown prospect"}
          </h4>
          <p className="mt-1 text-sm text-muted-foreground">
            {share.views.length} view{share.views.length === 1 ? "" : "s"}
          </p>

          <p className="mt-2 text-xs text-muted-foreground">
            {lastViewedAt
              ? `Last viewed ${formatDateTime(lastViewedAt)}`
              : `Shared ${formatDateTime(share.created_at)}`}
          </p>
        </div>

        <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground" />
      </div>
    </Link>
  );
}

function normalizeFollowups(
  followups: RawFollowupWithProspect[],
): FollowupWithProspect[] {
  return followups.map((followup) => ({
    id: followup.id,
    prospect_id: followup.prospect_id,
    action_type: followup.action_type,
    content: followup.content,
    outcome: followup.outcome,
    next_follow_up_at: followup.next_follow_up_at,
    created_at: followup.created_at,
    prospect: Array.isArray(followup.prospects)
      ? (followup.prospects[0] ?? null)
      : followup.prospects,
  }));
}

function normalizeNextActions(
  actions: NextActionWithProspect[],
): NormalizedNextAction[] {
  return actions.map((action) => ({
    id: action.id,
    prospect_id: action.prospect_id,
    title: action.title,
    description: action.description,
    due_at: action.due_at,
    is_complete: action.is_complete,
    completed_at: action.completed_at,
    created_at: action.created_at,
    prospect: Array.isArray(action.prospects)
      ? (action.prospects[0] ?? null)
      : action.prospects,
  }));
}

function normalizeReportShares(
  shares: ReportShareWithProspect[],
): NormalizedReportShare[] {
  return shares.map((share) => ({
    id: share.id,
    prospect_id: share.prospect_id,
    token: share.token,
    is_active: share.is_active,
    created_at: share.created_at,
    views: share.report_share_views ?? [],
    prospect: Array.isArray(share.prospects)
      ? (share.prospects[0] ?? null)
      : share.prospects,
  }));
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
  return prospects
    .filter((prospect) => !["won", "lost"].includes(prospect.status))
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

      if (prospect.status === "contacted") {
        score += 10;
        reasons.push("Contacted");
      }

      if (prospect.status === "replied") {
        score += 30;
        reasons.push("Replied");
      }

      if (prospect.status === "call_booked") {
        score += 40;
        reasons.push("Call booked");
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
          reasons.push("Viewed recently");
        } else if (daysSinceView <= 7) {
          score += 8;
          reasons.push("Viewed this week");
        }
      }

      const openActionsForProspect = nextActions.filter(
        (action) => action.prospect_id === prospect.id,
      );

      const openNextActionCount = openActionsForProspect.length;

      if (openNextActionCount > 0) {
        score += Math.min(openNextActionCount * 5, 15);
        reasons.push(
          `${openNextActionCount} open action${
            openNextActionCount === 1 ? "" : "s"
          }`,
        );
      }

      const overdueNextActionCount = openActionsForProspect.filter(
        (action) =>
          action.due_at && new Date(action.due_at).getTime() < Date.now(),
      ).length;

      if (overdueNextActionCount > 0) {
        score += 10;
        reasons.push(
          `${overdueNextActionCount} overdue action${
            overdueNextActionCount === 1 ? "" : "s"
          }`,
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

  return (Date.now() - time) / (1000 * 60 * 60 * 24);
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
