import { z } from "zod";

export const aiAuditSchema = z.object({
  overall_score: z
    .number()
    .int()
    .min(0)
    .max(100)
    .describe("Overall website and sales-readiness score from 0 to 100."),

  website_quality: z
    .string()
    .min(10)
    .describe(
      "Plain-English summary of website quality, design, clarity, and professionalism.",
    ),

  trust_issues: z
    .string()
    .min(10)
    .describe(
      "Trust gaps such as weak reviews, no proof, no project photos, no license info, or unclear credibility.",
    ),

  conversion_issues: z
    .string()
    .min(10)
    .describe(
      "Problems that prevent visitors from contacting, calling, booking, or requesting an estimate.",
    ),

  missed_opportunities: z
    .string()
    .min(10)
    .describe("Specific opportunities the business is missing online."),

  suggested_offer_angle: z
    .string()
    .min(10)
    .describe(
      "Best outreach angle to offer this business based on what appears weak.",
    ),

  recommended_next_step: z
    .string()
    .min(10)
    .describe(
      "The practical next step the user should take to contact or help this business.",
    ),
});

export type AIAudit = z.infer<typeof aiAuditSchema>;
