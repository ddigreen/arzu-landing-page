import { isRequestId, validateContactFields } from "../_shared/contact.ts";
import type { ContactSubmission } from "../_shared/contact.ts";

type Reservation = { id: string; notified: boolean; createdAt: string };

export type ContactDependencies = {
  ready: boolean;
  allowedOrigins: string[];
  hashIp: (ip: string) => Promise<string>;
  reserve: (submission: ContactSubmission, ipHash: string) => Promise<Reservation>;
  notify: (submission: ContactSubmission) => Promise<string>;
  markNotified: (id: string, notificationId: string) => Promise<void>;
  logError: (stage: string, requestId: string) => void;
};

export class ContactServiceError extends Error {
  code: "rate_limit" | "idempotency_conflict";

  constructor(code: "rate_limit" | "idempotency_conflict") {
    super(code);
    this.code = code;
  }
}

const MAX_BODY_BYTES = 12_000;

async function readBody(request: Request): Promise<unknown> {
  if (!request.body) throw new Error("invalid_body");
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BODY_BYTES) {
        await reader.cancel();
        throw new Error("body_too_large");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
}

export function createContactHandler(dependencies: ContactDependencies) {
  return async (request: Request): Promise<Response> => {
    const origin = request.headers.get("origin");
    const originAllowed = !origin || dependencies.allowedOrigins.includes(origin);
    const headers: Record<string, string> = {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "Vary": "Origin",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-retry-count, traceparent, tracestate, baggage",
    };
    if (origin && originAllowed) headers["Access-Control-Allow-Origin"] = origin;
    const reply = (status: number, body: object, extraHeaders: Record<string, string> = {}) =>
      new Response(JSON.stringify(body), { status, headers: { ...headers, ...extraHeaders } });

    if (!originAllowed) return reply(403, { error: "origin_not_allowed" });
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    if (request.method !== "POST") return reply(405, { error: "method_not_allowed" }, { Allow: "POST, OPTIONS" });
    if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
      return reply(415, { error: "invalid_content_type" });
    }

    let input: Record<string, unknown>;
    try {
      const body = await readBody(request);
      if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("invalid_body");
      input = body as Record<string, unknown>;
    } catch (error) {
      return reply(error instanceof Error && error.message === "body_too_large" ? 413 : 400, { error: "invalid_body" });
    }

    const validation = validateContactFields(input);
    if (validation.ok === false) return reply(400, { error: "validation_failed", message: validation.message });
    if (!isRequestId(input.requestId)) return reply(400, { error: "invalid_request_id" });
    if (typeof input.companyWebsite !== "string" || input.companyWebsite !== "") {
      return reply(400, { error: "invalid_submission" });
    }
    if (!dependencies.ready) return reply(503, { error: "temporarily_unavailable" });

    const submission: ContactSubmission = { ...validation.value, requestId: input.requestId, companyWebsite: "" };
    let stage = "reserve";
    try {
      // Hosted ingress must overwrite this header. Do not trust a caller-supplied XFF prefix.
      // Without it, callers share a conservative bucket rather than choosing their own IP.
      const ip = request.headers.get("cf-connecting-ip")?.trim() || "unknown";
      const ipHash = await dependencies.hashIp(ip);
      const reservation = await dependencies.reserve(submission, ipHash);
      if (!reservation.notified) {
        const createdAt = Date.parse(reservation.createdAt);
        // Resend retains idempotency keys for 24h. Older uncertain deliveries need
        // operator reconciliation, not an automatic send that could duplicate mail.
        if (!Number.isFinite(createdAt) || Date.now() - createdAt > 23 * 60 * 60 * 1000) {
          throw new Error("notification_retry_window_expired");
        }
        stage = "notify";
        const notificationId = await dependencies.notify(submission);
        stage = "mark_notified";
        await dependencies.markNotified(reservation.id, notificationId);
      }
      return reply(200, { accepted: true, requestId: reservation.id });
    } catch (error) {
      if (error instanceof ContactServiceError && error.code === "rate_limit") {
        return reply(429, { error: "rate_limit" }, { "Retry-After": "3600" });
      }
      if (error instanceof ContactServiceError && error.code === "idempotency_conflict") {
        return reply(409, { error: "idempotency_conflict" });
      }
      // Log only the processing stage and random request ID, never the visitor's data.
      dependencies.logError(stage, submission.requestId);
      return reply(503, { error: "temporarily_unavailable" });
    }
  };
}
