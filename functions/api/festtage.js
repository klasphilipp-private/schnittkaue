// Cloudflare Pages Function. Winter dates below are Berlin midnight (CET).
const START = Date.parse('2026-12-18T00:00:00+01:00');
const SWITCH = Date.parse('2026-12-27T00:00:00+01:00');
const JANUARY = Date.parse('2027-01-01T00:00:00+01:00');
const END = Date.parse('2027-01-07T00:00:00+01:00');
const headers = { 'Cache-Control': 'private, no-store' };
const empty = () => new Response(null, {status: 204, headers});

async function fingerprint(secret, motif, ip) {
  const bytes = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', bytes.encode(secret),
    {name: 'HMAC', hash: 'SHA-256'}, false, ['sign']);
  return crypto.subtle.sign('HMAC', key, bytes.encode(motif + ':' + ip));
}

export async function onRequestPost({request, env}) {
  const now = Date.now();
  const db = env.GREETINGS_DB;
  const ip = request.headers.get('CF-Connecting-IP');
  if (request.headers.get('Origin') !== new URL(request.url).origin ||
      request.headers.get('X-Schnittkaue') !== 'festtage' || !db || now < START) return empty();

  try {
    // Cleanup on the next visit after a motif ends, even after the last greeting.
    if (now >= SWITCH) {
      await db.prepare('DELETE FROM festtage WHERE expires <= ?').bind(now).run();
    }
    if (now >= END || !ip || !env.GREETINGS_SECRET) return empty();
    const winter = now < SWITCH;
    const motif = winter ? 'christmas-2026' : 'new-year-2027';
    const token = await fingerprint(env.GREETINGS_SECRET, motif, ip);
    // The primary key also serializes simultaneous visits from the same IP.
    const result = await db.prepare(
      'INSERT INTO festtage (token, expires) VALUES (?, ?) ON CONFLICT(token) DO NOTHING'
    ).bind(token, winter ? SWITCH : END).run();
    if (result.meta.changes !== 1) return empty();
    const phase = winter ? 'christmas' : now < JANUARY ? 'eve' : 'january';
    return Response.json({phase}, {headers});
  } catch {
    // An unavailable database must not interrupt the salon website or cause repeats.
    console.error('Festtagsgruß konnte nicht abgerufen werden.');
    return empty();
  }
}
