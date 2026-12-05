// Sync tests: the client merge rule (src/core/sync.js) and the Cloudflare Worker
// (sync-worker/src/index.js) running against a D1 stand-in built on node:sqlite, so the
// Worker's real SQL is exercised. Two "devices" sync through the same Worker.
import { readFileSync } from 'node:fs';
import { mergeEntry, mergeInto, toWire, stamp, entryOf, exportBackup, importBackup, unclaimed } from '../src/core/sync.js';
import worker from '../sync-worker/src/index.js';

const TOKEN = 'test-token';

export async function makeD1() {
  const { DatabaseSync } = await import('node:sqlite');
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('../sync-worker/schema.sql', import.meta.url), 'utf8'));
  const bound = (sql, args) => ({
    run: async () => { db.prepare(sql).run(...args); return { success: true }; },
    all: async () => ({ results: db.prepare(sql).all(...args).map((r) => ({ ...r })) }),
  });
  return {
    prepare: (sql) => ({ bind: (...args) => bound(sql, args), all: () => bound(sql, []).all(), run: () => bound(sql, []).run() }),
    batch: async (stmts) => {
      db.exec('BEGIN');
      try { for (const s of stmts) await s.run(); db.exec('COMMIT'); } catch (e) { db.exec('ROLLBACK'); throw e; }
      return stmts.map(() => ({ success: true }));
    },
    rows: () => db.prepare('SELECT id, known, updated_at, stage FROM grammar_state ORDER BY id').all().map((r) => ({ ...r })),
  };
}

async function post(env, body, { token = TOKEN, method = 'POST', origin = 'https://reader.ttsu.app' } = {}) {
  const req = new Request('https://sync.example.workers.dev/sync', {
    method, headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', Origin: origin },
    body: method === 'POST' ? JSON.stringify(body) : undefined,
  });
  const res = await worker.fetch(req, env);
  return { status: res.status, headers: res.headers, body: res.status === 204 ? null : await res.json() };
}

// What the overlay's Sync button does: send stamped items, merge the reply.
async function sync(device, env) {
  const r = await post(env, { items: toWire(device.progress) });
  if (r.status !== 200) throw new Error('sync failed ' + r.status);
  device.progress = mergeInto(device.progress, r.body.items).progress;
  return r;
}

const stageOf = (d, id) => (entryOf(d.progress[id]) || {}).stage;

export async function runSyncTests() {
  const fails = [];
  const ok = (cond, msg) => { if (!cond) fails.push(msg); };

  // ---- pure merge rule ----
  ok(mergeEntry({ stage: 'learn', updated_at: 100 }, { stage: 'known', updated_at: 200 }).stage === 'known', 'newer wins (incoming)');
  ok(mergeEntry({ stage: 'known', updated_at: 300 }, { stage: 'learn', updated_at: 200 }).stage === 'known', 'newer wins (local)');
  ok(mergeEntry({ stage: 'learn', updated_at: 200 }, { stage: 'known', updated_at: 200 }).stage === 'known', 'tie → known wins (incoming)');
  ok(mergeEntry({ stage: 'known', updated_at: 200 }, { stage: 'learn', updated_at: 200 }).stage === 'known', 'tie → known wins (local)');
  ok(mergeEntry({ stage: 'known', updated_at: null }, { stage: 'learn', updated_at: 5 }).stage === 'learn', 'null loses to a real timestamp');
  ok(mergeEntry('known', { stage: 'learn', updated_at: 5 }).stage === 'learn', 'legacy string (null) loses to a real timestamp');
  ok(mergeEntry({ stage: 'faint', updated_at: 9 }, null).stage === 'faint', 'absent loses');
  ok(entryOf('known').updated_at === null && entryOf('off').stage === 'known', 'legacy entries read as unstamped');
  ok(unclaimed({ a: 'known', b: stamp('learn', 1) }).join() === 'a', 'unclaimed lists only untimestamped entries');

  // ---- worker basics ----
  const db = await makeD1();
  const env = { DB: db, SYNC_TOKEN: TOKEN };
  ok((await post(env, { items: [] }, { token: 'wrong' })).status === 401, 'wrong token → 401');
  const pre = await post(env, null, { method: 'OPTIONS' });
  ok(pre.status === 204 && pre.headers.get('Access-Control-Allow-Headers').includes('Authorization'), 'OPTIONS preflight answered with CORS headers');
  ok((await post(env, { items: [] })).headers.get('Access-Control-Allow-Origin') === 'https://reader.ttsu.app', 'CORS origin echoed on POST');
  ok((await post(env, { items: [{ id: 'x', known: 1, updated_at: null }] })).status === 400, 'items without a real timestamp are rejected');

  // ---- two devices ----
  const A = { progress: {} };
  const B = { progress: {} };
  A.progress['29'] = stamp('known', 1000);   // A marks 〜ている known
  A.progress['ni-wa'] = stamp('faint', 1000);
  await sync(A, env);
  await sync(B, env);
  ok(stageOf(B, '29') === 'known' && stageOf(B, 'ni-wa') === 'faint', 'B receives A’s marks (Faint kept)');

  // un-marking on B carries over to A (stored as known=0 with a newer time, not deleted)
  B.progress['29'] = stamp('learn', 2000);
  await sync(B, env);
  await sync(A, env);
  ok(stageOf(A, '29') === 'learn', 'un-marking on one device carries over to the other');
  const row29 = db.rows().find((r) => r.id === '29');
  ok(row29 && row29.known === 0 && row29.updated_at === 2000, 'server keeps the un-marked row with known=0');

  // changes to different items on both devices both survive
  A.progress['57'] = stamp('known', 3000);
  B.progress['63'] = stamp('known', 3100);
  await sync(A, env);
  await sync(B, env);
  await sync(A, env);
  ok(stageOf(A, '57') === 'known' && stageOf(A, '63') === 'known' && stageOf(B, '57') === 'known' && stageOf(B, '63') === 'known', 'different items changed on two devices both survive');

  // an older change from a device that was offline doesn't overwrite a newer one
  A.progress['57'] = stamp('learn', 3500);
  B.progress['57'] = stamp('faint', 3400);
  await sync(A, env);
  await sync(B, env);
  ok(stageOf(B, '57') === 'learn' && db.rows().find((r) => r.id === '57').stage === 'learn', 'the newer change wins per item (server and client)');

  // exact tie between devices: known wins on the server and on both clients
  A.progress['70'] = stamp('learn', 4000);
  B.progress['70'] = stamp('known', 4000);
  await sync(A, env);
  await sync(B, env);
  await sync(A, env);
  ok(stageOf(A, '70') === 'known' && stageOf(B, '70') === 'known' && db.rows().find((r) => r.id === '70').known === 1, 'tie → known wins everywhere');

  // a fresh install with nothing ticked leaves the server unchanged and receives everything
  const before = JSON.stringify(db.rows());
  const C = { progress: {} };
  const r = await sync(C, env);
  ok(JSON.stringify(db.rows()) === before, 'fresh install leaves the server unchanged');
  ok(r.body.items.length === db.rows().length && stageOf(C, '29') === 'learn' && stageOf(C, '63') === 'known', 'fresh install receives the full state');
  // …even if it has old, unclaimed (untimestamped) selections: those are never sent
  const D = { progress: { 29: 'known', 63: 'learn' } };
  await sync(D, env);
  ok(JSON.stringify(db.rows()) === before && stageOf(D, '29') === 'learn' && stageOf(D, '63') === 'known', 'unclaimed old selections are not pushed and lose to server timestamps');

  // ---- backup export / import ----
  const backup = exportBackup({ 29: stamp('known', 5000), 57: stamp('known', 1000), 80: 'faint' });
  const local = { 57: stamp('learn', 6000) };
  const imp = importBackup(local, JSON.stringify(backup));
  ok(entryOf(imp.progress['29']).updated_at === 5000, 'import keeps the file’s timestamps');
  ok(entryOf(imp.progress['57']).stage === 'learn' && entryOf(imp.progress['57']).updated_at === 6000, 'import does not override a newer local change');
  ok(entryOf(imp.progress['80']).stage === 'faint' && entryOf(imp.progress['80']).updated_at === null, 'import restores unstamped entries without stamping them');
  let threw = false;
  try { importBackup({}, '{"hello":1}'); } catch { threw = true; }
  ok(threw, 'import rejects files that are not backups');

  return fails;
}
