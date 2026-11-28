import 'server-only';

// Leaderboard storage. In production this talks to Upstash Redis over its REST
// API (no SDK, just fetch). Without Redis credentials — e.g. `npm run dev` on a
// laptop — it falls back to an in-memory store so the game still works, but
// those scores vanish whenever the server restarts.

export type Score = { name: string; ms: number; at: number; id: string };

const LB_KEY = 'hunt:leaderboard';
const KEEP = 100; // only the best 100 runs are ever stored

const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '';
const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '';
export const usingRedis = Boolean(url && token);

async function redis<T = unknown>(command: (string | number)[]): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(command),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`Redis error ${res.status}`);
  const data = (await res.json()) as { result?: T; error?: string };
  if (data.error) throw new Error(data.error);
  return data.result as T;
}

// ----- in-memory fallback (development only) -----
type Mem = { scores: Score[]; nonces: Map<string, number>; hits: Map<string, { n: number; exp: number }> };
const g = globalThis as unknown as { __huntMem?: Mem };
const mem: Mem = g.__huntMem ?? (g.__huntMem = { scores: [], nonces: new Map(), hits: new Map() });

function encode(s: Score) {
  return JSON.stringify({ n: s.name, a: s.at, i: s.id });
}
function decode(member: string, score: number): Score | null {
  try {
    const o = JSON.parse(member) as { n: string; a: number; i: string };
    return { name: o.n, at: o.a, id: o.i, ms: Number(score) };
  } catch {
    return null;
  }
}

/** Best runs first. */
export async function topScores(limit = 10): Promise<Score[]> {
  if (!usingRedis) return [...mem.scores].sort((a, b) => a.ms - b.ms).slice(0, limit);
  const flat = await redis<string[]>(['ZRANGE', LB_KEY, 0, limit - 1, 'WITHSCORES']);
  const out: Score[] = [];
  for (let i = 0; i < flat.length; i += 2) {
    const s = decode(flat[i], Number(flat[i + 1]));
    if (s) out.push(s);
  }
  return out;
}

/** Stores a run and returns its 1-based rank. */
export async function addScore(s: Score): Promise<number> {
  if (!usingRedis) {
    mem.scores.push(s);
    mem.scores.sort((a, b) => a.ms - b.ms);
    mem.scores = mem.scores.slice(0, KEEP);
    const idx = mem.scores.findIndex((x) => x.id === s.id);
    return idx === -1 ? KEEP + 1 : idx + 1;
  }
  const member = encode(s);
  await redis(['ZADD', LB_KEY, s.ms, member]);
  const rank = await redis<number | null>(['ZRANK', LB_KEY, member]);
  await redis(['ZREMRANGEBYRANK', LB_KEY, KEEP, -1]);
  return rank === null ? KEEP + 1 : rank + 1;
}

/** True the first time a nonce is seen, so each start token works once. */
export async function claimNonce(nonce: string, ttlSec: number): Promise<boolean> {
  if (!usingRedis) {
    const now = Date.now();
    for (const [k, exp] of mem.nonces) if (exp < now) mem.nonces.delete(k);
    if (mem.nonces.has(nonce)) return false;
    mem.nonces.set(nonce, now + ttlSec * 1000);
    return true;
  }
  const r = await redis<string | null>(['SET', `hunt:nonce:${nonce}`, '1', 'NX', 'EX', ttlSec]);
  return r === 'OK';
}

/** Counts a hit for a key inside a fixed window and returns the running total. */
export async function hit(key: string, windowSec: number): Promise<number> {
  const bucket = `${key}:${Math.floor(Date.now() / (windowSec * 1000))}`;
  if (!usingRedis) {
    const now = Date.now();
    const cur = mem.hits.get(bucket);
    const n = cur && cur.exp > now ? cur.n + 1 : 1;
    mem.hits.set(bucket, { n, exp: now + windowSec * 1000 });
    return n;
  }
  const n = await redis<number>(['INCR', `rl:${bucket}`]);
  if (n === 1) await redis(['EXPIRE', `rl:${bucket}`, windowSec]);
  return n;
}
