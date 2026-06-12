import { createClient } from "@/lib/supabase/server";
import type { Prospect } from "@/types/prospect";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { ReportShell } from "@/components/reports/report-shell";
import { ReportSection } from "@/components/reports/report-section";
import { ReportMetricCard } from "@/components/reports/report-metric-card";
import { ReportFindingCard } from "@/components/reports/report-finding-card";
import { BarChart3, Eye, Target } from "lucide-react";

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

  const [prospectResult, latestAuditResult] = await Promise.all([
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
  ]);

  if (prospectResult.error || !prospectResult.data) {
    notFound();
  }

  if (latestAuditResult.error) {
    throw new Error(latestAuditResult.error.message);
  }

  const prospect = prospectResult.data as Prospect;
  const latestAudit = latestAuditResult.data as Audit | null;

  return (
    <ReportShell
      title={`${prospect.company_name} Lead Recovery Report`}
      subtitle={`${prospect.trade ?? "Contractor"}${
        prospect.city ? ` • ${prospect.city}` : ""
      }`}
      eyebrow="Contractor Lead Recovery"
    >
      <section className="grid gap-4 md:grid-cols-3">
        <ReportMetricCard
          label="Audit Score"
          value={latestAudit?.overall_score ?? "—"}
          description="A snapshot of the current lead recovery opportunity."
          icon={BarChart3}
        />

        <ReportMetricCard
          label="Main Opportunity"
          value="Faster Follow-Up"
          description="Most lost leads happen when response is delayed, unclear, or inconsistent."
          icon={Target}
        />

        <ReportMetricCard
          label="Priority"
          value="High Impact"
          description="Small process improvements can recover jobs already coming in."
          icon={Eye}
        />
      </section>

      <ReportSection
        title="What We Found"
        description="These are the main areas where potential customers may be dropping off before booking."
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
        title="Suggested Fix"
        description="The recommended first move based on the audit."
      >
        <div className="rounded-2xl border bg-background/50 p-6">
          <p className="whitespace-pre-wrap text-base leading-7 text-muted-foreground">
            {latestAudit?.recommended_next_step ||
              "A recommended next step has not been added yet."}
          </p>
        </div>
      </ReportSection>

      <ReportSection
        title="Why This Matters"
        description="Lead recovery is usually about small response improvements, not a complete rebuild."
      >
        <div className="rounded-2xl border bg-background/50 p-6">
          <p className="text-base leading-7 text-muted-foreground">
            When a potential customer calls, submits a form, or requests an
            estimate, the first few minutes matter. A simple system for missed
            calls, fast replies, clear intake, and consistent follow-up can help
            recover opportunities that are already coming in.
          </p>
        </div>
      </ReportSection>

      <ReportSection
        title="Next Step"
        description="A simple way to turn this into action."
      >
        <div className="rounded-2xl border bg-primary p-6 text-primary-foreground">
          <h3 className="text-xl font-semibold">Want help fixing this?</h3>

          <p className="mt-2 text-sm leading-6 opacity-90">
            I can help set up a simple lead response system so new inquiries are
            captured, followed up with, and easier to turn into booked
            estimates.
          </p>
        </div>
      </ReportSection>
    </ReportShell>
  );
}
