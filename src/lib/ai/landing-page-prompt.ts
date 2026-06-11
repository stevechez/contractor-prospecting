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

type RecentNote = {
  title: string | null;
  raw_text: string;
  created_at: string;
};

export function buildLandingPagePrompt({
  prospect,
  latestAudit,
  recentNotes,
}: {
  prospect: Prospect;
  latestAudit: LatestAudit | null;
  recentNotes: RecentNote[];
}) {
  return `
You are an expert landing page copywriter for local contractors and home-service businesses.

Create a one-page landing page copy draft for this business.

Important:
- Do not invent fake reviews, awards, license numbers, years in business, guarantees, or certifications.
- If proof is missing, write copy that leaves room for real proof to be added.
- Keep the copy practical, local, and credible.
- Avoid hype words like "revolutionary", "skyrocket", "dominate", or "game-changing".
- Make it sound professional but not corporate.
- The goal is to help a local service business get more estimate requests or qualified calls.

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

Landing page structure:
1. Page title
2. Hero headline
3. Hero subheadline
4. Primary CTA
5. Trust section
6. Services section
7. Why choose us section
8. Process section
9. Final CTA section
10. Meta description

Write the copy as if it could be used on a real contractor landing page after the user checks facts and adds proof.
`.trim();
}
