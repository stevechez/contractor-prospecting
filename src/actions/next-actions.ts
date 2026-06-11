"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { openai } from "@ai-sdk/openai";
import { generateObject } from "ai";
import { aiNextActionSchema } from "@/lib/ai/next-action-schema";
import { buildNextActionPrompt } from "@/lib/ai/next-action-prompt";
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

function getDateTime(value: FormDataEntryValue | null) {
  const stringValue = String(value ?? "").trim();

  if (!stringValue) {
    return null;
  }

  const date = new Date(stringValue);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return date.toISOString();
}

export async function createNextActionAction(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login");
  }

  const prospectId = requiredString(formData.get("prospect_id"), "Prospect ID");
  const title = requiredString(formData.get("title"), "Title");

  const { data: prospect, error: prospectError } = await supabase
    .from("prospects")
    .select("id")
    .eq("id", prospectId)
    .eq("user_id", user.id)
    .single();

  if (prospectError || !prospect) {
    throw new Error("Prospect not found or access denied");
  }

  const { error } = await supabase.from("next_actions").insert({
    user_id: user.id,
    prospect_id: prospectId,
    title,
    description: cleanString(formData.get("description")),
    due_at: getDateTime(formData.get("due_at")),
  });

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/prospects/${prospectId}`);

  redirect(`/dashboard/prospects/${prospectId}`);
}

export async function suggestNextActionAction(formData: FormData) {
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

  const [
    latestAuditResult,
    recentAssetsResult,
    recentFollowupsResult,
    recentNotesResult,
    openNextActionsResult,
  ] = await Promise.all([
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
      .from("generated_assets")
      .select(
        `
        asset_type,
        title,
        content,
        created_at
      `,
      )
      .eq("prospect_id", prospect.id)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(8),

    supabase
      .from("followups")
      .select(
        `
        action_type,
        content,
        outcome,
        next_follow_up_at,
        created_at
      `,
      )
      .eq("prospect_id", prospect.id)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(8),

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

    supabase
      .from("next_actions")
      .select(
        `
        title,
        description,
        due_at,
        created_at
      `,
      )
      .eq("prospect_id", prospect.id)
      .eq("user_id", user.id)
      .eq("is_complete", false)
      .order("created_at", { ascending: false })
      .limit(8),
  ]);

  if (latestAuditResult.error) {
    throw new Error(latestAuditResult.error.message);
  }

  if (recentAssetsResult.error) {
    throw new Error(recentAssetsResult.error.message);
  }

  if (recentFollowupsResult.error) {
    throw new Error(recentFollowupsResult.error.message);
  }

  if (recentNotesResult.error) {
    throw new Error(recentNotesResult.error.message);
  }

  if (openNextActionsResult.error) {
    throw new Error(openNextActionsResult.error.message);
  }

  const { object } = await generateObject({
    model: openai("gpt-4o-mini"),
    schema: aiNextActionSchema,
    system:
      "You are a practical sales operations assistant. Suggest one specific next action for a local business prospecting workflow.",
    prompt: buildNextActionPrompt({
      prospect,
      latestAudit: latestAuditResult.data ?? null,
      recentAssets: recentAssetsResult.data ?? [],
      recentFollowups: recentFollowupsResult.data ?? [],
      recentNotes: recentNotesResult.data ?? [],
      openNextActions: openNextActionsResult.data ?? [],
    }),
  });

  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + object.due_in_days);
  dueDate.setHours(9, 0, 0, 0);

  const { error: insertError } = await supabase.from("next_actions").insert({
    user_id: user.id,
    prospect_id: prospect.id,
    title: object.title,
    description: object.description,
    due_at: dueDate.toISOString(),
  });

  if (insertError) {
    throw new Error(insertError.message);
  }

  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/prospects/${prospect.id}`);

  redirect(`/dashboard/prospects/${prospect.id}`);
}

export async function completeNextActionAction(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login");
  }

  const id = requiredString(formData.get("id"), "Next action ID");
  const prospectId = requiredString(formData.get("prospect_id"), "Prospect ID");

  const { error } = await supabase
    .from("next_actions")
    .update({
      is_complete: true,
      completed_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("prospect_id", prospectId)
    .eq("user_id", user.id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/prospects/${prospectId}`);

  redirect(`/dashboard/prospects/${prospectId}`);
}

export async function reopenNextActionAction(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login");
  }

  const id = requiredString(formData.get("id"), "Next action ID");
  const prospectId = requiredString(formData.get("prospect_id"), "Prospect ID");

  const { error } = await supabase
    .from("next_actions")
    .update({
      is_complete: false,
      completed_at: null,
    })
    .eq("id", id)
    .eq("prospect_id", prospectId)
    .eq("user_id", user.id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/prospects/${prospectId}`);

  redirect(`/dashboard/prospects/${prospectId}`);
}

export async function deleteNextActionAction(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login");
  }

  const id = requiredString(formData.get("id"), "Next action ID");
  const prospectId = requiredString(formData.get("prospect_id"), "Prospect ID");

  const { error } = await supabase
    .from("next_actions")
    .delete()
    .eq("id", id)
    .eq("prospect_id", prospectId)
    .eq("user_id", user.id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/prospects/${prospectId}`);

  redirect(`/dashboard/prospects/${prospectId}`);
}
