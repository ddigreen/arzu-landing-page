import { z } from "zod";

export const LEAD_MESSAGE_LIMIT = 2000;
export const LEAD_MIN_ELAPSED_MS = 3000;
export const LEAD_TOPICS = ["retail", "wholesale", "other"] as const;

export function normalizeLeadPhone(value: string): string | null {
  const input = value.trim();
  if (!/^\+?[\d\s()-]+$/.test(input)) return null;
  const digits = input.replace(/\D/g, "");
  if (digits.length !== 11 || !/^[78]/.test(digits)) return null;
  // A leading + is an international prefix, so +8 is not a Russian/Kazakh number.
  if (input.startsWith("+") && !input.startsWith("+7")) return null;
  return `+7${digits.slice(1)}`;
}

const optionalEmail = z.preprocess((value) => typeof value === "string" ? value.trim() : value,
  z.union([z.string().max(254).email(), z.literal("")]).optional())
  .transform((value) => value || undefined);
const optionalTopic = z.union([z.enum(LEAD_TOPICS), z.literal("")])
  .optional().transform((value) => value || undefined);
const noHeaderControls = (value: string) => !Array.from(value).some((char) => {
  const code = char.charCodeAt(0);
  return code < 32 || code === 127;
});

export const leadFieldsSchema = z.object({
  name: z.string().trim().min(2).max(80).refine(noHeaderControls),
  phone: z.string().trim().max(40).refine((value) => normalizeLeadPhone(value) !== null)
    .transform((value) => normalizeLeadPhone(value)!),
  email: optionalEmail,
  topic: optionalTopic,
  message: z.string().trim().max(LEAD_MESSAGE_LIMIT).optional().default(""),
  page: z.string().max(2048).url().refine((value) => {
    try {
      const url = new URL(value);
      return (url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password;
    } catch {
      return false;
    }
  }),
});

export const leadSpamSchema = z.object({
  website: z.string().max(2048),
  elapsedMs: z.number().finite().nonnegative(),
});

export const leadSubmissionSchema = leadFieldsSchema.extend(leadSpamSchema.shape);
export type LeadFields = z.infer<typeof leadFieldsSchema>;
export type LeadSubmission = z.infer<typeof leadSubmissionSchema>;
