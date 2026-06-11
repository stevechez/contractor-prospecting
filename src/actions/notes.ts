"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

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

export async function createNoteAction(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login");
  }

  const prospectId = requiredString(formData.get("prospect_id"), "Prospect ID");
  const rawText = requiredString(formData.get("raw_text"), "Note text");

  const { data: prospect, error: prospectError } = await supabase
    .from("prospects")
    .select("id")
    .eq("id", prospectId)
    .eq("user_id", user.id)
    .single();

  if (prospectError || !prospect) {
    throw new Error("Prospect not found or access denied");
  }

  const payload = {
    user_id: user.id,
    prospect_id: prospectId,
    title: cleanString(formData.get("title")),
    raw_text: rawText,
    embedding_status: "not_started",
  };

  const { error } = await supabase.from("notes").insert(payload);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath(`/dashboard/prospects/${prospectId}`);

  redirect(`/dashboard/prospects/${prospectId}`);
}

export async function deleteNoteAction(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login");
  }

  const id = requiredString(formData.get("id"), "Note ID");
  const prospectId = requiredString(formData.get("prospect_id"), "Prospect ID");

  const { error } = await supabase
    .from("notes")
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
