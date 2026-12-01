import { NextResponse } from 'next/server';
import { randomBytes } from 'node:crypto';
import { contactTopics as TOPICS } from '@/lib/content';
import { clientIp } from '@/lib/ip';
import { backend, describeError, hit, persistent, saveMessage } from '@/lib/store';

// Contact form. Messages go to the same database as the leaderboard
// (table contact_messages). Bots are filtered with a hidden field and a
// per-IP limit; every value is length-checked before it is stored.

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/;

function clean(v: unknown, max: number) {
  return typeof v === 'string' ? v.normalize('NFKC').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '').trim().slice(0, max) : '';
}

export async function POST(req: Request) {
  try {
    if ((await hit(`contact:${clientIp(req)}`, 600)) > 5) {
      return NextResponse.json({ error: 'Too many messages — please try again in a few minutes.' }, { status: 429 });
    }
    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body) return NextResponse.json({ error: 'Something went wrong — please try again.' }, { status: 400 });
    // Honeypot: real people never see or fill this field.
    if (clean(body.website, 200)) return NextResponse.json({ ok: true });

    const name = clean(body.name, 80);
    const email = clean(body.email, 254).toLowerCase();
    const message = clean(body.message, 4000);
    const topic = TOPICS.includes(body.topic as (typeof TOPICS)[number]) ? (body.topic as string) : 'Something else';

    if (name.length < 2) return NextResponse.json({ error: 'Please add your name.', field: 'name' }, { status: 400 });
    if (!EMAIL.test(email)) return NextResponse.json({ error: 'That email address doesn’t look right.', field: 'email' }, { status: 400 });
    if (message.length < 10) return NextResponse.json({ error: 'Tell me a little more — at least a sentence.', field: 'message' }, { status: 400 });

    if (!persistent && process.env.NODE_ENV === 'production') {
      console.error('[contact] no database connected (store: ' + backend + ')');
      return NextResponse.json({ error: 'The form is offline right now — please email me directly.' }, { status: 503 });
    }
    await saveMessage({ id: randomBytes(8).toString('base64url'), name, email, topic, message });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error('[contact] failed:', describeError(e));
    return NextResponse.json({ error: 'Could not send right now — please email me directly.' }, { status: 500 });
  }
}
