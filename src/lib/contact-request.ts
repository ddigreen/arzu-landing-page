import type { LeadSubmission } from "../../shared/lead.ts";

export const contactFields = ["name", "phone", "email", "topic", "message", "page"] as const;
export type ContactField = typeof contactFields[number];

export class ContactRequestError extends Error {
  readonly status: number | undefined;
  readonly fields: ContactField[];

  constructor(status?: number, fields: ContactField[] = []) {
    super("The request could not be confirmed.");
    this.name = "ContactRequestError";
    this.status = status;
    this.fields = fields;
  }
}

/** Format only recognised +7/8 input; preserve invalid text so validation can reject it. */
export function formatContactPhone(value: string, inputType = ""): string {
  // Do not restore a separator the visitor has just deleted. Reformat on blur instead.
  if (inputType.startsWith("delete")) return value;
  if (!value || !/^\+?[\d\s()-]+$/.test(value)) return value;
  const digits = value.replace(/\D/g, "");
  if (!/^[78]/.test(digits) || digits.length > 11 ||
      (value.startsWith("+") && !value.startsWith("+7"))) return value;
  const number = digits.slice(1);
  let formatted = "+7";
  if (number.length) formatted += ` (${number.slice(0, 3)}`;
  if (number.length >= 3) formatted += ")";
  if (number.length > 3) formatted += ` ${number.slice(3, 6)}`;
  if (number.length > 6) formatted += `-${number.slice(6, 8)}`;
  if (number.length > 8) formatted += `-${number.slice(8, 10)}`;
  return formatted;
}

export async function sendContactRequest(
  submission: LeadSubmission,
  request: typeof fetch = fetch,
  timeoutMs = 20_000,
): Promise<void> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await request("/api/lead", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      cache: "no-store",
      body: JSON.stringify(submission),
      signal: controller.signal,
    });
    const body: unknown = await response.json();
    const data = body && typeof body === "object" && !Array.isArray(body)
      ? body as Record<string, unknown>
      : null;
    if (response.status !== 200 || data?.ok !== true) {
      const errors = data?.errors;
      const fields = errors && typeof errors === "object" && !Array.isArray(errors)
        ? contactFields.filter((field) => Object.prototype.hasOwnProperty.call(errors, field))
        : [];
      throw new ContactRequestError(response.status, fields);
    }
  } catch (error) {
    if (error instanceof ContactRequestError) throw error;
    throw new ContactRequestError();
  } finally {
    clearTimeout(timeout);
  }
}
