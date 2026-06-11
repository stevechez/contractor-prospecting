"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

type FollowupActionType =
  | "call"
  | "email"
  | "sms"
  | "voicemail"
  | "note"
  | "draft";

const allowedActionTypes: FollowupActionType[] = [
  "call",
  "email",
  "sms",
  "voicemail",
  "note",
  "draft",
];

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

function getActionType(value: FormDataEntryValue | null): FollowupActionType {
  const actionType = String(value ?? "note") as FollowupActionType;

  return allowedActionTypes.includes(actionType) ? actionType : "note";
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

export async function createFollowupAction(formData: FormData) {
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

  const { error } = await supabase.from("followups").insert({
    user_id: user.id,
    prospect_id: prospectId,
    action_type: getActionType(formData.get("action_type")),
    content: cleanString(formData.get("content")),
    outcome: cleanString(formData.get("outcome")),
    next_follow_up_at: getDateTime(formData.get("next_follow_up_at")),
  });

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/prospects");
  revalidatePath(`/dashboard/prospects/${prospectId}`);

  redirect(`/dashboard/prospects/${prospectId}`);
}

export async function deleteFollowupAction(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login");
  }

  const id = requiredString(formData.get("id"), "Follow-up ID");
  const prospectId = requiredString(formData.get("prospect_id"), "Prospect ID");

  const { error } = await supabase
    .from("followups")
    .delete()
    .eq("id", id)
    .eq("prospect_id", prospectId)
    .eq("user_id", user.id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/prospects");
  revalidatePath(`/dashboard/prospects/${prospectId}`);

  redirect(`/dashboard/prospects/${prospectId}`);
}

export async function createDraftFollowupAction(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login");
  }

  const prospectId = requiredString(formData.get("prospect_id"), "Prospect ID");
  const content = requiredString(formData.get("content"), "Draft message");

  const { data: prospect, error: prospectError } = await supabase
    .from("prospects")
    .select("id")
    .eq("id", prospectId)
    .eq("user_id", user.id)
    .single();

  if (prospectError || !prospect) {
    throw new Error("Prospect not found or access denied");
  }

  const { error } = await supabase.from("followups").insert({
    user_id: user.id,
    prospect_id: prospectId,
    action_type: "draft",
    content,
    outcome: "Draft saved from composer",
    next_follow_up_at: null,
  });

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/prospects");
  revalidatePath(`/dashboard/prospects/${prospectId}`);
  revalidatePath(`/dashboard/prospects/${prospectId}/compose`);

  redirect(`/dashboard/prospects/${prospectId}`);
}

export async function updateFollowupOutcomeAction(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login");
  }

  const followupId = requiredString(
    formData.get("followup_id"),
    "Follow-up ID",
  );
  const prospectId = requiredString(formData.get("prospect_id"), "Prospect ID");
  const outcome = requiredString(formData.get("outcome"), "Outcome");

  const contentValue = formData.get("content");
  const nextFollowUpAtValue = formData.get("next_follow_up_at");

  const shouldCreateNextAction = formData.get("create_next_action") === "on";
  const shouldUpdateProspectStatus =
    formData.get("update_prospect_status") === "on";

  const content =
    typeof contentValue === "string" && contentValue.trim().length > 0
      ? contentValue.trim()
      : null;

  const nextFollowUpAt =
    typeof nextFollowUpAtValue === "string" &&
    nextFollowUpAtValue.trim().length > 0
      ? new Date(nextFollowUpAtValue).toISOString()
      : null;

  const { data: followup, error: followupError } = await supabase
    .from("followups")
    .select("id, prospect_id")
    .eq("id", followupId)
    .eq("prospect_id", prospectId)
    .eq("user_id", user.id)
    .single();

  if (followupError || !followup) {
    throw new Error("Follow-up not found or access denied");
  }

  const { error } = await supabase
    .from("followups")
    .update({
      content,
      outcome,
      next_follow_up_at: nextFollowUpAt,
    })
    .eq("id", followupId)
    .eq("prospect_id", prospectId)
    .eq("user_id", user.id);

  if (error) {
    throw new Error(error.message);
  }

  if (shouldCreateNextAction) {
    const { error: nextActionError } = await supabase
      .from("next_actions")
      .insert({
        user_id: user.id,
        prospect_id: prospectId,
        title: getSuggestedNextActionTitle(outcome),
        description: getSuggestedNextActionDescription({
          outcome,
          content,
        }),
        due_at: getSuggestedDueDate(outcome, nextFollowUpAt),
        is_complete: false,
      });

    if (nextActionError) {
      throw new Error(nextActionError.message);
    }
  }

  if (shouldUpdateProspectStatus) {
    const suggestedStatus = getSuggestedProspectStatus(outcome);

    if (suggestedStatus) {
      const { error: statusError } = await supabase
        .from("prospects")
        .update({
          status: suggestedStatus,
        })
        .eq("id", prospectId)
        .eq("user_id", user.id);

      if (statusError) {
        throw new Error(statusError.message);
      }
    }
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/prospects");
  revalidatePath(`/dashboard/prospects/${prospectId}`);
  revalidatePath(`/dashboard/prospects/${prospectId}/compose`);

  redirect(`/dashboard/prospects/${prospectId}`);
}

function getSuggestedNextActionTitle(outcome: string) {
  switch (outcome) {
    case "Sent":
      return "Follow up if no reply";

    case "No response":
      return "Send one more low-pressure bump";

    case "Replied":
      return "Respond to prospect";

    case "Call booked":
      return "Prepare call notes";

    case "Not interested":
      return "Decide whether to mark prospect lost";

    case "Won":
      return "Plan onboarding or next project step";

    case "Lost":
      return "Archive notes and close the loop";

    case "Draft":
    default:
      return "Review follow-up draft";
  }
}

function getSuggestedNextActionDescription({
  outcome,
  content,
}: {
  outcome: string;
  content: string | null;
}) {
  const messageContext = content ? `\n\nFollow-up context:\n${content}` : "";

  switch (outcome) {
    case "Sent":
      return `A message was sent. Check for a reply and follow up if nothing comes back.${messageContext}`;

    case "No response":
      return `No response was recorded. Send a short, low-pressure bump or try another channel.${messageContext}`;

    case "Replied":
      return `The prospect replied. Review the response and send a useful next reply.${messageContext}`;

    case "Call booked":
      return `A call was booked. Prepare notes, talking points, and the suggested offer angle before the call.${messageContext}`;

    case "Not interested":
      return `The prospect is not interested right now. Decide whether to mark lost or schedule a long-term check-in.${messageContext}`;

    case "Won":
      return `This prospect was marked as won. Plan the onboarding or next project step.${messageContext}`;

    case "Lost":
      return `This prospect was marked as lost. Archive useful notes and close the loop.${messageContext}`;

    case "Draft":
    default:
      return `Review the draft and decide whether to send it manually.${messageContext}`;
  }
}

function getSuggestedDueDate(outcome: string, nextFollowUpAt: string | null) {
  if (nextFollowUpAt) {
    return nextFollowUpAt;
  }

  const dueDate = new Date();

  switch (outcome) {
    case "Sent":
      dueDate.setDate(dueDate.getDate() + 3);
      break;

    case "No response":
      dueDate.setDate(dueDate.getDate() + 2);
      break;

    case "Replied":
      dueDate.setDate(dueDate.getDate() + 1);
      break;

    case "Call booked":
      dueDate.setDate(dueDate.getDate() + 1);
      break;

    case "Not interested":
      dueDate.setDate(dueDate.getDate() + 30);
      break;

    case "Won":
      dueDate.setDate(dueDate.getDate() + 1);
      break;

    case "Lost":
      dueDate.setDate(dueDate.getDate() + 7);
      break;

    case "Draft":
    default:
      dueDate.setDate(dueDate.getDate() + 1);
      break;
  }

  dueDate.setHours(9, 0, 0, 0);

  return dueDate.toISOString();
}

function getSuggestedProspectStatus(outcome: string) {
  switch (outcome) {
    case "Sent":
    case "No response":
      return "contacted";

    case "Replied":
      return "replied";

    case "Call booked":
      return "call_booked";

    case "Won":
      return "won";

    case "Lost":
    case "Not interested":
      return "lost";

    case "Draft":
    default:
      return null;
  }
}
