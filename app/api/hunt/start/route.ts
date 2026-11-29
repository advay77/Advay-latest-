import { NextResponse } from 'next/server';
import { issueToken } from '@/lib/hunt';
import { backend, describeError, hit } from '@/lib/store';
import { clientIp } from '@/lib/ip';

// Called at the first squash: the server starts the clock here.
export async function POST(req: Request) {
  try {
    if ((await hit(`start:${clientIp(req)}`, 60)) > 30) {
      return NextResponse.json({ error: 'Slow down a little.' }, { status: 429 });
    }
    const token = issueToken();
    if (!token) {
      console.error('[hunt] no signing key: set HUNT_SECRET or connect a database (store: ' + backend + ')');
      return NextResponse.json({ error: 'Leaderboard is not set up on the server yet (no database connected).' }, { status: 503 });
    }
    return NextResponse.json({ token }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    console.error('[hunt] start failed:', describeError(e));
    return NextResponse.json({ error: `Could not start the run — ${describeError(e)}` }, { status: 500 });
  }
}
