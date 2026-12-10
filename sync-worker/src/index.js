// Grammar highlighter sync Worker (Cloudflare Workers + D1). Single user, no accounts.
//
//   POST /sync   Authorization: Bearer <SYNC_TOKEN>
//   body:  { items: [{ id, known, updated_at, stage? }] }   (only items with real timestamps)
//   reply: { items: [...full merged table...], serverTime }
//
//   POST /exposure   Authorization: Bearer <SYNC_TOKEN>
//   body:  { log: { device, rev, points, … } }   (this device's exposure log)
//   reply: { logs: [every device's log], serverTime }
//   Each device's row is replaced only by a higher rev. Logs are never summed here, so
//   uploading twice or from several devices can't double count.
//
// Merge per item, done atomically in SQL: the incoming row replaces the stored one only if its
// updated_at is newer, or equal with a higher stage rank (Known > Faint > Learn > none), so
// on a tie known=1 wins. Rows are never deleted: un-marking arrives as known=0 with a newer time.

const MAX_ITEMS = 5000;
const STAGES = new Set(['learn', 'faint', 'known', 'none']);
const RANK_SQL = (t) => `(CASE COALESCE(${t}.stage, CASE WHEN ${t}.known = 1 THEN 'known' ELSE 'learn' END)
  WHEN 'known' THEN 3 WHEN 'faint' THEN 2 WHEN 'learn' THEN 1 ELSE 0 END)`;

const UPSERT = `
INSERT INTO grammar_state (id, known, updated_at, stage) VALUES (?1, ?2, ?3, ?4)
ON CONFLICT(id) DO UPDATE SET known = excluded.known, updated_at = excluded.updated_at, stage = excluded.stage
WHERE excluded.updated_at > grammar_state.updated_at
   OR (excluded.updated_at = grammar_state.updated_at AND ${RANK_SQL('excluded')} > ${RANK_SQL('grammar_state')})`;

const MAX_LOG_BYTES = 1_900_000; // D1 keeps a row value under 2 MB
const UPSERT_LOG = `
INSERT INTO exposure_log (device, rev, data, updated_at) VALUES (?1, ?2, ?3, ?4)
ON CONFLICT(device) DO UPDATE SET rev = excluded.rev, data = excluded.data, updated_at = excluded.updated_at
WHERE excluded.rev > exposure_log.rev`;

function cors(request) {
  return {
    'Access-Control-Allow-Origin': request.headers.get('Origin') || '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function json(request, status, body) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...cors(request) } });
}

// Constant-time comparison so the token can't be guessed byte by byte from timing.
function sameToken(a, b) {
  const x = new TextEncoder().encode(a);
  const y = new TextEncoder().encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] || 0) ^ (y[i] || 0);
  return diff === 0;
}

function validItem(it) {
  return it && typeof it.id === 'string' && it.id.length > 0 && it.id.length <= 64 &&
    Number.isSafeInteger(it.updated_at) && it.updated_at > 0 &&
    (it.known === 0 || it.known === 1 || it.known === true || it.known === false) &&
    (it.stage == null || STAGES.has(it.stage));
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(request) });
    if (url.pathname !== '/sync' && url.pathname !== '/exposure') return json(request, 404, { error: 'not found' });
    if (request.method !== 'POST') return json(request, 405, { error: 'use POST' });

    const auth = request.headers.get('Authorization') || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
    if (!env.SYNC_TOKEN || !token || !sameToken(token, env.SYNC_TOKEN)) return json(request, 401, { error: 'unauthorized' });
    if (url.pathname === '/exposure') return exposure(request, env);

    let body;
    try { body = await request.json(); } catch { return json(request, 400, { error: 'invalid JSON' }); }
    const items = body && Array.isArray(body.items) ? body.items : null;
    if (!items) return json(request, 400, { error: 'expected { items: [...] }' });
    if (items.length > MAX_ITEMS) return json(request, 413, { error: `at most ${MAX_ITEMS} items` });
    const bad = items.find((it) => !validItem(it));
    if (bad) return json(request, 400, { error: 'invalid item', item: bad });

    if (items.length) {
      const stmt = env.DB.prepare(UPSERT);
      await env.DB.batch(items.map((it) => stmt.bind(it.id, it.known ? 1 : 0, it.updated_at, it.stage ?? null)));
    }
    const { results } = await env.DB.prepare('SELECT id, known, updated_at, stage FROM grammar_state ORDER BY id').all();
    return json(request, 200, { items: results, serverTime: Date.now() });
  },
};

async function exposure(request, env) {
  const text = await request.text();
  if (text.length > MAX_LOG_BYTES + 1000) return json(request, 413, { error: 'exposure log too large' });
  let body;
  try { body = JSON.parse(text); } catch { return json(request, 400, { error: 'invalid JSON' }); }
  const log = body && body.log;
  if (log != null) {
    const ok = log && typeof log.device === 'string' && /^[\w-]{1,64}$/.test(log.device) &&
      Number.isSafeInteger(log.rev) && log.rev >= 0 && log.points && typeof log.points === 'object';
    if (!ok) return json(request, 400, { error: 'invalid log' });
    const data = JSON.stringify(log);
    if (data.length > MAX_LOG_BYTES) return json(request, 413, { error: 'exposure log too large' });
    await env.DB.prepare(UPSERT_LOG).bind(log.device, log.rev, data, Date.now()).run();
  }
  const { results } = await env.DB.prepare('SELECT data FROM exposure_log ORDER BY device').all();
  return json(request, 200, { logs: results.map((r) => JSON.parse(r.data)), serverTime: Date.now() });
}
