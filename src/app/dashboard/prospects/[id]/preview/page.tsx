import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import type { Prospect } from "@/types/prospect";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ReportShareControls } from "@/components/dashboard/report-share-controls";
import { GenerateReportFollowUpButton } from "@/components/dashboard/generate-report-follow-up-button";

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
    <div className="min-h-screen bg-muted/30">
      <header className="border-b bg-background">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
          <div>
            <p className="text-sm font-semibold">Client Preview</p>
            <p className="text-xs text-muted-foreground">
              {prospect.company_name}
            </p>
          </div>

          <div className="flex gap-2">
            <Button asChild variant="outline" size="sm">
              <Link href={`/dashboard/prospects/${prospect.id}`}>
                Back to prospect
              </Link>
            </Button>

            <Button asChild size="sm">
              <Link href={`/dashboard/prospects/${prospect.id}#assets`}>
                Edit assets
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-8 px-4 py-8">
        <ReportShareControls
          prospectId={prospect.id}
          activeShare={activeShare}
        />

        <section className="rounded-2xl border bg-background p-6 shadow-sm">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <h2 className="text-lg font-semibold">
                Follow Up From This Report
              </h2>
              <p className="text-sm text-muted-foreground">
                Generate a follow-up message based on whether this report was
                viewed.
              </p>
            </div>

            <GenerateReportFollowUpButton prospectId={prospect.id} />
          </div>
        </section>

        <section className="rounded-2xl border bg-background p-8 shadow-sm">
          <p className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
            Local Business Growth Report
          </p>

          <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_180px] lg:items-start">
            <div>
              <h1 className="text-4xl font-bold tracking-tight">
                {prospect.company_name}
              </h1>

              <p className="mt-3 text-lg text-muted-foreground">
                {prospect.trade ?? "Local service business"}
                {prospect.city ? ` serving ${prospect.city}` : ""}
              </p>

              {prospect.notes_summary ? (
                <p className="mt-6 max-w-3xl whitespace-pre-wrap text-muted-foreground">
                  {prospect.notes_summary}
                </p>
              ) : null}
            </div>

            <div className="rounded-xl border bg-muted/30 p-5 text-center">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                Audit Score
              </p>
              <p className="mt-2 text-4xl font-bold">
                {latestAudit?.overall_score ?? "—"}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">out of 100</p>
            </div>
          </div>
        </section>
        <section className="grid gap-6 lg:grid-cols-2">
          <PreviewCard title="Current Website / Presence">
            {latestAudit ? (
              <div className="space-y-4">
                <PreviewBlock
                  label="Website Quality"
                  value={latestAudit.website_quality}
                />
                <PreviewBlock
                  label="Trust Issues"
                  value={latestAudit.trust_issues}
                />
                <PreviewBlock
                  label="Conversion Issues"
                  value={latestAudit.conversion_issues}
                />
              </div>
            ) : (
              <EmptyPreviewText text="No audit has been generated yet." />
            )}
          </PreviewCard>

          <PreviewCard title="Opportunity">
            {latestAudit ? (
              <div className="space-y-4">
                <PreviewBlock
                  label="Missed Opportunities"
                  value={latestAudit.missed_opportunities}
                />
                <PreviewBlock
                  label="Suggested Offer Angle"
                  value={latestAudit.suggested_offer_angle}
                />
                <PreviewBlock
                  label="Recommended Next Step"
                  value={latestAudit.recommended_next_step}
                />
              </div>
            ) : (
              <EmptyPreviewText text="Generate an audit to show the opportunity section." />
            )}
          </PreviewCard>
        </section>
        <PreviewCard title="Outreach Package">
          {outreachAssets.length === 0 ? (
            <EmptyPreviewText text="No outreach assets have been generated yet." />
          ) : (
            <div className="space-y-4">
              {outreachAssets.map((asset) => (
                <div
                  key={asset.id}
                  className="rounded-lg border bg-muted/20 p-4"
                >
                  <div className="mb-2 flex flex-col justify-between gap-1 md:flex-row">
                    <h3 className="font-semibold">
                      {asset.title ?? formatAssetType(asset.asset_type)}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {formatAssetType(asset.asset_type)}
                    </p>
                  </div>

                  <p className="whitespace-pre-wrap text-sm text-muted-foreground">
                    {asset.content}
                  </p>
                </div>
              ))}
            </div>
          )}
        </PreviewCard>
        <PreviewCard title="Landing Page Draft">
          {latestLandingPage ? (
            <article className="prose prose-sm max-w-none dark:prose-invert">
              <pre className="whitespace-pre-wrap rounded-lg bg-muted p-5 text-sm">
                {latestLandingPage.content}
              </pre>
            </article>
          ) : (
            <EmptyPreviewText text="No landing page copy has been generated yet." />
          )}
        </PreviewCard>
        <section className="rounded-2xl border bg-background p-8 text-center shadow-sm">
          <h2 className="text-2xl font-bold tracking-tight">Next Step</h2>
          <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
            Use this report to decide whether the prospect is worth contacting,
            what angle to lead with, and what asset to show them first.
          </p>

          <div className="mt-6">
            <Button asChild>
              <Link href={`/dashboard/prospects/${prospect.id}`}>
                Return to Prospect Workspace
              </Link>
            </Button>
          </div>
        </section>
      </main>
    </div>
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
