"use server";

import { createClient } from "@/lib/supabase/server";
import { randomBytes } from "crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

function requiredString(value: FormDataEntryValue | null, fieldName: string) {
  const stringValue = String(value ?? "").trim();

  if (!stringValue) {
    throw new Error(`${fieldName} is required`);
  }

  return stringValue;
}

function createShareToken() {
  return randomBytes(24).toString("hex");
}

export async function createReportShareAction(formData: FormData) {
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
    .select("id")
    .eq("id", prospectId)
    .eq("user_id", user.id)
    .single();

  if (prospectError || !prospect) {
    throw new Error("Prospect not found or access denied");
  }

  const { data: existingShare, error: existingShareError } = await supabase
    .from("report_shares")
    .select("id, token")
    .eq("prospect_id", prospectId)
    .eq("user_id", user.id)
    .eq("is_active", true)
    .maybeSingle();

  if (existingShareError) {
    throw new Error(existingShareError.message);
  }

  if (existingShare) {
    revalidatePath(`/dashboard/prospects/${prospectId}/preview`);
    redirect(`/dashboard/prospects/${prospectId}/preview`);
  }

  const token = createShareToken();

  const { error: insertError } = await supabase.from("report_shares").insert({
    user_id: user.id,
    prospect_id: prospectId,
    token,
    is_active: true,
  });

  if (insertError) {
    throw new Error(insertError.message);
  }

  revalidatePath(`/dashboard/prospects/${prospectId}/preview`);

  redirect(`/dashboard/prospects/${prospectId}/preview`);
}

export async function revokeReportShareAction(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login");
  }

  const shareId = requiredString(formData.get("share_id"), "Share ID");
  const prospectId = requiredString(formData.get("prospect_id"), "Prospect ID");

  const { error } = await supabase
    .from("report_shares")
    .update({
      is_active: false,
    })
    .eq("id", shareId)
    .eq("prospect_id", prospectId)
    .eq("user_id", user.id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath(`/dashboard/prospects/${prospectId}/preview`);

  redirect(`/dashboard/prospects/${prospectId}/preview`);
}
