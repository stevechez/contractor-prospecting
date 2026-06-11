import { AddProspectDialog } from "@/components/dashboard/add-prospect-dialog";
import { ProspectsTable } from "@/components/dashboard/prospects-table";
import { createClient } from "@/lib/supabase/server";
import type { Prospect } from "@/types/prospect";
import { redirect } from "next/navigation";

export default async function ProspectsPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login");
  }

  const { data, error } = await supabase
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
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  const prospects = (data ?? []) as Prospect[];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Prospects</h1>
          <p className="text-muted-foreground">
            Track local contractors, audit opportunities, and outreach status.
          </p>
        </div>

        <AddProspectDialog />
      </div>

      <ProspectsTable prospects={prospects} />
    </div>
  );
}
