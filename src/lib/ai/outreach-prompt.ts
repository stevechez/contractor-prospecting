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

export function buildOutreachPrompt({
  prospect,
  latestAudit,
}: {
  prospect: Prospect;
  latestAudit: LatestAudit | null;
}) {
  return `
You are helping the user contact a local contractor or home-service business.

The goal is not to sound like spam. The goal is to start a real conversation.

Write outreach for this prospect:

Prospect:
- Company name: ${prospect.company_name}
- Trade: ${prospect.trade ?? "Unknown"}
- City: ${prospect.city ?? "Unknown"}
- Website URL: ${prospect.website_url ?? "No website provided"}
- Google Business URL: ${prospect.google_business_url ?? "No Google Business URL provided"}
- Contact name: ${prospect.contact_name ?? "Unknown"}
- Phone: ${prospect.phone ?? "Unknown"}
- Email: ${prospect.email ?? "Unknown"}
- Quick notes: ${prospect.notes_summary ?? "No notes provided"}

Latest audit:
${
  latestAudit
    ? `
- Overall score: ${latestAudit.overall_score ?? "Unknown"}
- Website quality: ${latestAudit.website_quality ?? "Unknown"}
- Trust issues: ${latestAudit.trust_issues ?? "Unknown"}
- Conversion issues: ${latestAudit.conversion_issues ?? "Unknown"}
- Missed opportunities: ${latestAudit.missed_opportunities ?? "Unknown"}
- Suggested offer angle: ${latestAudit.suggested_offer_angle ?? "Unknown"}
- Recommended next step: ${latestAudit.recommended_next_step ?? "Unknown"}
`
    : "No audit exists yet. Use the prospect information only."
}

Important rules:
- Do not claim you visited the website unless the audit explicitly says something.
- Do not say "I built you a website" unless that is true.
- Do not overpromise results.
- Keep tone casual, direct, and human.
- Make it sound like one local business person reaching out to another.
- Avoid hype words like "revolutionize", "skyrocket", "dominate", or "game-changing".
- The SMS should be short and not feel automated.
- The cold email should be plain-text style.
- The voicemail should sound natural when spoken.
- Follow-ups should be polite, low-pressure, and useful.

Offer angle:
The user can help with website improvements, clearer estimate request flow, better follow-up, and local-service lead conversion.

Return five outreach assets:
1. SMS opener
2. Cold email subject
3. Cold email body
4. Voicemail script
5. Follow-up 1
6. Follow-up 2
`.trim();
}
