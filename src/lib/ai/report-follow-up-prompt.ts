import type { Prospect } from "@/types/prospect";

type LatestAudit = {
  overall_score: number | null;
  website_quality: string | null;
  trust_issues: string | null;
  conversion_issues: string | null;
  missed_opportunities: string | null;
  suggested_offer_angle: string | null;
  recommended_next_step: string | null;
};

type ReportShare = {
  token: string;
  created_at: string;
  report_share_views:
    | {
        id: string;
        viewed_at: string;
      }[]
    | null;
};

type RecentNote = {
  title: string | null;
  raw_text: string;
  created_at: string;
};

export function buildReportFollowUpPrompt({
  prospect,
  latestAudit,
  activeShare,
  recentNotes,
  publicUrl,
}: {
  prospect: Prospect;
  latestAudit: LatestAudit | null;
  activeShare: ReportShare | null;
  recentNotes: RecentNote[];
  publicUrl: string | null;
}) {
  const views = activeShare?.report_share_views ?? [];
  const viewCount = views.length;

  const lastViewedAt =
    views.length > 0
      ? [...views].sort(
          (a, b) =>
            new Date(b.viewed_at).getTime() - new Date(a.viewed_at).getTime(),
        )[0]?.viewed_at
      : null;

  return `
You are helping the user follow up with a local contractor prospect after creating a business growth report.

Write a practical, low-pressure follow-up message.

Important rules:
- Do not sound creepy.
- If the report was viewed, you may lightly reference that they may have had a chance to look at it, but do not say "I tracked you" or mention view tracking.
- If the report has not been viewed, frame it as "wanted to resend this in case it got buried."
- If there is no public report link, suggest creating or sending the report first.
- Do not overpromise results.
- Keep it helpful, local, and direct.
- Do not invent facts, reviews, certifications, licenses, guarantees, or years in business.
- Make the message usable for a solo operator doing outreach.

Prospect:
- Company: ${prospect.company_name}
- Trade: ${prospect.trade ?? "Unknown"}
- City: ${prospect.city ?? "Unknown"}
- Contact name: ${prospect.contact_name ?? "Unknown"}
- Phone: ${prospect.phone ?? "Unknown"}
- Email: ${prospect.email ?? "Unknown"}
- Website: ${prospect.website_url ?? "No website"}
- Status: ${prospect.status}
- Priority: ${prospect.priority}
- Quick context: ${prospect.notes_summary ?? "No quick context"}

Report link:
- Public URL: ${publicUrl ?? "No public URL exists yet"}
- Created: ${activeShare?.created_at ?? "No active report share"}
- Total views: ${viewCount}
- Last viewed: ${lastViewedAt ?? "Not viewed yet"}

Latest audit:
${
  latestAudit
    ? `
- Score: ${latestAudit.overall_score ?? "Unknown"}
- Website quality: ${latestAudit.website_quality ?? "Unknown"}
- Trust issues: ${latestAudit.trust_issues ?? "Unknown"}
- Conversion issues: ${latestAudit.conversion_issues ?? "Unknown"}
- Missed opportunities: ${latestAudit.missed_opportunities ?? "Unknown"}
- Suggested offer angle: ${latestAudit.suggested_offer_angle ?? "Unknown"}
- Recommended next step: ${latestAudit.recommended_next_step ?? "Unknown"}
`
    : "No audit exists yet."
}

Recent notes:
${
  recentNotes.length > 0
    ? recentNotes
        .map(
          (note) => `
- ${note.title ?? "Untitled note"} on ${note.created_at}: ${note.raw_text}
`,
        )
        .join("\n")
    : "No notes yet."
}

Return:
- message_title
- sms_message
- email_subject
- email_body
- suggested_next_action
`.trim();
}
