import test from "node:test";
import assert from "node:assert/strict";
import { ContactRequestError, formatContactPhone, sendContactRequest } from "../src/lib/contact-request.ts";

const submission = {
  name: "Тестовый посетитель", phone: "+77760000000", email: "visitor@example.com",
  topic: "wholesale", message: "Проверка заявки", page: "https://arzu.com.kz/business/",
  website: "", elapsedMs: 5000,
};

test("client posts the current request to the same-origin API and requires an explicit acknowledgement", async () => {
  let calls = 0;
  await sendContactRequest(submission, async (url, options) => {
    calls++;
    assert.equal(url, "/api/lead");
    assert.equal(options.method, "POST");
    assert.equal(options.headers["Content-Type"], "application/json");
    assert.equal(options.credentials, "same-origin");
    assert.equal(options.signal.aborted, false);
    assert.deepEqual(JSON.parse(options.body), submission);
    return Response.json({ ok: true });
  });
  assert.equal(calls, 1);
});

test("client rejects missing, false or non-200 acknowledgements without retrying", async () => {
  for (const [body, status] of [[null, 200], [{}, 200], [{ ok: false }, 200],
    [{ ok: true }, 201], [{ ok: true }, 202], [{ ok: true }, 502], [[{ ok: true }], 200]]) {
    let calls = 0;
    await assert.rejects(sendContactRequest(submission, async () => {
      calls++;
      return Response.json(body, { status });
    }), ContactRequestError);
    assert.equal(calls, 1);
  }
});

test("client accepts only known field identifiers and never exposes server error strings", async () => {
  await assert.rejects(sendContactRequest(submission, async () => Response.json({
    ok: false, errors: { phone: "<script>private provider message</script>", unexpected: "secret" },
  }, { status: 400 })), (error) => {
    assert.equal(error.status, 400);
    assert.deepEqual(error.fields, ["phone"]);
    assert.ok(!error.message.includes("script"));
    assert.ok(!JSON.stringify(error).includes("secret"));
    return true;
  });
});

test("client turns network failures and non-JSON fallback pages into unconfirmed requests", async () => {
  for (const request of [async () => { throw new Error("offline"); },
    async () => new Response("<html>Static fallback</html>", { status: 200 })]) {
    await assert.rejects(sendContactRequest(submission, request), ContactRequestError);
  }
});

test("client aborts a stalled request and does not report success", async () => {
  let aborted = false;
  await assert.rejects(sendContactRequest(submission, async (_url, options) => new Promise((_resolve, reject) => {
    options.signal.addEventListener("abort", () => {
      aborted = true;
      reject(new Error("aborted"));
    }, { once: true });
  }), 10), ContactRequestError);
  assert.equal(aborted, true);
});

test("telephone mask handles full +7 and 8 numbers while preserving invalid input for validation", () => {
  for (const input of ["+7 (776) 918-97-23", "87769189723", "7 776 918 97 23"]) {
    assert.equal(formatContactPhone(input), "+7 (776) 918-97-23");
  }
  for (const invalid of ["+87769189723", "+44 20 7946 1234", "777691897231", "7abc7769189723", "9189723"]) {
    assert.equal(formatContactPhone(invalid), invalid);
  }
  assert.equal(formatContactPhone(""), "");
  assert.equal(formatContactPhone("+7"), "+7");
});

test("telephone mask lets the visitor delete separators and digits", () => {
  assert.equal(formatContactPhone("+7 (776", "deleteContentBackward"), "+7 (776");
  assert.equal(formatContactPhone("+7 (77", "deleteContentBackward"), "+7 (77");
  assert.equal(formatContactPhone("+7 (776 918", "deleteContentForward"), "+7 (776 918");
  assert.equal(formatContactPhone("+7 (776 918"), "+7 (776) 918");
});
