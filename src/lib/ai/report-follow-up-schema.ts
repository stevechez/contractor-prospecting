import { z } from "zod";

export const aiReportFollowUpSchema = z.object({
  message_title: z
    .string()
    .min(5)
    .max(120)
    .describe("Short internal title for this follow-up message."),

  sms_message: z
    .string()
    .min(20)
    .max(500)
    .describe("Short SMS follow-up message."),

  email_subject: z.string().min(5).max(100).describe("Email subject line."),

  email_body: z.string().min(50).max(1200).describe("Email follow-up body."),

  suggested_next_action: z
    .string()
    .min(10)
    .max(250)
    .describe("Recommended next action after sending this follow-up."),
});

export type AIReportFollowUp = z.infer<typeof aiReportFollowUpSchema>;
