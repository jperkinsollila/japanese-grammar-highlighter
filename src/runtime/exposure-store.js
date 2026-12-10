// Exposure counts in Violentmonkey storage (localStorage on the test page).
//
//   exposure        this device's log (see src/core/exposure.js)
//   exposureSeen    today's dedupe keys { day, keys }
//   exposureRemote  other devices' logs from the last sync { <device>: log }
//   deviceId        this install's random id
//
// Encounters are queued in memory and written in batches (a few seconds after the last one,
// at most every 15 s, and when the tab is hidden). Each write re-reads the stored log and
// seen-set first, so two tabs on one device add up instead of overwriting each other, and a
// match both tabs saw is still counted once.

import { newLog, newDeviceId, freshSeen, record, prune, dayNum, combine, mergeRemote, validLog } from '../core/exposure.js';

const hasGM = typeof GM_getValue === 'function';
function get(key, dflt) {
  if (hasGM) return GM_getValue(key, dflt);
  try { const v = localStorage.getItem('jgh-' + key); return v == null ? dflt : JSON.parse(v); } catch (e) { return dflt; }
}
function put(key, v) {
  if (hasGM) GM_setValue(key, v);
  else { try { localStorage.setItem('jgh-' + key, JSON.stringify(v)); } catch (e) { /* quota / private mode */ } }
}

const QUIET_MS = 4000;
const MAX_WAIT_MS = 15000;

export class ExposureStore {
  constructor() {
    let device = get('deviceId', null);
    if (!device) { device = newDeviceId(); put('deviceId', device); }
    this.device = device;
    this.pending = []; // { id, key, day, page, sentence }
    this.sessionKeys = new Set(); // keys queued or written by this tab (today)
    this.sessionDay = dayNum();
    this.timer = 0;
    this.firstPendingAt = 0;
    this.cacheTotals = null;
    this.onChange = null; // called after a write (stats view refresh)
    const flushNow = () => this.flush();
    addEventListener('pagehide', flushNow);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flushNow(); });
  }

  log() {
    const l = get('exposure', null);
    return validLog(l) && l.device === this.device ? l : newLog(this.device);
  }

  remotes() {
    const r = get('exposureRemote', null);
    return r && typeof r === 'object' ? r : {};
  }

  // Queue the encounters of one analysed sentence.
  add(events, day, page, sentence) {
    if (day !== this.sessionDay) { this.sessionDay = day; this.sessionKeys.clear(); }
    let added = 0;
    for (const ev of events) {
      if (this.sessionKeys.has(ev.key)) continue;
      this.sessionKeys.add(ev.key);
      this.pending.push({ id: ev.id, key: ev.key, day, page, sentence });
      added++;
    }
    if (!added) return;
    const now = Date.now();
    if (!this.firstPendingAt) this.firstPendingAt = now;
    clearTimeout(this.timer);
    const wait = Math.min(QUIET_MS, Math.max(0, this.firstPendingAt + MAX_WAIT_MS - now));
    this.timer = setTimeout(() => this.flush(), wait);
  }

  flush() {
    clearTimeout(this.timer);
    this.timer = 0;
    this.firstPendingAt = 0;
    if (!this.pending.length) return 0;
    const batch = this.pending;
    this.pending = [];
    const log = this.log();
    const today = dayNum();
    let seen = freshSeen(get('exposureSeen', null), today);
    let counted = 0;
    for (const ev of batch) {
      if (ev.day !== seen.day) continue; // queued before midnight and written after: still today's key set only
      counted += record(log, seen, [ev], ev);
    }
    // Events from before midnight that reach a write after it: count them against their own day.
    const stale = batch.filter((ev) => ev.day !== seen.day);
    if (stale.length) {
      const old = { day: stale[0].day, keys: [] };
      for (const ev of stale) counted += record(log, old, [ev], ev);
    }
    if (counted) {
      prune(log, today);
      log.rev = (log.rev || 0) + 1;
      log.updated = Date.now();
      put('exposure', log);
    }
    put('exposureSeen', { day: seen.day, keys: seen.keys });
    this.cacheTotals = null;
    if (counted && this.onChange) this.onChange();
    return counted;
  }

  // Combined stats across this device (including not-yet-written encounters) and synced devices.
  combined() {
    if (this.pending.length) this.flush();
    if (!this.cacheTotals) this.cacheTotals = combine([this.log(), ...Object.values(this.remotes())], dayNum());
    return this.cacheTotals;
  }

  // Sync: what to upload, and how to take the reply.
  ownLog() { this.flush(); return this.log(); }
  acceptRemote(logs) {
    const { remotes, changed } = mergeRemote(this.remotes(), (logs || []).filter(validLog), this.device);
    if (changed) { put('exposureRemote', remotes); this.cacheTotals = null; }
    return changed;
  }

  // Another tab wrote: drop the cached totals.
  invalidate() { this.cacheTotals = null; }

  exportAll() {
    this.flush();
    return { device: this.device, log: this.log(), remotes: this.remotes() };
  }
}
