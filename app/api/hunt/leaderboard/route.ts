import { NextResponse } from 'next/server';
import { huntConfigured } from '@/lib/hunt';
import { describeError, health, persistent, topScores } from '@/lib/store';

export const dynamic = 'force-dynamic';

// Also works as a status page: open /api/hunt/leaderboard to see which store
// is in use and whether the database answers.
export async function GET() {
  const status = await health();
  const meta = { persistent, backend: status.backend, configured: huntConfigured(), databaseOk: status.ok };
  if (!status.ok) {
    return NextResponse.json({ top: [], ...meta, error: `Database error — ${status.error}` }, { status: 500, headers: { 'Cache-Control': 'no-store' } });
  }
  try {
    const top = await topScores(10);
    return NextResponse.json({ top, ...meta }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    console.error('[hunt] leaderboard read failed:', describeError(e));
    return NextResponse.json({ top: [], ...meta, error: `Database error — ${describeError(e)}` }, { status: 500 });
  }
}
