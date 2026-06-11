"use server";

import { createClient } from "@/lib/supabase/server";
import type { ProspectPriority, ProspectStatus } from "@/types/prospect";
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

function getStatus(value: FormDataEntryValue | null): ProspectStatus {
  const status = String(value ?? "new") as ProspectStatus;

  const allowedStatuses: ProspectStatus[] = [
    "new",
    "researched",
    "audited",
    "contacted",
    "replied",
    "call_booked",
    "won",
    "lost",
  ];

  return allowedStatuses.includes(status) ? status : "new";
}

function getPriority(value: FormDataEntryValue | null): ProspectPriority {
  const priority = String(value ?? "medium") as ProspectPriority;

  const allowedPriorities: ProspectPriority[] = ["low", "medium", "high"];

  return allowedPriorities.includes(priority) ? priority : "medium";
}

export async function createProspectAction(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login");
  }

  const companyName = requiredString(
    formData.get("company_name"),
    "Company name",
  );

  const payload = {
    user_id: user.id,
    company_name: companyName,
    trade: cleanString(formData.get("trade")),
    city: cleanString(formData.get("city")),
    website_url: cleanString(formData.get("website_url")),
    google_business_url: cleanString(formData.get("google_business_url")),
    contact_name: cleanString(formData.get("contact_name")),
    phone: cleanString(formData.get("phone")),
    email: cleanString(formData.get("email")),
    status: getStatus(formData.get("status")),
    priority: getPriority(formData.get("priority")),
    notes_summary: cleanString(formData.get("notes_summary")),
  };

  const { error } = await supabase.from("prospects").insert(payload);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/prospects");

  redirect("/dashboard/prospects");
}

export async function updateProspectAction(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login");
  }

  const id = requiredString(formData.get("id"), "Prospect ID");
  const companyName = requiredString(
    formData.get("company_name"),
    "Company name",
  );

  const payload = {
    company_name: companyName,
    trade: cleanString(formData.get("trade")),
    city: cleanString(formData.get("city")),
    website_url: cleanString(formData.get("website_url")),
    google_business_url: cleanString(formData.get("google_business_url")),
    contact_name: cleanString(formData.get("contact_name")),
    phone: cleanString(formData.get("phone")),
    email: cleanString(formData.get("email")),
    status: getStatus(formData.get("status")),
    priority: getPriority(formData.get("priority")),
    notes_summary: cleanString(formData.get("notes_summary")),
  };

  const { error } = await supabase
    .from("prospects")
    .update(payload)
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/prospects");
  revalidatePath(`/dashboard/prospects/${id}`);

  redirect("/dashboard/prospects");
}

export async function deleteProspectAction(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login");
  }

  const id = requiredString(formData.get("id"), "Prospect ID");

  const { error } = await supabase
    .from("prospects")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/prospects");

  redirect("/dashboard/prospects");
}
