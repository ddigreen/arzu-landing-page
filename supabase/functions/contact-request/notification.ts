import type { ContactSubmission } from "../_shared/contact.ts";

export async function sendContactNotification(
  submission: ContactSubmission,
  config: { apiKey: string; fromEmail: string; toEmail: string },
  fetcher: typeof fetch = fetch,
): Promise<string> {
  const response = await fetcher("https://api.resend.com/emails", {
    method: "POST",
    signal: AbortSignal.timeout(10_000),
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "application/json",
      "Idempotency-Key": `contact-request/${submission.requestId}`,
    },
    body: JSON.stringify({
      from: config.fromEmail,
      to: [config.toEmail],
      reply_to: submission.email,
      subject: "Новая заявка с сайта АРЗУ",
      text: [
        `Заявка: ${submission.requestId}`,
        `Имя: ${submission.name}`,
        `Email: ${submission.email}`,
        `Телефон: ${submission.phone || "не указан"}`,
        "", "Сообщение:", submission.message,
      ].join("\n"),
    }),
  });
  if (!response.ok) throw new Error("notification_failed");
  const result = await response.json();
  if (typeof result.id !== "string" || !result.id) throw new Error("notification_unconfirmed");
  return result.id;
}
