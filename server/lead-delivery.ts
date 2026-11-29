import type { LeadFields } from "../shared/lead.js";
import { resolveLeadPage } from "./lead-origin.js";

export type LeadEnvironment = Record<string, string | undefined>;
export type LeadFetch = typeof globalThis.fetch;

export class DeliveryError extends Error {
  readonly code: string;
  constructor(code: string) {
    super(code);
    this.code = code;
  }
}

const topicLabels = { retail: "Розница", wholesale: "Опт", other: "Другое" } as const;
export const escapeHtml = (value: string) => value.replace(/&/g, "&amp;")
  .replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
  .replace(/'/g, "&#39;");

function timestamp(now: Date): string {
  return new Intl.DateTimeFormat("ru-RU", {
    timeZone: "Asia/Almaty", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
  }).format(now);
}

function details(lead: LeadFields, now: Date): [string, string][] {
  return [
    ["Имя", lead.name], ["Телефон", lead.phone],
    ...(lead.email ? [["Email", lead.email] as [string, string]] : []),
    ["Тема", lead.topic ? topicLabels[lead.topic] : "Не указана"],
    ["Сообщение", lead.message || "Не указано"],
    ["Время", `${timestamp(now)} (Asia/Almaty)`],
  ];
}

async function withTimeout<T>(operation: (signal: AbortSignal) => Promise<T>, timeoutMs: number): Promise<T> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(new DeliveryError("timeout"));
      controller.abort();
    }, timeoutMs);
  });
  try {
    return await Promise.race([operation(controller.signal), timeout]);
  } catch (error) {
    // Never propagate provider messages or URLs (Telegram URLs contain the token).
    if (error instanceof DeliveryError) throw error;
    throw new DeliveryError("request_failed");
  } finally {
    clearTimeout(timer);
  }
}

export async function sendLeadEmail(
  lead: LeadFields, env: LeadEnvironment, fetcher: LeadFetch, now: Date, timeoutMs: number,
): Promise<void> {
  const apiKey = env.RESEND_API_KEY?.trim();
  const from = env.LEAD_FROM_EMAIL?.trim();
  const recipients = env.LEAD_TO_EMAIL?.split(",").map((value) => value.trim()).filter(Boolean) ?? [];
  const fromAddress = from?.match(/<([^<>]+)>$/)?.[1] ?? from;
  if (!apiKey || !from || !fromAddress || !/^[^\s@<>]+@arzu\.com\.kz$/i.test(fromAddress) ||
      !recipients.length || recipients.some((value) => !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(value))) {
    throw new DeliveryError("not_configured");
  }
  const rows = details(lead, now);
  const page = resolveLeadPage(lead.page, env);
  const pageHtml = page.href
    ? `<a href="${escapeHtml(page.href)}">${escapeHtml(page.text)}</a>`
    : escapeHtml(page.text);
  const text = ["Новая заявка с сайта ARZU", ...rows.map(([label, value]) => `${label}: ${value}`),
    `Страница: ${page.text}`].join("\n");
  const html = `<h1>Новая заявка с сайта ARZU</h1><dl>${rows.map(([label, value]) =>
    `<dt><strong>${label}</strong></dt><dd style="white-space:pre-wrap">${escapeHtml(value)}</dd>`).join("")}` +
    `<dt><strong>Страница</strong></dt><dd>${pageHtml}</dd></dl>`;
  await withTimeout(async (signal) => {
    const response = await fetcher("https://api.resend.com/emails", {
      method: "POST", signal,
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from, to: recipients, ...(lead.email ? { reply_to: lead.email } : {}),
        subject: `Заявка с сайта: ${lead.name}, ${lead.topic ? topicLabels[lead.topic] : "Не указана"}`,
        html, text,
      }),
    });
    if (!response.ok) throw new DeliveryError(`http_${response.status}`);
    const body: unknown = await response.json();
    if (!body || typeof body !== "object" || !("id" in body) || typeof body.id !== "string" || !body.id.trim() ||
        ("error" in body && body.error)) throw new DeliveryError("invalid_acknowledgement");
  }, timeoutMs);
}

export async function sendLeadTelegram(
  lead: LeadFields, env: LeadEnvironment, fetcher: LeadFetch, now: Date, timeoutMs: number,
): Promise<void> {
  const token = env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chatId) throw new DeliveryError("not_configured");
  const rows = details(lead, now);
  const page = resolveLeadPage(lead.page, env);
  const pageLabel = page.href ? "Открыть страницу" : page.text;
  const pageHtml = page.href
    ? `<a href="${escapeHtml(page.href)}">${pageLabel}</a>`
    : `<code>${escapeHtml(page.text)}</code>`;
  const visibleText = ["🆕 Заявка с сайта", ...rows.map(([label, value]) => `${label}: ${value}`),
    `Страница: ${pageLabel}`].join("\n");
  // Telegram limits text after entity parsing. The URL is a link target rather
  // than visible text, preserving the entire customer message within that limit.
  if (visibleText.length >= 4096) throw new DeliveryError("message_too_long");
  const text = ["🆕 <b>Заявка с сайта</b>", ...rows.map(([label, value]) =>
    `<b>${label}:</b> ${escapeHtml(value)}`),
    `<b>Страница:</b> ${pageHtml}`].join("\n");
  await withTimeout(async (signal) => {
    const response = await fetcher(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST", signal, headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML", link_preview_options: { is_disabled: true } }),
    });
    if (!response.ok) throw new DeliveryError(`http_${response.status}`);
    const body: unknown = await response.json();
    if (!body || typeof body !== "object" || !("ok" in body) || body.ok !== true ||
        !("result" in body) || !body.result || typeof body.result !== "object" ||
        !("message_id" in body.result) || !Number.isInteger(body.result.message_id)) {
      throw new DeliveryError("invalid_acknowledgement");
    }
  }, timeoutMs);
}
