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

type RecentAsset = {
  asset_type: string;
  title: string | null;
  content: string;
  created_at: string;
};

type RecentFollowup = {
  action_type: string;
  content: string | null;
  outcome: string | null;
  next_follow_up_at: string | null;
  created_at: string;
};

type RecentNote = {
  title: string | null;
  raw_text: string;
  created_at: string;
};

type OpenNextAction = {
  title: string;
  description: string | null;
  due_at: string | null;
  created_at: string;
};

export function buildNextActionPrompt({
  prospect,
  latestAudit,
  recentAssets,
  recentFollowups,
  recentNotes,
  openNextActions,
}: {
  prospect: Prospect;
  latestAudit: LatestAudit | null;
  recentAssets: RecentAsset[];
  recentFollowups: RecentFollowup[];
  recentNotes: RecentNote[];
  openNextActions: OpenNextAction[];
}) {
  return `
You are helping the user manage a local contractor prospecting workflow.

Your job is to suggest ONE practical next action for this prospect.

Do not suggest vague actions like "follow up" or "research more" unless you make them specific.
Do not suggest sending anything that has already obviously been sent.
Do not suggest completing an action that is already listed as an open next action.
Keep the action realistic for a solo operator.

Prospect:
- Company: ${prospect.company_name}
- Trade: ${prospect.trade ?? "Unknown"}
- City: ${prospect.city ?? "Unknown"}
- Website: ${prospect.website_url ?? "No website"}
- Google Business URL: ${prospect.google_business_url ?? "No Google Business URL"}
- Contact name: ${prospect.contact_name ?? "Unknown"}
- Phone: ${prospect.phone ?? "Unknown"}
- Email: ${prospect.email ?? "Unknown"}
- Status: ${prospect.status}
- Priority: ${prospect.priority}
- Quick context: ${prospect.notes_summary ?? "No quick context"}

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

Recent outreach assets:
${
  recentAssets.length > 0
    ? recentAssets
        .map(
          (asset) => `
- ${asset.asset_type}${asset.title ? ` (${asset.title})` : ""}: ${asset.content}
`,
        )
        .join("\n")
    : "No outreach assets exist yet."
}

Recent follow-ups:
${
  recentFollowups.length > 0
    ? recentFollowups
        .map(
          (followup) => `
- ${followup.action_type} on ${followup.created_at}
  Content: ${followup.content ?? "None"}
  Outcome: ${followup.outcome ?? "None"}
  Next follow-up: ${followup.next_follow_up_at ?? "None"}
`,
        )
        .join("\n")
    : "No follow-ups logged yet."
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

Existing open next actions:
${
  openNextActions.length > 0
    ? openNextActions
        .map(
          (action) => `
- ${action.title}
  Description: ${action.description ?? "None"}
  Due: ${action.due_at ?? "No due date"}
`,
        )
        .join("\n")
    : "No open next actions."
}

Decision rules:
- If there is no audit yet, suggest generating or creating an audit.
- If there is an audit but no outreach assets, suggest generating outreach assets.
- If outreach exists but no contact has been made, suggest sending the best first message.
- If contact was made but no response, suggest a low-pressure follow-up.
- If there is already an open action that covers the obvious next step, suggest a different useful action or a scheduling/cleanup action.
- If the prospect is won or lost, suggest a sensible admin action only.

Return one next action with:
- title
- description
- due_in_days
`.trim();
}
