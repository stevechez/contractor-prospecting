import { z } from "zod";

export const aiNextActionSchema = z.object({
  title: z
    .string()
    .min(5)
    .max(120)
    .describe("A short, specific next action title."),

  description: z
    .string()
    .min(10)
    .max(800)
    .describe("A practical explanation of why this action should happen next."),

  due_in_days: z
    .number()
    .int()
    .min(0)
    .max(14)
    .describe(
      "How many days from now this should be due. Use 0 for today, 1 for tomorrow, up to 14.",
    ),
});

export type AINextAction = z.infer<typeof aiNextActionSchema>;
