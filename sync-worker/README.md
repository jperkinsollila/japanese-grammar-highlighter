# Grammar sync Worker

A tiny Cloudflare Worker + D1 database that lets the grammar highlighter sync your
Learn / Faint / Known marks between devices. It's single-user, has no accounts, and runs on
the free plan. Your marks stay on each device; the **Sync now** button merges them through
this Worker.

## Set up (once)

You need Node.js 18+ and a free Cloudflare account. Run these from this `sync-worker/` folder.

1. Log in to Cloudflare (opens a browser):

   ```bash
   npx wrangler login
   ```

2. Create the database:

   ```bash
   npx wrangler d1 create grammar-sync
   ```

   It prints a `database_id`. Paste it into `wrangler.toml` in place of
   `REPLACE_WITH_YOUR_DATABASE_ID`.

3. Create the table:

   ```bash
   npx wrangler d1 execute grammar-sync --remote --file=schema.sql
   ```

4. Make a random token (or use any long password):

   ```bash
   openssl rand -hex 32
   ```

5. Store it as a Worker secret. Paste the token when asked:

   ```bash
   npx wrangler secret put SYNC_TOKEN
   ```

6. Deploy:

   ```bash
   npx wrangler deploy
   ```

   It prints your URL, e.g. `https://grammar-sync.<your-subdomain>.workers.dev`.

7. In the overlay, open **文 → Sync & backup**. Paste the URL and the token, tap **Save**, then
   **Sync now**. Do the same on your other devices.

To change the token later, run step 5 again and update it in the overlay on each device.

## What it does

- One endpoint, `POST /sync`, with header `Authorization: Bearer <SYNC_TOKEN>`. Anything else
  returns 401, 404 or 405.
- **Request body:** `{ "items": [{ "id": "29", "known": 1, "stage": "known", "updated_at": 1733400000000 }] }`.
  The overlay only sends items you actually changed, each with the time you changed it.
- **Merge:** each item is upserted only if its `updated_at` is newer than the stored one. On an
  exact tie Known wins (then Faint, then Learn). Rows are never deleted; un-marking arrives as
  `known: 0` with a newer time.
- **Response:** the full merged table, which the overlay merges locally with the same rule. A
  device with nothing marked sends nothing and only receives.
- **CORS:** handled, including the `OPTIONS` preflight. The userscript normally calls the Worker
  through `GM_xmlhttpRequest`, which isn't subject to CORS anyway.

**Table:** `grammar_state(id TEXT PRIMARY KEY, known INTEGER NOT NULL, updated_at INTEGER NOT NULL, stage TEXT)`.
`stage` is an addition to the plain known flag, so that Faint versus Learn also syncs.

## Exposure counts (v1.7.0)

- `POST /exposure` with the same header. **Body:** `{ "log": { "device": "d…", "rev": 12, "points": { … } } }`,
  this device's whole exposure log. **Response:** `{ "logs": [ … every device's log … ] }`.
- One row per device in `exposure_log(device TEXT PRIMARY KEY, rev INTEGER, data TEXT, updated_at INTEGER)`.
  A device's row is replaced only by a higher `rev`. Only that device ever writes its log, and
  the highlighter sums the logs for display, so syncing twice or from both devices can't
  double count. Nothing is summed on the server.
- **Updating a Worker set up before v1.7.0:** from this folder, create the new table and
  redeploy. Until then **Sync now** still syncs marks and says the exposure part was skipped.

  ```bash
  npx wrangler d1 execute grammar-sync --remote --file=schema.sql
  ```

  ```bash
  npx wrangler deploy
  ```

  `schema.sql` only uses `CREATE TABLE IF NOT EXISTS`, so running it again is safe.

## Testing without Cloudflare

From the project root:
- `npm test` runs the merge-rule tests and the Worker itself against an in-memory SQLite stand-in for D1.
- `node --no-warnings tests/sync-server.mjs 8787 mytoken` serves the Worker locally (in memory, for testing only).
