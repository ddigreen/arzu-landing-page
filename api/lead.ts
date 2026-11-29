import { createLeadHandler } from "../server/lead-handler.ts";

// Web Request signature on Vercel's default Node.js runtime (not Edge).
// Shared modules stay outside api/ so Vercel exposes only this endpoint.
export default {
  fetch: createLeadHandler({ env: process.env, fetch: globalThis.fetch }),
};
