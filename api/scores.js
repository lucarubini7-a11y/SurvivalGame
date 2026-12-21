/* Shared TOP 10 for The Last Colleague (Vercel Function, no dependencies).
   Storage: Upstash Redis over its REST API. Connect "Upstash for Redis" to the
   Vercel project (Storage tab) and Vercel adds the keys below by itself.

   GET  /api/scores            -> { top: [{ n, s, c, d, id }] }   best 10
   POST /api/scores {id,n,s,c} -> { ok, rank, top }               one send per run

   Stored per row: nickname (max 10), score, character number, date, run id.
   No IP address, no photo, no other data is stored. */
'use strict';

const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const TOP = 'tlc:top10';
const SIZE = 10;
const MAX_SCORE = 100000;     // far above any real run: anything higher is not a real score
const CHARS = 4;              // characters on the select screen
const PER_MINUTE = 30;        // sends per minute, for the whole game

async function redis(cmds) {
  const r = await fetch(URL_ + '/pipeline', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmds)
  });
  if (!r.ok) throw new Error('redis ' + r.status);
  const out = await r.json();
  return out.map(x => { if (x.error) throw new Error(x.error); return x.result; });
}

const cleanName = n => String(n || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase()
  .replace(/[^A-Z0-9 .'-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 10);

async function readTop() {
  const [rows] = await redis([['ZRANGE', TOP, '0', String(SIZE - 1), 'REV', 'WITHSCORES']]);
  const top = [];
  for (let i = 0; i + 1 < rows.length; i += 2) {
    try { const m = JSON.parse(rows[i]); top.push({ id: m.id, n: m.n, c: m.c, d: m.d, s: Number(rows[i + 1]) }); } catch (e) { /* skip a bad row */ }
  }
  return top;
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!URL_ || !TOKEN) return res.status(503).json({ error: 'leaderboard not connected' });
  try {
    if (req.method === 'GET') return res.status(200).json({ top: await readTop() });
    if (req.method !== 'POST') { res.setHeader('Allow', 'GET, POST'); return res.status(405).json({ error: 'method' }); }

    let b = req.body;
    if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = null; } }
    b = b || {};
    const id = String(b.id || '').replace(/[^a-z0-9]/gi, '').slice(0, 24);
    const n = cleanName(b.n);
    const s = Math.floor(Number(b.s));
    const c = Math.floor(Number(b.c));
    if (!id || !n || !Number.isFinite(s) || s <= 0 || s > MAX_SCORE || !(c >= 0 && c < CHARS)) {
      return res.status(400).json({ error: 'invalid score' });
    }
    // one send per run (kept 2 days), and a global limit per minute
    const minute = 'tlc:rl:' + Math.floor(Date.now() / 60000);
    const [fresh, count] = await redis([['SET', 'tlc:run:' + id, '1', 'NX', 'EX', '172800'], ['INCR', minute], ['EXPIRE', minute, '120']]);
    if (fresh !== 'OK') return res.status(409).json({ error: 'already sent' });
    if (count > PER_MINUTE) return res.status(429).json({ error: 'slow down' });

    const member = JSON.stringify({ id, n, c, d: new Date().toISOString().slice(0, 10) });
    await redis([['ZADD', TOP, String(s), member], ['ZREMRANGEBYRANK', TOP, '0', String(-SIZE - 1)]]);
    const top = await readTop();
    return res.status(200).json({ ok: true, rank: top.findIndex(r => r.id === id), top });
  } catch (e) {
    return res.status(502).json({ error: 'leaderboard unavailable' });
  }
};
