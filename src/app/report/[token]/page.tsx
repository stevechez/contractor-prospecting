import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import type { Prospect } from "@/types/prospect";
import { notFound } from "next/navigation";
import { headers } from "next/headers";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

type PublicReportPageProps = {
  params: Promise<{
    token: string;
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

type ReportShare = {
  id: string;
  prospect_id: string;
  token: string;
  is_active: boolean;
  expires_at: string | null;
};

export default async function PublicReportPage({
  params,
}: PublicReportPageProps) {
  const { token } = await params;

  const supabase = await createClient();

  const { data: shareData, error: shareError } = await supabase
    .from("report_shares")
    .select(
      `
      id,
      prospect_id,
      token,
      is_active,
      expires_at
    `,
    )
    .eq("token", token)
    .eq("is_active", true)
    .maybeSingle();

  if (shareError || !shareData) {
    notFound();
  }

  const share = shareData as ReportShare;

  if (share.expires_at && new Date(share.expires_at).getTime() < Date.now()) {
    notFound();
  }

  const headersList = await headers();
  const userAgent = headersList.get("user-agent");
  const referrer = headersList.get("referer");

  const { error: viewInsertError } = await supabase.rpc(
    "record_report_share_view",
    {
      p_token: token,
      p_user_agent: userAgent,
      p_referrer: referrer,
    },
  );

  if (viewInsertError) {
    console.error("Failed to record report view:", viewInsertError.message);
  }

  const [prospectResult, latestAuditResult, assetsResult] = await Promise.all([
    supabase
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
      .eq("id", share.prospect_id)
      .single(),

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
      .eq("prospect_id", share.prospect_id)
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
      .eq("prospect_id", share.prospect_id)
      .order("created_at", { ascending: false }),
  ]);

  if (prospectResult.error || !prospectResult.data) {
    notFound();
  }

  if (latestAuditResult.error) {
    throw new Error(latestAuditResult.error.message);
  }

  if (assetsResult.error) {
    throw new Error(assetsResult.error.message);
  }

  const prospect = prospectResult.data as Prospect;
  const latestAudit = latestAuditResult.data as Audit | null;
  const assets = (assetsResult.data ?? []) as GeneratedAsset[];

  const landingPageAssets = assets.filter(
    (asset) => asset.asset_type === "landing_page_copy",
  );
  const latestLandingPage = landingPageAssets[0] ?? null;

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="border-b bg-background">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
          <div>
            <p className="text-sm font-semibold">Business Growth Report</p>
            <p className="text-xs text-muted-foreground">
              Prepared for {prospect.company_name}
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-8 px-4 py-8">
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
          <PublicReportCard title="Current Website / Presence">
            {latestAudit ? (
              <div className="space-y-4">
                <PublicReportBlock
                  label="Website Quality"
                  value={latestAudit.website_quality}
                />
                <PublicReportBlock
                  label="Trust Issues"
                  value={latestAudit.trust_issues}
                />
                <PublicReportBlock
                  label="Conversion Issues"
                  value={latestAudit.conversion_issues}
                />
              </div>
            ) : (
              <EmptyReportText text="No audit is available yet." />
            )}
          </PublicReportCard>

          <PublicReportCard title="Opportunity">
            {latestAudit ? (
              <div className="space-y-4">
                <PublicReportBlock
                  label="Missed Opportunities"
                  value={latestAudit.missed_opportunities}
                />
                <PublicReportBlock
                  label="Suggested Offer Angle"
                  value={latestAudit.suggested_offer_angle}
                />
                <PublicReportBlock
                  label="Recommended Next Step"
                  value={latestAudit.recommended_next_step}
                />
              </div>
            ) : (
              <EmptyReportText text="No opportunity section is available yet." />
            )}
          </PublicReportCard>
        </section>

        <PublicReportCard title="Landing Page Draft">
          {latestLandingPage ? (
            <pre className="whitespace-pre-wrap rounded-lg bg-muted p-5 text-sm">
              {latestLandingPage.content}
            </pre>
          ) : (
            <EmptyReportText text="No landing page draft is available yet." />
          )}
        </PublicReportCard>

        <section className="rounded-2xl border bg-background p-8 text-center shadow-sm">
          <h2 className="text-2xl font-bold tracking-tight">
            Recommended Next Step
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
            Review the opportunities above and decide whether the current online
            presence is helping or hurting estimate requests, trust, and local
            customer conversion.
          </p>

          {prospect.website_url ? (
            <div className="mt-6">
              <Button asChild>
                <a href={prospect.website_url} target="_blank" rel="noreferrer">
                  Visit Current Website
                </a>
              </Button>
            </div>
          ) : null}
        </section>
      </main>
    </div>
  );
}

function PublicReportCard({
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

function PublicReportBlock({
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

function EmptyReportText({ text }: { text: string }) {
  return <p className="text-sm text-muted-foreground">{text}</p>;
}
