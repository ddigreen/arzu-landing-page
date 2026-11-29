import { createClient } from "npm:@supabase/supabase-js@2.105.4";
import { ContactServiceError, createContactHandler } from "./handler.ts";
import { sendContactNotification } from "./notification.ts";

const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const resendApiKey = Deno.env.get("RESEND_API_KEY") ?? "";
const fromEmail = Deno.env.get("CONTACT_FROM_EMAIL") ?? "";
const toEmail = Deno.env.get("CONTACT_TO_EMAIL") ?? "ta-mak.kz@mail.ru";
const allowedOrigins = (Deno.env.get("CONTACT_ALLOWED_ORIGINS") ?? "https://arzu.com.kz,https://www.arzu.com.kz")
  .split(",").map((origin) => origin.trim()).filter(Boolean);
const ready = Boolean(supabaseUrl && serviceRoleKey && resendApiKey && fromEmail && toEmail && allowedOrigins.length);
const database = supabaseUrl && serviceRoleKey
  ? createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } })
  : null;

Deno.serve(createContactHandler({
  ready,
  allowedOrigins,
  async hashIp(ip) {
    const key = await crypto.subtle.importKey(
      "raw", new TextEncoder().encode(serviceRoleKey), { name: "HMAC", hash: "SHA-256" }, false, ["sign"],
    );
    const hash = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(ip));
    return Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, "0")).join("");
  },
  async reserve(submission, ipHash) {
    if (!database) throw new Error("database_unavailable");
    const { data, error } = await database.rpc("reserve_contact_request", {
      p_id: submission.requestId,
      p_name: submission.name,
      p_email: submission.email,
      p_phone: submission.phone,
      p_message: submission.message,
      p_ip_hash: ipHash,
    }).abortSignal(AbortSignal.timeout(8_000));
    if (error?.message === "rate_limit" || error?.message === "idempotency_conflict") {
      throw new ContactServiceError(error.message);
    }
    if (error || !data || data.id !== submission.requestId) throw new Error("reservation_failed");
    return { id: data.id as string, notified: data.notified === true, createdAt: data.created_at as string };
  },
  notify(submission) {
    return sendContactNotification(submission, { apiKey: resendApiKey, fromEmail, toEmail });
  },
  async markNotified(id, notificationId) {
    if (!database) throw new Error("database_unavailable");
    const { data, error } = await database.from("contact_requests")
      .update({ notified_at: new Date().toISOString(), notification_id: notificationId })
      .eq("id", id).select("id").abortSignal(AbortSignal.timeout(8_000)).single();
    if (error || data?.id !== id) throw new Error("notification_status_failed");
  },
  logError(stage, requestId) {
    console.error("contact-request failed", { stage, requestId });
  },
}));
