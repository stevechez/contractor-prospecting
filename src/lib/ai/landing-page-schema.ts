import { z } from "zod";

export const aiLandingPageSchema = z.object({
  page_title: z
    .string()
    .min(5)
    .max(120)
    .describe("A strong landing page title for the local contractor/business."),

  hero_headline: z.string().min(10).max(160).describe("Main hero headline."),

  hero_subheadline: z
    .string()
    .min(20)
    .max(300)
    .describe("Hero supporting copy."),

  primary_cta: z
    .string()
    .min(3)
    .max(60)
    .describe("Primary call-to-action button text."),

  trust_section: z
    .string()
    .min(30)
    .max(700)
    .describe("Trust-building section copy."),

  services_section: z
    .string()
    .min(50)
    .max(900)
    .describe("Services or offer section copy."),

  why_choose_us_section: z
    .string()
    .min(50)
    .max(900)
    .describe("Why choose this business section copy."),

  process_section: z
    .string()
    .min(50)
    .max(900)
    .describe("Simple process section copy."),

  final_cta_section: z
    .string()
    .min(30)
    .max(700)
    .describe("Final call-to-action section copy."),

  meta_description: z
    .string()
    .min(30)
    .max(180)
    .describe("SEO meta description."),
});

export type AILandingPage = z.infer<typeof aiLandingPageSchema>;
