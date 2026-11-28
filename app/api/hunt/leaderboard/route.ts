import { NextResponse } from 'next/server';
import { persistent, topScores } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const top = await topScores(10);
    return NextResponse.json({ top, persistent }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ top: [], error: 'Leaderboard unavailable.' }, { status: 500 });
  }
}
