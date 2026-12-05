// Local stand-in for the deployed Worker: node --no-warnings tests/sync-server.mjs [port] [token]
// Runs sync-worker/src/index.js over HTTP with an in-memory SQLite "D1". For testing only.
import { createServer } from 'node:http';
import worker from '../sync-worker/src/index.js';
import { makeD1 } from './sync-test.js';

const port = +(process.argv[2] || 8787);
const env = { DB: await makeD1(), SYNC_TOKEN: process.argv[3] || 'local-token' };
createServer(async (req, res) => {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const body = chunks.length ? Buffer.concat(chunks) : undefined;
  const r = await worker.fetch(new Request(`http://localhost:${port}${req.url}`, { method: req.method, headers: req.headers, body: ['GET', 'HEAD', 'OPTIONS'].includes(req.method) ? undefined : body }), env);
  res.writeHead(r.status, Object.fromEntries(r.headers));
  res.end(Buffer.from(await r.arrayBuffer()));
}).listen(port, () => console.log(`sync worker (local, in-memory) on http://localhost:${port}/sync`));
// test hook: write a row directly, as if another device had synced
globalThis.__env = env;
