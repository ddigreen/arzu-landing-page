import test from 'node:test';
import assert from 'node:assert/strict';
import { createContactHandler, ContactServiceError } from '../supabase/functions/contact-request/handler.ts';
import { sendContactNotification } from '../supabase/functions/contact-request/notification.ts';
import { sendContactRequest } from '../src/lib/contact-request.ts';

const submission = {
  requestId: 'c3531a0f-d020-419c-9479-f8155032f2bb',
  name: '  Тестовый посетитель  ', email: ' TEST@example.com ',
  phone: '+7 (776) 000-00-00', message: 'Проверка заявки', companyWebsite: '',
};
function setup(overrides = {}) {
  const calls = [];
  const handler = createContactHandler({
    ready: true, allowedOrigins: ['https://arzu.com.kz'],
    hashIp: async () => 'a'.repeat(64),
    reserve: async (body) => { calls.push(['reserve', body]); return { id: body.requestId, notified: false, createdAt: new Date().toISOString() }; },
    notify: async (body) => { calls.push(['notify', body]); return 'email-id'; },
    markNotified: async (id) => { calls.push(['mark', id]); },
    logError: (stage, id) => calls.push(['error', stage, id]),
    ...overrides,
  });
  return { handler, calls };
}
function request(body = submission, headers = {}) {
  return new Request('https://example.supabase.co/functions/v1/contact-request', {
    method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://arzu.com.kz', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

test('accepts only after durable reservation and confirmed notification', async () => {
  const { handler, calls } = setup();
  const response = await handler(request());
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { accepted: true, requestId: submission.requestId });
  assert.deepEqual(calls.map(([stage]) => stage), ['reserve', 'notify', 'mark']);
  assert.equal(calls[0][1].name, 'Тестовый посетитель');
  assert.equal(calls[0][1].email, 'test@example.com');
  assert.equal(response.headers.get('access-control-allow-origin'), 'https://arzu.com.kz');
});

test('failed storage never sends an email or reports success', async () => {
  const { handler, calls } = setup({ reserve: async () => { throw new Error('database unavailable'); } });
  const response = await handler(request());
  assert.equal(response.status, 503);
  assert.equal((await response.json()).accepted, undefined);
  assert.deepEqual(calls.map(([stage]) => stage), ['error']);
  assert.equal(calls[0][1], 'reserve');
});

test('failed mail or notification status never produces false success', async () => {
  for (const stage of ['notify', 'markNotified']) {
    const { handler } = setup({ [stage]: async () => { throw new Error('service unavailable'); } });
    const response = await handler(request());
    assert.equal(response.status, 503);
    assert.equal((await response.json()).accepted, undefined);
  }
});

test('a confirmed retry does not send another email', async () => {
  const { handler, calls } = setup({ reserve: async (body) => ({ id: body.requestId, notified: true }) });
  assert.equal((await handler(request())).status, 200);
  assert.equal(calls.length, 0);
});

test('an uncertain delivery older than the email idempotency window is not resent', async () => {
  const { handler, calls } = setup({ reserve: async (body) => ({
    id: body.requestId, notified: false, createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
  }) });
  assert.equal((await handler(request())).status, 503);
  assert.deepEqual(calls.map(([stage]) => stage), ['error']);
});

test('caller-supplied XFF does not choose the rate-limit bucket', async () => {
  let seenIp;
  const { handler } = setup({ hashIp: async (ip) => { seenIp = ip; return 'a'.repeat(64); } });
  await handler(request(submission, { 'x-forwarded-for': 'fake-client' }));
  assert.equal(seenIp, 'unknown');
  await handler(request(submission, { 'x-forwarded-for': 'fake-client', 'cf-connecting-ip': '192.0.2.1' }));
  assert.equal(seenIp, '192.0.2.1');
});

test('validation, honeypot and request IDs are checked before storage', async () => {
  for (const invalid of [
    { name: '' }, { email: 'bad-email' }, { phone: '<script>' },
    { message: 'x'.repeat(1001) }, { requestId: 'invalid' },
    { companyWebsite: 'https://spam.example' }, { name: 123 },
  ]) {
    const { handler, calls } = setup();
    assert.equal((await handler(request({ ...submission, ...invalid }))).status, 400);
    assert.equal(calls.length, 0);
  }
});

test('rejects oversized and malformed requests, including without Content-Length', async () => {
  const { handler, calls } = setup();
  assert.equal((await handler(request('x'.repeat(12001)))).status, 413);
  assert.equal((await handler(request('{broken json'))).status, 400);
  assert.equal((await handler(request(submission, { 'Content-Type': 'text/plain' }))).status, 415);
  assert.equal(calls.length, 0);
});

test('preflight is handled and foreign origins cannot submit', async () => {
  const { handler, calls } = setup();
  assert.equal((await handler(new Request('https://example.com', {
    method: 'OPTIONS', headers: { Origin: 'https://arzu.com.kz' },
  }))).status, 204);
  assert.equal((await handler(request(submission, { Origin: 'https://other.example' }))).status, 403);
  assert.equal(calls.length, 0);
});

test('missing configuration, rate limits and payload conflicts are explicit failures', async () => {
  assert.equal((await setup({ ready: false }).handler(request())).status, 503);
  for (const [code, status] of [['rate_limit', 429], ['idempotency_conflict', 409]]) {
    const { handler } = setup({ reserve: async () => { throw new ContactServiceError(code); } });
    const response = await handler(request());
    assert.equal(response.status, status);
    if (status === 429) assert.equal(response.headers.get('retry-after'), '3600');
  }
});

test('email uses fixed recipient, plain text, reply-to and stable idempotency', async () => {
  let sent;
  const id = await sendContactNotification(submission, {
    apiKey: 'test-only', fromEmail: 'ARZU <forms@example.com>', toEmail: 'owner@example.com',
  }, async (url, options) => {
    sent = { url, options, body: JSON.parse(options.body) };
    return Response.json({ id: 'confirmed-email' });
  });
  assert.equal(id, 'confirmed-email');
  assert.deepEqual(sent.body.to, ['owner@example.com']);
  assert.equal(sent.body.reply_to, submission.email);
  assert.equal(sent.body.html, undefined);
  assert.equal(sent.options.headers['Idempotency-Key'], `contact-request/${submission.requestId}`);
  assert.ok(sent.body.text.includes(submission.message));
  for (const response of [Response.json({ error: 'bad' }, { status: 500 }), Response.json({})]) {
    await assert.rejects(sendContactNotification(submission, {
      apiKey: 'test-only', fromEmail: 'test@example.com', toEmail: 'owner@example.com',
    }, async () => response));
  }
});

test('client requires matching affirmative acknowledgement and propagates failures', async () => {
  for (const data of [null, {}, { accepted: false }, { accepted: true, requestId: 'wrong-id' }]) {
    await assert.rejects(sendContactRequest(submission, submission.requestId, '', async () => ({ data, error: null })));
  }
  await assert.rejects(sendContactRequest(submission, submission.requestId, '', async () => {
    throw new Error('network offline');
  }), /Данные сохранены/);
  await assert.rejects(sendContactRequest(submission, submission.requestId, '', async () => ({
    data: null, error: { context: new Response(null, { status: 429 }) },
  })), /повторите позже/);
  await sendContactRequest(submission, submission.requestId, '', async (body, signal) => {
    assert.equal(body.requestId, submission.requestId);
    assert.equal(signal.aborted, false);
    return { data: { accepted: true, requestId: body.requestId }, error: null };
  });
});
