import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { PGlite } from '@electric-sql/pglite';

test('contact migration enforces private storage, idempotency and rate limits', async () => {
  const db = new PGlite();
  try {
    await db.exec('create role anon; create role authenticated; create role service_role bypassrls; grant usage on schema public to anon, authenticated, service_role;');
    await db.exec(await readFile(new URL('../supabase/migrations/20261026000100_contact_requests.sql', import.meta.url), 'utf8'));
    const reserve = (id, email, ipHash, message = 'Тестовая заявка') => db.query(
      'select public.reserve_contact_request($1, $2, $3, $4, $5, $6) as result',
      [id, 'Тестовый посетитель', email, '', message, ipHash],
    );
    await db.exec('set role service_role');
    const id = randomUUID();
    const first = await reserve(id, 'test@example.com', 'a'.repeat(64));
    assert.equal(first.rows[0].result.id, id);
    assert.equal(first.rows[0].result.notified, false);
    assert.ok(Number.isFinite(Date.parse(first.rows[0].result.created_at)));
    const retry = await reserve(id, 'test@example.com', 'a'.repeat(64));
    assert.deepEqual(retry.rows[0].result, first.rows[0].result);
    assert.equal((await db.query('select count(*)::int as count from public.contact_requests')).rows[0].count, 1);
    await assert.rejects(reserve(id, 'test@example.com', 'a'.repeat(64), 'Другой текст'), /idempotency_conflict/);
    await db.query('update public.contact_requests set notified_at = now(), notification_id = $1 where id = $2', ['email-confirmed', id]);
    assert.equal((await reserve(id, 'test@example.com', 'a'.repeat(64))).rows[0].result.notified, true);

    for (let i = 0; i < 2; i++) await reserve(randomUUID(), 'test@example.com', 'a'.repeat(64));
    await assert.rejects(reserve(randomUUID(), 'test@example.com', 'b'.repeat(64)), /rate_limit/);
    for (let i = 0; i < 2; i++) await reserve(randomUUID(), `other-${i}@example.com`, 'a'.repeat(64));
    await assert.rejects(reserve(randomUUID(), 'new@example.com', 'a'.repeat(64)), /rate_limit/);
    for (let i = 0; i < 95; i++) {
      await reserve(randomUUID(), `global-${i}@example.com`, i.toString(16).padStart(64, '0'));
    }
    await assert.rejects(reserve(randomUUID(), 'global-over-limit@example.com', 'f'.repeat(64)), /rate_limit/);

    for (const role of ['anon', 'authenticated']) {
      await db.exec(`reset role; set role ${role}`);
      await assert.rejects(db.query('select * from public.contact_requests'), /permission denied/);
      await assert.rejects(reserve(randomUUID(), 'private@example.com', 'c'.repeat(64)), /permission denied/);
      await assert.rejects(db.query('delete from public.contact_requests'), /permission denied/);
    }
    await db.exec('reset role');
    assert.equal((await db.query("select relrowsecurity from pg_class where oid = 'public.contact_requests'::regclass")).rows[0].relrowsecurity, true);
  } finally {
    await db.close();
  }
});
