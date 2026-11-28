import { NextResponse } from 'next/server';
import { issueToken } from '@/lib/hunt';
import { hit } from '@/lib/store';
import { clientIp } from '@/lib/ip';

// Called at the first squash: the server starts the clock here.
export async function POST(req: Request) {
  try {
    if ((await hit(`start:${clientIp(req)}`, 60)) > 30) {
      return NextResponse.json({ error: 'Slow down a little.' }, { status: 429 });
    }
    const token = issueToken();
    if (!token) return NextResponse.json({ error: 'Leaderboard is not configured.' }, { status: 503 });
    return NextResponse.json({ token }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'Could not start the run.' }, { status: 500 });
  }
}
