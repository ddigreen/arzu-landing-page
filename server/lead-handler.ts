import { randomUUID } from "node:crypto";
import { LEAD_MIN_ELAPSED_MS, leadFieldsSchema, leadSpamSchema } from "../shared/lead.ts";
import { DeliveryError, sendLeadEmail, sendLeadTelegram } from "./lead-delivery.ts";
import type { LeadEnvironment, LeadFetch } from "./lead-delivery.ts";

const MAX_BODY_BYTES = 10_240;
type LogEntry = { channel: string; code: string; requestId: string };
type LeadDependencies = {
  env: LeadEnvironment;
  fetch: LeadFetch;
  now?: () => Date;
  logger?: (entry: LogEntry) => void;
  timeoutMs?: number;
};

function originAllowed(origin: string | null, env: LeadEnvironment): boolean {
  if (!origin) return false;
  let url: URL;
  try {
    url = new URL(origin);
  } catch {
    return false;
  }
  // Origin headers must be serialized origins, never URL paths or credentials.
  if (url.origin !== origin || url.username || url.password) return false;
  if (origin === "https://arzu.com.kz" || origin === "https://www.arzu.com.kz") return true;
  const production = env.VERCEL_ENV ? env.VERCEL_ENV === "production" : env.NODE_ENV === "production";
  if (!production && url.protocol === "http:" && url.hostname === "localhost") return true;
  if (url.protocol !== "https:" || url.port || !url.hostname.endsWith(".vercel.app")) return false;
  // Only Vercel's server-side values for THIS deployment/branch are trusted.
  // Every project's preview serves its own /api/lead with its own exact hosts.
  return [env.VERCEL_URL, env.VERCEL_BRANCH_URL, env.VERCEL_PROJECT_PRODUCTION_URL].some((host) => {
    if (!host) return false;
    try {
      const own = new URL(host.includes("://") ? host : `https://${host}`);
      return own.origin === origin && own.protocol === "https:" && !own.port &&
        !own.username && !own.password && own.hostname.endsWith(".vercel.app") &&
        own.pathname === "/" && !own.search && !own.hash;
    } catch {
      return false;
    }
  });
}

class BodyError extends Error {
  readonly status: number;
  constructor(status: number) { super("invalid_body"); this.status = status; }
}

async function readJson(request: Request): Promise<unknown> {
  const declaredLength = request.headers.get("content-length");
  if (declaredLength && /^\d+$/.test(declaredLength) && Number(declaredLength) > MAX_BODY_BYTES) {
    throw new BodyError(413);
  }
  if (!request.body) throw new BodyError(400);
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      if (size + value.byteLength > MAX_BODY_BYTES) {
        // Do not wait for a hostile producer to finish cancelling its stream.
        void reader.cancel().catch(() => undefined);
        throw new BodyError(413);
      }
      size += value.byteLength;
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(size);
  let position = 0;
  for (const chunk of chunks) { bytes.set(chunk, position); position += chunk.byteLength; }
  return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
}

export function createLeadHandler(dependencies: LeadDependencies) {
  const { env, fetch: fetcher } = dependencies;
  const now = dependencies.now ?? (() => new Date());
  const logger = dependencies.logger ?? ((entry: LogEntry) => console.error("lead_delivery_failed", entry));
  const timeoutMs = dependencies.timeoutMs ?? 10_000;
  return async (request: Request): Promise<Response> => {
    const reply = (status: number, body: object, extraHeaders: Record<string, string> = {}) =>
      Response.json(body, { status, headers: { "Cache-Control": "no-store", ...extraHeaders } });
    if (request.method !== "POST") return reply(405, { ok: false }, { Allow: "POST" });
    if (!originAllowed(request.headers.get("origin"), env)) return reply(403, { ok: false });
    const contentType = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
    if (contentType !== "application/json" ||
        (request.headers.has("content-encoding") && request.headers.get("content-encoding") !== "identity")) {
      return reply(400, { ok: false });
    }
    let input: unknown;
    try {
      input = await readJson(request);
    } catch (error) {
      return reply(error instanceof BodyError ? error.status : 400, { ok: false });
    }
    const spam = leadSpamSchema.safeParse(input);
    if (!spam.success) return reply(400, { ok: false });
    if (spam.data.website !== "" || spam.data.elapsedMs < LEAD_MIN_ELAPSED_MS) {
      return reply(200, { ok: true });
    }
    const parsed = leadFieldsSchema.safeParse(input);
    if (!parsed.success) {
      const errors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const field = String(issue.path[0]);
        errors[field] = "invalid";
      }
      return reply(400, { ok: false, errors });
    }
    const requestId = randomUUID();
    const submittedAt = now();
    const results = await Promise.allSettled([
      sendLeadEmail(parsed.data, env, fetcher, submittedAt, timeoutMs),
      sendLeadTelegram(parsed.data, env, fetcher, submittedAt, timeoutMs),
    ]);
    results.forEach((result, index) => {
      if (result.status === "rejected") {
        // Fixed codes only: never log raw Error, provider body, token, or lead.
        try {
          logger({ channel: index === 0 ? "resend" : "telegram", requestId,
            code: result.reason instanceof DeliveryError ? result.reason.code : "delivery_failed" });
        } catch { /* Logging cannot change a confirmed delivery into a failure. */ }
      }
    });
    return results.some((result) => result.status === "fulfilled")
      ? reply(200, { ok: true }) : reply(502, { ok: false });
  };
}
