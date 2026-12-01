import 'server-only';
import postgres from 'postgres';

// Leaderboard storage, picked from whatever the deployment has:
//   1. Postgres — any DATABASE_URL / POSTGRES_URL (Neon or Supabase connected
//      in Vercel → Storage sets these for you). Tables are created on first use.
//   2. Upstash Redis — UPSTASH_REDIS_REST_* or KV_REST_API_* variables.
//   3. In-memory — local development only; scores vanish on restart.

export type Score = { name: string; ms: number; at: number; id: string };

const KEEP = 100; // only the best 100 runs are kept

const pgUrl =
  process.env.DATABASE_URL ||
  process.env.POSTGRES_URL ||
  process.env.STORAGE_URL || // Vercel's default prefix when connecting a database
  process.env.POSTGRES_PRISMA_URL ||
  process.env.SUPABASE_DB_URL ||
  '';
const redisUrl = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '';
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '';

export const backend: 'postgres' | 'redis' | 'memory' = pgUrl ? 'postgres' : redisUrl && redisToken ? 'redis' : 'memory';
export const persistent = backend !== 'memory';

/** A stable server-side secret, used to sign tokens when HUNT_SECRET is not set. */
export const storeSecretSeed = pgUrl || (redisToken ? redisUrl + redisToken : '');

// ---------- Postgres ----------
const g = globalThis as unknown as { __huntSql?: postgres.Sql; __huntReady?: Promise<void> };
function sql(): postgres.Sql {
  // prepare:false keeps it working behind transaction poolers (Supabase :6543, Neon pooler).
  g.__huntSql ??= postgres(pgUrl, { max: 3, prepare: false, idle_timeout: 20, connect_timeout: 15, ssl: /localhost|127\.0\.0\.1/.test(pgUrl) ? false : 'require' });
  return g.__huntSql;
}
function ready(): Promise<void> {
  g.__huntReady ??= (async () => {
    const db = sql();
    await db`create table if not exists hunt_scores (id text primary key, name text not null, ms integer not null, at bigint not null)`;
    await db`create index if not exists hunt_scores_ms on hunt_scores (ms)`;
    await db`create table if not exists hunt_nonces (nonce text primary key, exp bigint not null)`;
    await db`create table if not exists hunt_hits (key text primary key, n integer not null, exp bigint not null)`;
    await db`create table if not exists contact_messages (id text primary key, created_at timestamptz not null default now(), name text not null, email text not null, topic text not null, message text not null)`;
  })().catch((e) => {
    g.__huntReady = undefined;
    throw e;
  });
  return g.__huntReady;
}

// ---------- Redis ----------
const LB_KEY = 'hunt:leaderboard';
async function redis<T = unknown>(command: (string | number)[]): Promise<T> {
  const res = await fetch(redisUrl, {
    method: 'POST',
    headers: { Authorization: `Bearer ${redisToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(command),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`Redis error ${res.status}`);
  const data = (await res.json()) as { result?: T; error?: string };
  if (data.error) throw new Error(data.error);
  return data.result as T;
}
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

// ---------- memory ----------
type Mem = { scores: Score[]; nonces: Map<string, number>; hits: Map<string, { n: number; exp: number }> };
const gm = globalThis as unknown as { __huntMem?: Mem };
const mem: Mem = gm.__huntMem ?? (gm.__huntMem = { scores: [], nonces: new Map(), hits: new Map() });

/** Best runs first. */
export async function topScores(limit = 10): Promise<Score[]> {
  if (backend === 'postgres') {
    await ready();
    const rows = await sql()<{ id: string; name: string; ms: number; at: string }[]>`
      select id, name, ms, at from hunt_scores order by ms asc, at asc limit ${limit}`;
    return rows.map((r) => ({ id: r.id, name: r.name, ms: Number(r.ms), at: Number(r.at) }));
  }
  if (backend === 'redis') {
    const flat = await redis<string[]>(['ZRANGE', LB_KEY, 0, limit - 1, 'WITHSCORES']);
    const out: Score[] = [];
    for (let i = 0; i < flat.length; i += 2) {
      const s = decode(flat[i], Number(flat[i + 1]));
      if (s) out.push(s);
    }
    return out;
  }
  return [...mem.scores].sort((a, b) => a.ms - b.ms).slice(0, limit);
}

/** Stores a run and returns its 1-based rank. */
export async function addScore(s: Score): Promise<number> {
  if (backend === 'postgres') {
    await ready();
    const db = sql();
    await db`insert into hunt_scores (id, name, ms, at) values (${s.id}, ${s.name}, ${s.ms}, ${s.at})`;
    const [{ rank }] = await db<{ rank: string }[]>`
      select count(*) + 1 as rank from hunt_scores where ms < ${s.ms} or (ms = ${s.ms} and at < ${s.at})`;
    await db`delete from hunt_scores where id in (select id from hunt_scores order by ms asc, at asc offset ${KEEP})`;
    return Number(rank);
  }
  if (backend === 'redis') {
    const member = encode(s);
    await redis(['ZADD', LB_KEY, s.ms, member]);
    const rank = await redis<number | null>(['ZRANK', LB_KEY, member]);
    await redis(['ZREMRANGEBYRANK', LB_KEY, KEEP, -1]);
    return rank === null ? KEEP + 1 : rank + 1;
  }
  mem.scores.push(s);
  mem.scores.sort((a, b) => a.ms - b.ms);
  mem.scores = mem.scores.slice(0, KEEP);
  const idx = mem.scores.findIndex((x) => x.id === s.id);
  return idx === -1 ? KEEP + 1 : idx + 1;
}

/** True the first time a nonce is seen, so each start token works once. */
export async function claimNonce(nonce: string, ttlSec: number): Promise<boolean> {
  const now = Date.now();
  if (backend === 'postgres') {
    await ready();
    const db = sql();
    await db`delete from hunt_nonces where exp < ${now}`;
    const rows = await db`insert into hunt_nonces (nonce, exp) values (${nonce}, ${now + ttlSec * 1000}) on conflict do nothing returning nonce`;
    return rows.length === 1;
  }
  if (backend === 'redis') {
    const r = await redis<string | null>(['SET', `hunt:nonce:${nonce}`, '1', 'NX', 'EX', ttlSec]);
    return r === 'OK';
  }
  for (const [k, exp] of mem.nonces) if (exp < now) mem.nonces.delete(k);
  if (mem.nonces.has(nonce)) return false;
  mem.nonces.set(nonce, now + ttlSec * 1000);
  return true;
}

/** Counts a hit for a key inside a fixed window and returns the running total. */
export async function hit(key: string, windowSec: number): Promise<number> {
  const now = Date.now();
  const bucket = `${key}:${Math.floor(now / (windowSec * 1000))}`;
  if (backend === 'postgres') {
    await ready();
    const db = sql();
    const [{ n }] = await db<{ n: number }[]>`
      insert into hunt_hits (key, n, exp) values (${bucket}, 1, ${now + windowSec * 1000})
      on conflict (key) do update set n = hunt_hits.n + 1 returning n`;
    if (Math.random() < 0.05) await db`delete from hunt_hits where exp < ${now}`;
    return Number(n);
  }
  if (backend === 'redis') {
    const n = await redis<number>(['INCR', `rl:${bucket}`]);
    if (n === 1) await redis(['EXPIRE', `rl:${bucket}`, windowSec]);
    return n;
  }
  const cur = mem.hits.get(bucket);
  const n = cur && cur.exp > now ? cur.n + 1 : 1;
  mem.hits.set(bucket, { n, exp: now + windowSec * 1000 });
  return n;
}

/** Short, credential-free description of an error for logs and API replies. */
export function describeError(e: unknown): string {
  const err = e as { code?: string; message?: string };
  const msg = String(err?.message ?? e).replace(/postgres(ql)?:\/\/[^\s]+/gi, '[db-url]').slice(0, 160);
  return err?.code ? `${err.code}: ${msg}` : msg;
}

/** Checks the store can be reached (and creates the tables if needed). */
export async function health(): Promise<{ backend: typeof backend; ok: boolean; error?: string }> {
  try {
    if (backend === 'postgres') {
      await ready();
      await sql()`select 1`;
    } else if (backend === 'redis') {
      await redis(['PING']);
    }
    return { backend, ok: true };
  } catch (e) {
    console.error('[hunt] store health check failed:', describeError(e));
    return { backend, ok: false, error: describeError(e) };
  }
}

// ---------- contact form ----------
export type ContactMessage = { id: string; name: string; email: string; topic: string; message: string };
const memMessages: (ContactMessage & { at: number })[] = [];

/** Saves a contact-form message. Read them in the Neon console → Tables → contact_messages. */
export async function saveMessage(m: ContactMessage): Promise<void> {
  if (backend === 'postgres') {
    await ready();
    await sql()`insert into contact_messages (id, name, email, topic, message) values (${m.id}, ${m.name}, ${m.email}, ${m.topic}, ${m.message})`;
    return;
  }
  if (backend === 'redis') {
    await redis(['LPUSH', 'contact:messages', JSON.stringify({ ...m, at: Date.now() })]);
    return;
  }
  memMessages.unshift({ ...m, at: Date.now() });
}
