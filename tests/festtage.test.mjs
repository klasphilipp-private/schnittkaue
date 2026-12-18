import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {onRequestPost} from '../functions/api/festtage.js';

test('Berlin midnight, concurrent visits, two independent motifs, cleanup', async t => {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  db.exec(readFileSync(new URL('../festtage.sql',import.meta.url), 'utf8'));
  const env = {
    GREETINGS_SECRET: crypto.randomUUID(),
    GREETINGS_DB: {prepare: sql => ({bind: (...params) => ({
      run: () => ({meta: db.prepare(sql).run(...params.map(v =>
        v instanceof ArrayBuffer ? new Uint8Array(v) : v))})
    })})}
  };
  const time = t.mock.method(Date, 'now');
  const at = iso => time.mock.mockImplementation(() => Date.parse(iso + 'Z'));
  const count = () => db.prepare('select count(*) as n from festtage').get().n;
  async function visit(ip = '192.0.2.1', origin = 'https://schnittkaue.de') {
    const request = new Request('https://schnittkaue.de/api/festtage', {
      method: 'POST', headers: {origin, 'CF-Connecting-IP':ip, 'X-Schnittkaue':'festtage'}
    });
    const res = await onRequestPost({request, env});
    assert.match(res.headers.get('Cache-Control'), /no-store/);
    if (res.status === 204) return null;
    assert.equal(res.status, 200);
    return (await res.json()).phase;
  }
  at('2026-12-17T22:59:59');
  assert.equal(await visit(), null);
  at('2026-12-17T23:00:00');
  assert.equal(await visit(''), null);
  assert.equal(await visit('192.0.2.1','https://example.org'), null);
  const answers = await Promise.all(Array.from({length:10}, () => visit()));
  assert.deepEqual(answers.filter(Boolean), ['christmas']);
  const christmas = db.prepare('select token from festtage').get().token;
  assert.equal(christmas.length, 32);
  at('2026-12-26T22:59:59');
  assert.equal(await visit(), null);
  assert.equal(await visit('2001:db8::1'), 'christmas');
  at('2026-12-26T23:00:00');
  assert.equal(await visit(), 'eve');
  assert.equal(count(), 1);
  assert.notDeepEqual(db.prepare('select token from festtage').get().token, christmas);
  at('2026-12-31T22:59:59');
  assert.equal(await visit('192.0.2.2'), 'eve');
  at('2026-12-31T23:00:00');
  assert.equal(await visit(), null);
  assert.equal(await visit('192.0.2.3'), 'january');
  at('2027-01-06T22:59:59');
  assert.equal(await visit('192.0.2.4'), 'january');
  at('2027-01-06T23:00:00');
  assert.equal(await visit('192.0.2.5'), null);
  assert.equal(count(), 0);
  at('2027-12-24T11:00:00');
  assert.equal(await visit(), null);
});
