import { NextResponse } from 'next/server';
import { randomBytes } from 'node:crypto';
import { cleanName, MAX_MS, MIN_MS, readToken, TOKEN_TTL_SEC } from '@/lib/hunt';
import { addScore, claimNonce, describeError, hit, topScores } from '@/lib/store';
import { clientIp } from '@/lib/ip';

// Finishes a run. The time is measured from the token's start stamp to now,
// on the server's clock, so the browser cannot fake it.
export async function POST(req: Request) {
  const now = Date.now();
  try {
    if ((await hit(`submit:${clientIp(req)}`, 60)) > 6) {
      return NextResponse.json({ error: 'Too many submissions — try again in a minute.' }, { status: 429 });
    }
    const body = (await req.json().catch(() => null)) as { token?: unknown; name?: unknown } | null;
    const tok = readToken(body?.token);
    if (!tok) return NextResponse.json({ error: 'This run could not be verified. Play again?' }, { status: 400 });

    const ms = now - tok.t;
    if (ms < MIN_MS) return NextResponse.json({ error: 'That was suspiciously fast. Play again?' }, { status: 400 });
    if (ms > MAX_MS) return NextResponse.json({ error: 'This run expired. Play again?' }, { status: 400 });

    const n = cleanName(body?.name);
    if ('error' in n) return NextResponse.json({ error: n.error }, { status: 400 });

    if (!(await claimNonce(tok.n, TOKEN_TTL_SEC))) {
      return NextResponse.json({ error: 'This run was already submitted.' }, { status: 409 });
    }
    const id = randomBytes(8).toString('base64url');
    const rank = await addScore({ name: n.name, ms, at: now, id });
    const top = await topScores(10);
    return NextResponse.json({ ms, rank, id, top }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    console.error('[hunt] submit failed:', describeError(e));
    return NextResponse.json({ error: `Could not save your run — ${describeError(e)}` }, { status: 500 });
  }
}
