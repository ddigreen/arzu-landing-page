import test from "node:test";
import assert from "node:assert/strict";
import { createLeadHandler } from "../server/lead-handler.ts";

// Every handler gets a fetch stub. These tests never send real email or Telegram messages.
const fixedTime = new Date("2026-11-30T01:02:03.000Z");
const validEnv = {
  VERCEL_ENV: "production",
  NODE_ENV: "production",
  VERCEL_URL: "arzu-landing-page-abc123-example-team.vercel.app",
  VERCEL_BRANCH_URL: "arzu-landing-page-git-feature-lead-form-example-team.vercel.app",
  RESEND_API_KEY: "test-resend-not-a-real-key",
  LEAD_FROM_EMAIL: "ARZU — сайт <noreply@arzu.com.kz>",
  LEAD_TO_EMAIL: "owner@example.com, sales@example.com",
  TELEGRAM_BOT_TOKEN: "123456:test-only-not-a-real-token",
  TELEGRAM_CHAT_ID: "-1001234567890",
};
const submission = {
  name: "  Тестовый посетитель  ",
  phone: "8 (776) 000-00-00",
  email: "test@example.com",
  topic: "wholesale",
  message: "Проверка оптовой заявки",
  page: "https://arzu.com.kz/business/?product=zhaima-300",
  website: "",
  elapsedMs: 3500,
};

function request(body = submission, { headers = {}, method = "POST" } = {}) {
  const requestHeaders = new Headers({
    "Content-Type": "application/json",
    Origin: "https://arzu.com.kz",
  });
  for (const [name, value] of Object.entries(headers)) {
    if (value === null) requestHeaders.delete(name);
    else requestHeaders.set(name, value);
  }
  return new Request("https://arzu.com.kz/api/lead", {
    method,
    headers: requestHeaders,
    ...(method === "GET" || method === "HEAD" ? {} : {
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  });
}

function setup({ env = {}, fetch: fetchOverride, timeoutMs, ...overrides } = {}) {
  const calls = [];
  const logs = [];
  const fetchStub = async (url, options) => {
    const channel = String(url) === "https://api.resend.com/emails" ? "resend" : "telegram";
    assert.ok(channel === "resend" || String(url).startsWith("https://api.telegram.org/bot"),
      `Unexpected provider URL: ${url}`);
    const call = { channel, url: String(url), options, body: JSON.parse(options.body) };
    calls.push(call);
    if (fetchOverride) return fetchOverride(call);
    return channel === "resend"
      ? Response.json({ id: "test-email-id" })
      : Response.json({ ok: true, result: { message_id: 17 } });
  };
  const handler = createLeadHandler({
    env: { ...validEnv, ...env },
    fetch: fetchStub,
    now: () => fixedTime,
    logger: (entry) => logs.push(entry),
    ...(timeoutMs === undefined ? {} : { timeoutMs }),
    ...overrides,
  });
  return { handler, calls, logs };
}

function callFor(calls, channel) {
  const call = calls.find((entry) => entry.channel === channel);
  assert.ok(call, `Missing ${channel} request`);
  return call;
}

function renderedTelegramText(html) {
  return html.replace(/<[^>]*>/g, "")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#(?:39|x27);/g, "'").replace(/&amp;/g, "&");
}

test("valid lead is accepted after both mocked providers confirm, with normalized phone and Almaty time", async () => {
  const { handler, calls, logs } = setup();
  const response = await handler(request());
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true });
  assert.equal(calls.length, 2);
  assert.deepEqual(logs, []);
  const email = callFor(calls, "resend");
  const telegram = callFor(calls, "telegram");
  assert.equal(email.options.method, "POST");
  assert.equal(telegram.options.method, "POST");
  assert.deepEqual(email.body.to, ["owner@example.com", "sales@example.com"]);
  assert.equal(email.body.from, validEnv.LEAD_FROM_EMAIL);
  assert.equal(email.body.reply_to, submission.email);
  assert.match(email.body.subject, /Заявка с сайта: Тестовый посетитель/);
  assert.ok(email.body.html.includes("+77760000000"));
  assert.ok(email.body.text.includes("+77760000000"));
  assert.equal(telegram.body.chat_id, validEnv.TELEGRAM_CHAT_ID);
  assert.equal(telegram.body.parse_mode, "HTML");
  const text = renderedTelegramText(telegram.body.text);
  assert.ok(text.includes("Тестовый посетитель"));
  assert.ok(text.includes("+77760000000"));
  assert.ok(text.includes(submission.email));
  assert.ok(text.includes(submission.message));
  assert.match(text, /06:02(?::03)?/);
  assert.ok(telegram.body.text.includes(submission.page));
});

test("filled honeypot silently returns 200 and calls neither provider, even with invalid visible fields", async () => {
  const { handler, calls, logs } = setup();
  const response = await handler(request({ ...submission, name: "", phone: "bad", website: "https://spam.example" }));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true });
  assert.deepEqual(calls, []);
  assert.deepEqual(logs, []);
});

test("elapsedMs below 3000 is ignored, while exactly 3000 proceeds", async () => {
  for (const elapsedMs of [0, 100, 2999.9]) {
    const { handler, calls } = setup();
    const response = await handler(request({ ...submission, elapsedMs }));
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true });
    assert.equal(calls.length, 0);
  }
  const { handler, calls } = setup();
  assert.equal((await handler(request({ ...submission, elapsedMs: 3000 }))).status, 200);
  assert.equal(calls.length, 2);
});

test("invalid phone returns 400 without contacting either provider", async () => {
  for (const phone of ["", "+1 202 555 0123", "+7 776 000 000", "+7 776 000 00000", "abc+77760000000", "+7<script>7760000000"]) {
    const { handler, calls } = setup();
    const response = await handler(request({ ...submission, phone }));
    assert.equal(response.status, 400, phone);
    const body = await response.json();
    assert.equal(body.ok, false);
    assert.ok(body.errors?.phone, "Phone validation must identify the field");
    assert.equal(calls.length, 0);
  }
});

test("supported +7 and 8 phone spellings normalize to the same canonical phone", async () => {
  for (const phone of ["+77760000000", "+7 (776) 000-00-00", "8 776 000 00 00", "87760000000"]) {
    const { handler, calls } = setup();
    assert.equal((await handler(request({ ...submission, phone }))).status, 200, phone);
    assert.ok(callFor(calls, "resend").body.text.includes("+77760000000"));
  }
});

test("Telegram chat error does not fail a lead accepted by email", async () => {
  const { handler, calls, logs } = setup({
    env: { TELEGRAM_CHAT_ID: "invalid-chat" },
    fetch: ({ channel }) => channel === "resend"
      ? Response.json({ id: "accepted-email" })
      : Response.json({ ok: false, error_code: 400, description: "Bad Request: chat not found" }, { status: 400 }),
  });
  const response = await handler(request());
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true });
  assert.equal(calls.length, 2);
  assert.equal(logs.length, 1);
  assert.equal(logs[0].channel, "telegram");
});

test("a confirmed Telegram message also succeeds when email fails", async () => {
  const { handler, calls } = setup({ fetch: ({ channel }) => channel === "telegram"
    ? Response.json({ ok: true, result: { message_id: 42 } })
    : Response.json({ message: "invalid API key" }, { status: 401 }) });
  const response = await handler(request());
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true });
  assert.equal(calls.length, 2);
});

test("both provider failures return 502 without success acknowledgement or private log data", async () => {
  const { handler, calls, logs } = setup({ fetch: ({ url }) => {
    throw new Error(`Sensitive provider failure ${url} ${submission.name} ${submission.email} ${submission.phone} ${submission.message}`);
  } });
  const response = await handler(request());
  assert.equal(response.status, 502);
  assert.deepEqual(await response.json(), { ok: false });
  assert.equal(calls.length, 2);
  assert.equal(logs.length, 2);
  for (const entry of logs) {
    assert.deepEqual(Object.keys(entry).sort(), ["channel", "code", "requestId"]);
    assert.equal(typeof entry.code, "string");
    assert.equal(typeof entry.requestId, "string");
    assert.ok(entry.requestId.length > 0);
  }
  const serialized = JSON.stringify(logs);
  for (const value of [submission.name.trim(), submission.email, submission.phone, submission.message,
    validEnv.RESEND_API_KEY, validEnv.TELEGRAM_BOT_TOKEN, "api.telegram.org"]) {
    assert.ok(!serialized.includes(value), `Log leaked ${value}`);
  }
});

test("an HTTP 200 without affirmative provider payload does not count as delivery", async () => {
  for (const telegramPayload of [{ ok: false }, { ok: true }, { result: { message_id: 1 } }]) {
    const { handler } = setup({ fetch: ({ channel }) => Response.json(channel === "resend" ? {} : telegramPayload) });
    assert.equal((await handler(request())).status, 502);
  }
});

test("both delivery attempts start before either finishes", async () => {
  let releases;
  const pending = new Promise((resolve) => { releases = resolve; });
  const { handler, calls } = setup({ fetch: async ({ channel }) => {
    await pending;
    return channel === "resend" ? Response.json({ id: "accepted-email" })
      : Response.json({ ok: true, result: { message_id: 9 } });
  } });
  const result = handler(request());
  try {
    for (let turns = 0; turns < 20 && calls.length < 2; turns += 1) {
      await new Promise((resolve) => setImmediate(resolve));
    }
    assert.equal(calls.length, 2, "Serial delivery would leave the second provider waiting");
  } finally {
    releases();
  }
  assert.equal((await result).status, 200);
});

test("provider timeout aborts a stalled fetch while preserving success from the other channel", async () => {
  let telegramAborted = false;
  const { handler } = setup({ timeoutMs: 15, fetch: ({ channel, options }) => {
    if (channel === "resend") return Response.json({ id: "accepted-email" });
    return new Promise((resolve, reject) => {
      options.signal.addEventListener("abort", () => {
        telegramAborted = true;
        reject(new DOMException("Test request aborted", "AbortError"));
      }, { once: true });
    });
  } });
  assert.equal((await handler(request())).status, 200);
  assert.equal(telegramAborted, true);
});

test("POST and JSON are required; malformed JSON and envelopes never contact providers", async () => {
  for (const method of ["GET", "HEAD", "PUT", "OPTIONS"]) {
    const { handler, calls } = setup();
    assert.equal((await handler(request(submission, { method }))).status, 405, method);
    assert.equal(calls.length, 0);
  }
  for (const body of ["{broken json", "null", "[]", "42"]) {
    const { handler, calls } = setup();
    assert.equal((await handler(request(body))).status, 400, body);
    assert.equal(calls.length, 0);
  }
  for (const contentType of ["text/plain", "application/x-www-form-urlencoded", null]) {
    const { handler, calls } = setup();
    assert.equal((await handler(request(submission, { headers: { "Content-Type": contentType } }))).status, 400);
    assert.equal(calls.length, 0);
  }
  assert.equal((await setup().handler(request(submission, { headers: { "Content-Type": "application/json; charset=utf-8" } }))).status, 200);
});

test("only company origins and this deployment's trusted preview origins are accepted", async () => {
  for (const origin of ["https://arzu.com.kz", "https://www.arzu.com.kz", `https://${validEnv.VERCEL_URL}`, `https://${validEnv.VERCEL_BRANCH_URL}`]) {
    const { handler } = setup();
    assert.equal((await handler(request(submission, { headers: { Origin: origin } }))).status, 200, origin);
  }
  for (const origin of [null, "null", "https://evil.example", "https://another-project.vercel.app", "http://arzu.com.kz",
    "https://arzu.com.kz.evil.example", `https://${validEnv.VERCEL_URL}.evil.example`, "https://arzu.com.kz/path", "http://localhost:3000"]) {
    const { handler, calls } = setup();
    assert.equal((await handler(request(submission, { headers: { Origin: origin } }))).status, 403, String(origin));
    assert.equal(calls.length, 0);
  }
});

test("HTTP localhost is available only outside production and VERCEL_ENV takes precedence", async () => {
  for (const origin of ["http://localhost", "http://localhost:3000", "http://localhost:4173"]) {
    const { handler } = setup({ env: { VERCEL_ENV: "preview", NODE_ENV: "production" } });
    assert.equal((await handler(request(submission, { headers: { Origin: origin } }))).status, 200, origin);
  }
  const { handler, calls } = setup({ env: { VERCEL_ENV: undefined, NODE_ENV: "production" } });
  assert.equal((await handler(request(submission, { headers: { Origin: "http://localhost:3000" } }))).status, 403);
  assert.equal(calls.length, 0);
});

test("visible field limits and elapsedMs type are enforced before delivery", async () => {
  for (const invalid of [
    { name: "а" }, { name: "а".repeat(81) }, { email: "not-an-email" },
    { topic: "unknown" }, { message: "а".repeat(2001) },
    { page: "javascript:alert(1)" }, { page: "ftp://example.com" }, { page: "not-a-url" },
    { page: `https://arzu.com.kz/${"a".repeat(2048)}` },
    { elapsedMs: -1 }, { elapsedMs: "3500" }, { elapsedMs: null },
    { website: null },
  ]) {
    const { handler, calls } = setup();
    const response = await handler(request({ ...submission, ...invalid }));
    assert.equal(response.status, 400, JSON.stringify(invalid));
    assert.equal(calls.length, 0);
  }
  for (const key of ["name", "phone", "page", "elapsedMs", "website"]) {
    const body = { ...submission };
    delete body[key];
    const { handler, calls } = setup();
    assert.equal((await handler(request(body))).status, 400, `Missing ${key}`);
    assert.equal(calls.length, 0);
  }
});

test("optional email, topic and message may be empty or omitted; blank email has no reply_to", async () => {
  const minimal = { name: "Тест", phone: "+77760000000", page: submission.page, website: "", elapsedMs: 3000 };
  for (const body of [minimal, { ...minimal, email: "   ", topic: "", message: "" }]) {
    const { handler, calls } = setup();
    assert.equal((await handler(request(body))).status, 200);
    assert.ok(!Object.hasOwn(callFor(calls, "resend").body, "reply_to"));
  }
  const { handler } = setup();
  assert.equal((await handler(request({ ...minimal, name: "а".repeat(80), message: "а".repeat(2000) }))).status, 200);
});

test("HTML injection stays literal in email and Telegram, while text email preserves the original message", async () => {
  const dangerous = {
    ...submission,
    name: "<Тест & Co>",
    message: '<script>alert("x")</script> & <b>не разметка</b>',
    page: "https://arzu.com.kz/business/?first=1&second=2",
  };
  const { handler, calls } = setup();
  assert.equal((await handler(request(dangerous))).status, 200);
  const email = callFor(calls, "resend").body;
  const telegram = callFor(calls, "telegram").body;
  for (const html of [email.html, telegram.text]) {
    assert.ok(!html.includes("<script>"));
    assert.ok(!html.includes("<Тест"));
    assert.ok(html.includes("&lt;script&gt;"));
    assert.ok(html.includes("&lt;Тест &amp; Co&gt;"));
  }
  assert.ok(email.text.includes(dangerous.message));
  const telegramPlain = renderedTelegramText(telegram.text);
  assert.ok(telegramPlain.includes(dangerous.name));
  assert.ok(telegramPlain.includes(dangerous.message));
});

test("a full 2000-character escaped message stays intact and fits Telegram's parsed-text limit", async () => {
  const message = "<&>".repeat(666) + "Ққ";
  assert.equal(message.length, 2000);
  const page = `https://arzu.com.kz/business/?source=${"a".repeat(1950)}`;
  const { handler, calls } = setup();
  assert.equal((await handler(request({ ...submission, name: "а".repeat(80), message, page }))).status, 200);
  const telegram = callFor(calls, "telegram").body;
  const plain = renderedTelegramText(telegram.text);
  assert.ok(plain.includes(message), "Customer text must not be silently truncated");
  assert.ok(plain.length < 4096, `Telegram rendered message is ${plain.length} characters`);
  assert.ok(telegram.text.includes(page), "Page URL may be a link but must be retained");
});

test("actual body bytes are limited without Content-Length, including streamed multibyte chunks", async () => {
  const { handler, calls } = setup();
  const encoder = new TextEncoder();
  const smallJson = JSON.stringify(submission);
  const exact = encoder.encode(smallJson + " ".repeat(10240 - encoder.encode(smallJson).byteLength));
  assert.equal((await handler(new Request("https://arzu.com.kz/api/lead", {
    method: "POST", headers: { Origin: "https://arzu.com.kz", "Content-Type": "application/json" },
    body: exact,
  }))).status, 200);
  calls.length = 0;
  let cancelled = false;
  const bytes = encoder.encode("қ".repeat(5121));
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(bytes.slice(0, 4000));
      controller.enqueue(bytes.slice(4000, 8000));
      controller.enqueue(bytes.slice(8000));
    },
    cancel() { cancelled = true; },
  });
  const response = await handler(new Request("https://arzu.com.kz/api/lead", {
    method: "POST", headers: { Origin: "https://arzu.com.kz", "Content-Type": "application/json" },
    body: stream, duplex: "half",
  }));
  assert.equal(response.status, 413);
  assert.equal(calls.length, 0);
  assert.equal(cancelled, true);
  assert.equal((await handler(request("x".repeat(10241)))).status, 413);
  assert.equal(calls.length, 0);
});

test("oversized Content-Length is rejected before notifying providers", async () => {
  const { handler, calls } = setup();
  const response = await handler(request(submission, { headers: { "Content-Length": "10241" } }));
  assert.equal(response.status, 413);
  assert.equal(calls.length, 0);
});

test("missing channel configuration still permits the other channel but never produces false success", async () => {
  for (const env of [{ RESEND_API_KEY: "" }, { TELEGRAM_BOT_TOKEN: "" }]) {
    const { handler, calls } = setup({ env });
    assert.equal((await handler(request())).status, 200);
    assert.equal(calls.length, 1);
  }
  const { handler, calls } = setup({ env: { RESEND_API_KEY: "", TELEGRAM_BOT_TOKEN: "" } });
  assert.equal((await handler(request())).status, 502);
  assert.equal(calls.length, 0);
});

test("an unverified sender domain cannot be used even when the recipient is valid", async () => {
  const { handler, calls } = setup({ env: { LEAD_FROM_EMAIL: "ARZU <noreply@other.example>" } });
  assert.equal((await handler(request())).status, 200);
  assert.ok(!calls.some((call) => call.channel === "resend"));
  assert.equal(calls.length, 1);
});
