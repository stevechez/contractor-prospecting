"use server";

import { openai } from "@ai-sdk/openai";
import { generateObject } from "ai";
import { aiOutreachSchema } from "@/lib/ai/outreach-schema";
import { buildOutreachPrompt } from "@/lib/ai/outreach-prompt";
import { createClient } from "@/lib/supabase/server";
import type { Prospect } from "@/types/prospect";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { aiLandingPageSchema } from "@/lib/ai/landing-page-schema";
import { buildLandingPagePrompt } from "@/lib/ai/landing-page-prompt";
import { aiReportFollowUpSchema } from "@/lib/ai/report-follow-up-schema";
import { buildReportFollowUpPrompt } from "@/lib/ai/report-follow-up-prompt";

function requiredString(value: FormDataEntryValue | null, fieldName: string) {
  const stringValue = String(value ?? "").trim();

  if (!stringValue) {
    throw new Error(`${fieldName} is required`);
  }

  return stringValue;
}

type LatestAudit = {
  id: string;
  overall_score: number | null;
  website_quality: string | null;
  trust_issues: string | null;
  conversion_issues: string | null;
  missed_opportunities: string | null;
  suggested_offer_angle: string | null;
  recommended_next_step: string | null;
};

export async function generateOutreachAssetsAction(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login");
  }

  const prospectId = requiredString(formData.get("prospect_id"), "Prospect ID");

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
    .eq("id", prospectId)
    .eq("user_id", user.id)
    .single();

  if (prospectError || !prospectData) {
    throw new Error("Prospect not found or access denied");
  }

  if (!process.env.OPENAI_API_KEY) {
    throw new Error("Missing OPENAI_API_KEY");
  }

  const prospect = prospectData as Prospect;

  const { data: latestAuditData, error: auditError } = await supabase
    .from("audits")
    .select(
      `
      id,
      overall_score,
      website_quality,
      trust_issues,
      conversion_issues,
      missed_opportunities,
      suggested_offer_angle,
      recommended_next_step
    `,
    )
    .eq("prospect_id", prospect.id)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (auditError) {
    throw new Error(auditError.message);
  }

  const latestAudit = latestAuditData as LatestAudit | null;

  const { object } = await generateObject({
    model: openai("gpt-4o-mini"),
    schema: aiOutreachSchema,
    system:
      "You are a practical, ethical local-business outreach strategist. Generate concise, human outreach assets that do not sound spammy.",
    prompt: buildOutreachPrompt({
      prospect,
      latestAudit,
    }),
  });

  const assetsToInsert = [
    {
      user_id: user.id,
      prospect_id: prospect.id,
      audit_id: latestAudit?.id ?? null,
      asset_type: "sms_opener",
      title: "SMS Opener",
      content: object.sms_opener,
      metadata_json: {
        source: "ai",
        model: "gpt-4o-mini",
        phase: "7",
      },
    },
    {
      user_id: user.id,
      prospect_id: prospect.id,
      audit_id: latestAudit?.id ?? null,
      asset_type: "cold_email",
      title: object.cold_email_subject,
      content: object.cold_email_body,
      metadata_json: {
        source: "ai",
        model: "gpt-4o-mini",
        phase: "7",
      },
    },
    {
      user_id: user.id,
      prospect_id: prospect.id,
      audit_id: latestAudit?.id ?? null,
      asset_type: "voicemail_script",
      title: "Voicemail Script",
      content: object.voicemail_script,
      metadata_json: {
        source: "ai",
        model: "gpt-4o-mini",
        phase: "7",
      },
    },
    {
      user_id: user.id,
      prospect_id: prospect.id,
      audit_id: latestAudit?.id ?? null,
      asset_type: "follow_up_1",
      title: "Follow-up 1",
      content: object.follow_up_1,
      metadata_json: {
        source: "ai",
        model: "gpt-4o-mini",
        phase: "7",
      },
    },
    {
      user_id: user.id,
      prospect_id: prospect.id,
      audit_id: latestAudit?.id ?? null,
      asset_type: "follow_up_2",
      title: "Follow-up 2",
      content: object.follow_up_2,
      metadata_json: {
        source: "ai",
        model: "gpt-4o-mini",
        phase: "7",
      },
    },
  ];

  const { error: insertError } = await supabase
    .from("generated_assets")
    .insert(assetsToInsert);

  if (insertError) {
    throw new Error(insertError.message);
  }

  await supabase
    .from("prospects")
    .update({ status: "contacted" })
    .eq("id", prospect.id)
    .eq("user_id", user.id)
    .in("status", ["new", "researched", "audited"]);

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/prospects");
  revalidatePath(`/dashboard/prospects/${prospect.id}`);

  redirect(`/dashboard/prospects/${prospect.id}`);
}

export async function generateLandingPageCopyAction(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login");
  }

  const prospectId = requiredString(formData.get("prospect_id"), "Prospect ID");

  if (!process.env.OPENAI_API_KEY) {
    throw new Error("Missing OPENAI_API_KEY");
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
    .eq("id", prospectId)
    .eq("user_id", user.id)
    .single();

  if (prospectError || !prospectData) {
    throw new Error("Prospect not found or access denied");
  }

  const prospect = prospectData as Prospect;

  const [latestAuditResult, recentNotesResult] = await Promise.all([
    supabase
      .from("audits")
      .select(
        `
        id,
        overall_score,
        website_quality,
        trust_issues,
        conversion_issues,
        missed_opportunities,
        suggested_offer_angle,
        recommended_next_step
      `,
      )
      .eq("prospect_id", prospect.id)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),

    supabase
      .from("notes")
      .select(
        `
        title,
        raw_text,
        created_at
      `,
      )
      .eq("prospect_id", prospect.id)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(8),
  ]);

  if (latestAuditResult.error) {
    throw new Error(latestAuditResult.error.message);
  }

  if (recentNotesResult.error) {
    throw new Error(recentNotesResult.error.message);
  }

  const { object } = await generateObject({
    model: openai("gpt-4o-mini"),
    schema: aiLandingPageSchema,
    system:
      "You are a practical landing page copywriter for local service businesses. Generate clear, credible, fact-safe copy.",
    prompt: buildLandingPagePrompt({
      prospect,
      latestAudit: latestAuditResult.data ?? null,
      recentNotes: recentNotesResult.data ?? [],
    }),
  });

  const content = formatLandingPageCopy(object);

  const { error: insertError } = await supabase
    .from("generated_assets")
    .insert({
      user_id: user.id,
      prospect_id: prospect.id,
      audit_id: latestAuditResult.data?.id ?? null,
      asset_type: "landing_page_copy",
      title: object.page_title,
      content,
      metadata_json: {
        source: "ai",
        model: "gpt-4o-mini",
        phase: "15",
        generated_at: new Date().toISOString(),
      },
    });

  if (insertError) {
    throw new Error(insertError.message);
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/prospects");
  revalidatePath(`/dashboard/prospects/${prospect.id}`);

  redirect(`/dashboard/prospects/${prospect.id}`);
}

export async function generateReportFollowUpAction(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login");
  }

  const prospectId = requiredString(formData.get("prospect_id"), "Prospect ID");

  if (!process.env.OPENAI_API_KEY) {
    throw new Error("Missing OPENAI_API_KEY");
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
    .eq("id", prospectId)
    .eq("user_id", user.id)
    .single();

  if (prospectError || !prospectData) {
    throw new Error("Prospect not found or access denied");
  }

  const prospect = prospectData as Prospect;

  const [latestAuditResult, activeShareResult, recentNotesResult] =
    await Promise.all([
      supabase
        .from("audits")
        .select(
          `
          overall_score,
          website_quality,
          trust_issues,
          conversion_issues,
          missed_opportunities,
          suggested_offer_angle,
          recommended_next_step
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
        .from("notes")
        .select(
          `
          title,
          raw_text,
          created_at
        `,
        )
        .eq("prospect_id", prospect.id)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(8),
    ]);

  if (latestAuditResult.error) {
    throw new Error(latestAuditResult.error.message);
  }

  if (activeShareResult.error) {
    throw new Error(activeShareResult.error.message);
  }

  if (recentNotesResult.error) {
    throw new Error(recentNotesResult.error.message);
  }

  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
    "http://localhost:3000";

  const activeShare = activeShareResult.data;

  const publicUrl = activeShare
    ? `${baseUrl}/report/${activeShare.token}`
    : null;

  const { object } = await generateObject({
    model: openai("gpt-4o-mini"),
    schema: aiReportFollowUpSchema,
    system:
      "You are a practical sales follow-up assistant for local service business outreach.",
    prompt: buildReportFollowUpPrompt({
      prospect,
      latestAudit: latestAuditResult.data ?? null,
      activeShare: activeShare ?? null,
      recentNotes: recentNotesResult.data ?? [],
      publicUrl,
    }),
  });

  const content = formatReportFollowUpCopy({
    smsMessage: object.sms_message,
    emailSubject: object.email_subject,
    emailBody: object.email_body,
    suggestedNextAction: object.suggested_next_action,
  });

  const { error: insertError } = await supabase
    .from("generated_assets")
    .insert({
      user_id: user.id,
      prospect_id: prospect.id,
      audit_id: null,
      asset_type: "report_follow_up",
      title: object.message_title,
      content,
      metadata_json: {
        source: "ai",
        model: "gpt-4o-mini",
        phase: "20",
        generated_at: new Date().toISOString(),
        report_view_count: activeShare?.report_share_views?.length ?? 0,
        has_public_report_link: Boolean(activeShare),
      },
    });

  if (insertError) {
    throw new Error(insertError.message);
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/prospects");
  revalidatePath(`/dashboard/prospects/${prospect.id}`);
  revalidatePath(`/dashboard/prospects/${prospect.id}/preview`);

  redirect(`/dashboard/prospects/${prospect.id}`);
}

function formatReportFollowUpCopy({
  smsMessage,
  emailSubject,
  emailBody,
  suggestedNextAction,
}: {
  smsMessage: string;
  emailSubject: string;
  emailBody: string;
  suggestedNextAction: string;
}) {
  return `## SMS Follow-Up

${smsMessage}

---

## Email Subject

${emailSubject}

---

## Email Body

${emailBody}

---

## Suggested Next Action

${suggestedNextAction}
`;
}

function formatLandingPageCopy(copy: {
  page_title: string;
  hero_headline: string;
  hero_subheadline: string;
  primary_cta: string;
  trust_section: string;
  services_section: string;
  why_choose_us_section: string;
  process_section: string;
  final_cta_section: string;
  meta_description: string;
}) {
  return `# ${copy.page_title}

## Hero

### ${copy.hero_headline}

${copy.hero_subheadline}

Primary CTA: ${copy.primary_cta}

---

## Trust Section

${copy.trust_section}

---

## Services / Offer

${copy.services_section}

---

## Why Choose Us

${copy.why_choose_us_section}

---

## Simple Process

${copy.process_section}

---

## Final CTA

${copy.final_cta_section}

---

## Meta Description

${copy.meta_description}
`;
}

export async function deleteGeneratedAssetAction(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login");
  }

  const id = requiredString(formData.get("id"), "Generated asset ID");
  const prospectId = requiredString(formData.get("prospect_id"), "Prospect ID");

  const { error } = await supabase
    .from("generated_assets")
    .delete()
    .eq("id", id)
    .eq("prospect_id", prospectId)
    .eq("user_id", user.id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath(`/dashboard/prospects/${prospectId}`);

  redirect(`/dashboard/prospects/${prospectId}`);
}
