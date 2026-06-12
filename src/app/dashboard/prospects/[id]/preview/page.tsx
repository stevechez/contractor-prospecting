import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import type { Prospect } from "@/types/prospect";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ReportShareControls } from "@/components/dashboard/report-share-controls";
import { GenerateReportFollowUpButton } from "@/components/dashboard/generate-report-follow-up-button";
import { ReportShell } from "@/components/reports/report-shell";
import { ReportSection } from "@/components/reports/report-section";
import { ReportMetricCard } from "@/components/reports/report-metric-card";
import { ReportFindingCard } from "@/components/reports/report-finding-card";
import { BarChart3, Eye, Target } from "lucide-react";

type PreviewPageProps = {
  params: Promise<{
    id: string;
  }>;
};

type Audit = {
  id: string;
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

export default async function ProspectPreviewPage({
  params,
}: PreviewPageProps) {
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

  const [latestAuditResult, activeShareResult, assetsResult] =
    await Promise.all([
      supabase
        .from("audits")
        .select(
          `
        id,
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
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),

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
    ]);

  if (latestAuditResult.error) {
    throw new Error(latestAuditResult.error.message);
  }

  if (assetsResult.error) {
    throw new Error(assetsResult.error.message);
  }

  if (activeShareResult.error) {
    throw new Error(activeShareResult.error.message);
  }

  const latestAudit = latestAuditResult.data as Audit | null;
  const assets = (assetsResult.data ?? []) as GeneratedAsset[];
  const activeShare = activeShareResult.data as ActiveShare | null;

  const outreachAssets = assets.filter((asset) =>
    [
      "sms_opener",
      "cold_email",
      "voicemail_script",
      "follow_up_1",
      "follow_up_2",
    ].includes(asset.asset_type),
  );

  const landingPageAssets = assets.filter(
    (asset) => asset.asset_type === "landing_page_copy",
  );

  const latestLandingPage = landingPageAssets[0] ?? null;

  return (
    <ReportShell
      title={`${prospect.company_name} Lead Recovery Report`}
      subtitle={`${prospect.trade ?? "Contractor"}${
        prospect.city ? ` • ${prospect.city}` : ""
      }`}
      backHref={`/dashboard/prospects/${prospect.id}`}
      backLabel="Back to prospect"
    >
      <ReportShareControls prospectId={prospect.id} activeShare={activeShare} />

      <section className="grid gap-4 md:grid-cols-3">
        <ReportMetricCard
          label="Audit Score"
          value={latestAudit?.overall_score ?? "—"}
          description="Overall opportunity score based on the current audit."
          icon={BarChart3}
        />

        <ReportMetricCard
          label="Primary Opportunity"
          value="Lead Recovery"
          description="Missed calls, slow replies, weak follow-up, and poor intake create lost revenue."
          icon={Target}
        />

        <ReportMetricCard
          label="Report Type"
          value="Preview"
          description="Internal preview before sharing this report publicly."
          icon={Eye}
        />
      </section>

      <ReportSection
        title="Executive Summary"
        description="A simple overview of where this contractor may be losing leads and what to fix first."
      >
        <div className="rounded-2xl border bg-background/50 p-5">
          <p className="whitespace-pre-wrap text-sm leading-7 text-muted-foreground">
            {latestAudit?.recommended_next_step ||
              latestAudit?.suggested_offer_angle ||
              "No executive summary has been generated yet. Create or generate an audit first."}
          </p>
        </div>
      </ReportSection>

      <ReportSection
        title="Lead Leak Findings"
        description="The most important friction points that may be causing prospects to leave before booking."
      >
        <div className="grid gap-4 md:grid-cols-2">
          <ReportFindingCard
            title="Website Quality"
            value={latestAudit?.website_quality}
          />

          <ReportFindingCard
            title="Trust Issues"
            value={latestAudit?.trust_issues}
            tone="warning"
          />

          <ReportFindingCard
            title="Conversion Issues"
            value={latestAudit?.conversion_issues}
            tone="warning"
          />

          <ReportFindingCard
            title="Missed Opportunities"
            value={latestAudit?.missed_opportunities}
            tone="warning"
          />
        </div>
      </ReportSection>

      <ReportSection
        title="Recommended Next Step"
        description="The highest-leverage action to improve lead response and conversion."
      >
        <div className="rounded-2xl border bg-background/50 p-6">
          <p className="whitespace-pre-wrap text-base leading-7 text-muted-foreground">
            {latestAudit?.recommended_next_step ||
              "Create an audit to generate a recommended next step."}
          </p>
        </div>
      </ReportSection>

      <ReportSection
        title="Outreach Package"
        description="Generated outreach copy you can use when contacting this prospect."
      >
        {outreachAssets.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No outreach assets have been generated yet.
          </p>
        ) : (
          <div className="space-y-4">
            {outreachAssets.map((asset) => (
              <div
                key={asset.id}
                className="rounded-2xl border bg-background/50 p-5"
              >
                <div className="mb-3 flex flex-col justify-between gap-1 md:flex-row">
                  <h3 className="font-semibold">
                    {asset.title ?? formatAssetType(asset.asset_type)}
                  </h3>

                  <p className="text-xs font-medium text-muted-foreground">
                    {formatAssetType(asset.asset_type)}
                  </p>
                </div>

                <p className="whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
                  {asset.content}
                </p>
              </div>
            ))}
          </div>
        )}
      </ReportSection>

      <ReportSection
        title="Landing Page Draft"
        description="Optional landing page copy generated for this prospect."
      >
        {latestLandingPage ? (
          <pre className="whitespace-pre-wrap rounded-2xl border bg-background/50 p-5 text-sm leading-6 text-muted-foreground">
            {latestLandingPage.content}
          </pre>
        ) : (
          <p className="text-sm text-muted-foreground">
            No landing page copy has been generated yet.
          </p>
        )}
      </ReportSection>

      <ReportSection
        title="Follow Up From This Report"
        description="Generate a follow-up message based on whether this report was viewed."
      >
        <div className="flex flex-col justify-between gap-4 rounded-2xl border bg-background/50 p-5 md:flex-row md:items-center">
          <div>
            <h3 className="font-semibold">Report follow-up</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Use this after sharing the report or after a prospect opens it.
            </p>
          </div>

          <GenerateReportFollowUpButton prospectId={prospect.id} />
        </div>
      </ReportSection>

      <ReportSection
        title="Next Step"
        description="Use this report to decide whether the prospect is worth contacting and what angle to lead with."
      >
        <div className="rounded-2xl border bg-primary p-6 text-primary-foreground">
          <h3 className="text-xl font-semibold">
            Ready to continue this prospect?
          </h3>

          <p className="mt-2 text-sm leading-6 opacity-90">
            Return to the prospect workspace to edit the audit, generate assets,
            log follow-ups, or create the next action.
          </p>

          <div className="mt-5">
            <Button asChild variant="secondary">
              <Link href={`/dashboard/prospects/${prospect.id}`}>
                Return to Prospect Workspace
              </Link>
            </Button>
          </div>
        </div>
      </ReportSection>
    </ReportShell>
  );
}

function PreviewCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border bg-background p-6 shadow-sm">
      <h2 className="text-xl font-bold tracking-tight">{title}</h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function PreviewBlock({
  label,
  value,
}: {
  label: string;
  value: string | null;
}) {
  return (
    <div>
      <h3 className="text-sm font-semibold">{label}</h3>
      <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">
        {value || "—"}
      </p>
    </div>
  );
}

function EmptyPreviewText({ text }: { text: string }) {
  return <p className="text-sm text-muted-foreground">{text}</p>;
}

function formatAssetType(value: string) {
  return value
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
