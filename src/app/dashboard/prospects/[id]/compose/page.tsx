import { MessageComposer } from "@/components/dashboard/message-composer";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import type { Prospect } from "@/types/prospect";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

type ComposePageProps = {
  params: Promise<{
    id: string;
  }>;
};

type ComposerAsset = {
  id: string;
  asset_type: string;
  title: string | null;
  content: string;
  created_at: string;
};

const COMPOSABLE_ASSET_TYPES = [
  "sms_opener",
  "cold_email",
  "voicemail_script",
  "follow_up_1",
  "follow_up_2",
  "report_follow_up",
];

export default async function ProspectComposePage({
  params,
}: ComposePageProps) {
  const { id } = await params;

  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/login");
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
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (prospectError || !prospectData) {
    notFound();
  }

  const prospect = prospectData as Prospect;

  const { data: assetsData, error: assetsError } = await supabase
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
    .eq("prospect_id", prospect.id)
    .eq("user_id", user.id)
    .in("asset_type", COMPOSABLE_ASSET_TYPES)
    .order("created_at", { ascending: false });

  if (assetsError) {
    throw new Error(assetsError.message);
  }

  const assets = (assetsData ?? []) as ComposerAsset[];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
        <div>
          <Button asChild variant="outline" size="sm">
            <Link href={`/dashboard/prospects/${prospect.id}`}>
              ← Back to prospect
            </Link>
          </Button>

          <div className="mt-4">
            <h1 className="text-3xl font-bold tracking-tight">
              Message Composer
            </h1>
            <p className="text-muted-foreground">
              Prepare final outreach copy for {prospect.company_name}.
            </p>
          </div>
        </div>

        <Button asChild>
          <Link href={`/dashboard/prospects/${prospect.id}/preview`}>
            Preview report
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href={`/dashboard/prospects/${prospect.id}/compose`}>
            Compose message
          </Link>
        </Button>
      </div>

      <MessageComposer
        prospectId={prospect.id}
        prospectName={prospect.company_name}
        assets={assets}
      />
    </div>
  );
}
