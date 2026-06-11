"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { openai } from "@ai-sdk/openai";
import { generateObject } from "ai";
import { aiAuditSchema } from "@/lib/ai/audit-schema";
import { buildAuditPrompt } from "@/lib/ai/audit-prompt";
import type { Prospect } from "@/types/prospect";

function cleanString(value: FormDataEntryValue | null) {
  const stringValue = String(value ?? "").trim();
  return stringValue.length > 0 ? stringValue : null;
}

function requiredString(value: FormDataEntryValue | null, fieldName: string) {
  const stringValue = String(value ?? "").trim();

  if (!stringValue) {
    throw new Error(`${fieldName} is required`);
  }

  return stringValue;
}

function getScore(value: FormDataEntryValue | null) {
  const rawValue = String(value ?? "").trim();

  if (!rawValue) {
    return null;
  }

  const score = Number(rawValue);

  if (Number.isNaN(score)) {
    return null;
  }

  if (score < 0) {
    return 0;
  }

  if (score > 100) {
    return 100;
  }

  return score;
}

export async function createAuditAction(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login");
  }

  const prospectId = requiredString(formData.get("prospect_id"), "Prospect ID");

  const { data: prospect, error: prospectError } = await supabase
    .from("prospects")
    .select("id, user_id")
    .eq("id", prospectId)
    .eq("user_id", user.id)
    .single();

  if (prospectError || !prospect) {
    throw new Error("Prospect not found or access denied");
  }

  const payload = {
    user_id: user.id,
    prospect_id: prospectId,
    website_url: cleanString(formData.get("website_url")),
    overall_score: getScore(formData.get("overall_score")),
    website_quality: cleanString(formData.get("website_quality")),
    trust_issues: cleanString(formData.get("trust_issues")),
    conversion_issues: cleanString(formData.get("conversion_issues")),
    missed_opportunities: cleanString(formData.get("missed_opportunities")),
    suggested_offer_angle: cleanString(formData.get("suggested_offer_angle")),
    recommended_next_step: cleanString(formData.get("recommended_next_step")),
    ai_analysis_json: {
      source: "manual",
      phase: "6A",
    },
  };

  const { error } = await supabase.from("audits").insert(payload);

  if (error) {
    throw new Error(error.message);
  }

  await supabase
    .from("prospects")
    .update({ status: "audited" })
    .eq("id", prospectId)
    .eq("user_id", user.id)
    .in("status", ["new", "researched"]);

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/prospects");
  revalidatePath(`/dashboard/prospects/${prospectId}`);

  redirect(`/dashboard/prospects/${prospectId}`);
}

export async function generateAIAuditAction(formData: FormData) {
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

  const { object } = await generateObject({
    model: openai("gpt-4o-mini"),
    schema: aiAuditSchema,
    system:
      "You are a practical local-business website auditor. Return only structured audit fields that match the schema.",
    prompt: buildAuditPrompt(prospect),
  });

  const { error: insertError } = await supabase.from("audits").insert({
    user_id: user.id,
    prospect_id: prospect.id,
    website_url: prospect.website_url,
    overall_score: object.overall_score,
    website_quality: object.website_quality,
    trust_issues: object.trust_issues,
    conversion_issues: object.conversion_issues,
    missed_opportunities: object.missed_opportunities,
    suggested_offer_angle: object.suggested_offer_angle,
    recommended_next_step: object.recommended_next_step,
    ai_analysis_json: {
      source: "ai",
      model: "gpt-4o-mini",
      phase: "6B",
      generated_at: new Date().toISOString(),
    },
  });

  if (insertError) {
    throw new Error(insertError.message);
  }

  await supabase
    .from("prospects")
    .update({ status: "audited" })
    .eq("id", prospect.id)
    .eq("user_id", user.id)
    .in("status", ["new", "researched"]);

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/prospects");
  revalidatePath(`/dashboard/prospects/${prospect.id}`);

  redirect(`/dashboard/prospects/${prospect.id}`);
}

export async function deleteAuditAction(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login");
  }

  const id = requiredString(formData.get("id"), "Audit ID");
  const prospectId = requiredString(formData.get("prospect_id"), "Prospect ID");

  const { error } = await supabase
    .from("audits")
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
