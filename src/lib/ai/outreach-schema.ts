import { z } from "zod";

export const aiOutreachSchema = z.object({
  sms_opener: z
    .string()
    .min(10)
    .describe("A short, natural SMS opener under 320 characters."),

  cold_email_subject: z
    .string()
    .min(3)
    .max(100)
    .describe("A concise cold email subject line."),

  cold_email_body: z
    .string()
    .min(50)
    .describe("A short, human cold email body."),

  voicemail_script: z
    .string()
    .min(30)
    .describe("A short voicemail script that sounds natural when spoken."),

  follow_up_1: z.string().min(30).describe("A polite first follow-up message."),

  follow_up_2: z
    .string()
    .min(30)
    .describe(
      "A second follow-up message with a graceful close-the-loop tone.",
    ),
});

export type AIOutreach = z.infer<typeof aiOutreachSchema>;
