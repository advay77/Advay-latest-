import 'server-only';
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { storeSecretSeed } from './store';

// Bug Hunt anti-cheat. The browser never tells the server how long a run took.
// Instead the server hands out a signed "start" token at the first squash and
// measures the time itself when the run is submitted. A token can be used once
// and runs that are impossibly fast or absurdly slow are rejected.

export const MIN_MS = 2500; // nobody squashes 8 moving bugs faster than this
export const MAX_MS = 15 * 60 * 1000;
export const TOKEN_TTL_SEC = MAX_MS / 1000 + 60;

const DEV_SECRET = 'dev-only-secret-change-me-dev-only-secret';

// HUNT_SECRET wins if set. Otherwise the key is derived from the database
// credentials, which are already secret, so connecting a database is enough.
function secret(): string | null {
  const s = process.env.HUNT_SECRET;
  if (s && s.length >= 32) return s;
  if (storeSecretSeed) return createHash('sha256').update('bug-hunt-token:' + storeSecretSeed).digest('hex');
  return process.env.NODE_ENV === 'production' ? null : DEV_SECRET;
}

export function huntConfigured() {
  return secret() !== null;
}

function sign(payload: string, key: string) {
  return createHmac('sha256', key).update(payload).digest('base64url');
}

export function issueToken(): string | null {
  const key = secret();
  if (!key) return null;
  const payload = Buffer.from(JSON.stringify({ t: Date.now(), n: randomBytes(12).toString('base64url') })).toString('base64url');
  return `${payload}.${sign(payload, key)}`;
}

export function readToken(token: unknown): { t: number; n: string } | null {
  const key = secret();
  if (!key || typeof token !== 'string' || token.length > 300) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  const expected = Buffer.from(sign(payload, key));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const o = JSON.parse(Buffer.from(payload, 'base64url').toString()) as { t: unknown; n: unknown };
    if (typeof o.t !== 'number' || typeof o.n !== 'string') return null;
    return { t: o.t, n: o.n };
  } catch {
    return null;
  }
}

// A small blocklist keeps the most obvious abuse off a public board. It is not
// meant to be complete — delete anything else by hand in the Redis console.
const BLOCKED = ['fuck', 'shit', 'bitch', 'cunt', 'nigg', 'fag', 'rape', 'porn', 'chutiya', 'madarchod', 'bhenchod', 'behenchod', 'gaand', 'lund', 'randi'];

/** Cleans a display name, or returns an error message. */
export function cleanName(raw: unknown): { name: string } | { error: string } {
  if (typeof raw !== 'string') return { error: 'Enter a name.' };
  const name = raw.normalize('NFKC').replace(/[\u0000-\u001f\u007f-\u009f​-‏‪-‮⁠-⁯]/g, '').replace(/\s+/g, ' ').trim();
  if (name.length < 2) return { error: 'Name needs at least 2 characters.' };
  if (name.length > 20) return { error: 'Keep it to 20 characters.' };
  if (!/^[\p{L}\p{N} ._'-]+$/u.test(name)) return { error: 'Letters, numbers, spaces and . _ - only.' };
  const flat = name.toLowerCase().replace(/[^a-z]/g, '');
  if (BLOCKED.some((w) => flat.includes(w))) return { error: 'Pick a different name.' };
  if (/https?:|www\.|\.com\b/i.test(name)) return { error: 'No links in names.' };
  return { name };
}
