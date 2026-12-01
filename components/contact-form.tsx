'use client';

// Contact form inside the orange contact card. Posts to /api/contact, which
// stores the message in the database. Errors point at the field to fix.

import { useState } from 'react';
import { contactTopics, profile } from '@/lib/content';
import { useExperience } from './experience';

type Status = 'idle' | 'sending' | 'sent';

export function ContactForm() {
  const { unlock } = useExperience();
  const [topic, setTopic] = useState<string>(contactTopics[0]);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<{ text: string; field?: string } | null>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // Keep the form: React clears e.currentTarget once we await.
    const form = e.currentTarget;
    const f = new FormData(form);
    setError(null);
    setStatus('sending');
    try {
      const r = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: f.get('name'), email: f.get('email'), message: f.get('message'), topic, website: f.get('website') }),
      });
      const j = (await r.json()) as { ok?: boolean; error?: string; field?: string };
      if (!r.ok || !j.ok) {
        setStatus('idle');
        setError({ text: j.error || 'Could not send — please email me directly.', field: j.field });
        if (j.field) (form.elements.namedItem(j.field) as HTMLElement | null)?.focus();
        return;
      }
      setStatus('sent');
      unlock('hire');
    } catch {
      setStatus('idle');
      setError({ text: 'Could not reach the server — please email me directly.' });
    }
  }

  if (status === 'sent') {
    return (
      <div className="cform sent" role="status">
        <span className="disp" style={{ fontSize: 'clamp(36px, 4vw, 56px)', lineHeight: 0.9 }}>Message<br />received.</span>
        <p style={{ margin: 0, fontSize: 16 }}>Thanks — I read every message and usually reply within a day.</p>
        <button type="button" className="btn on-accent-btn mono" style={{ alignSelf: 'flex-start', fontSize: 12 }} onClick={() => setStatus('idle')}>
          Send another
        </button>
      </div>
    );
  }

  return (
    <form className="cform" onSubmit={submit} noValidate>
      <fieldset className="ctopics">
        <legend className="mono">What&apos;s it about?</legend>
        {contactTopics.map((t) => (
          <label key={t} className={t === topic ? 'ctopic on' : 'ctopic'}>
            <input type="radio" name="topic" value={t} checked={t === topic} onChange={() => setTopic(t)} />
            {t}
          </label>
        ))}
      </fieldset>
      <div className="crow">
        <label className="cfield">
          <span className="mono">Your name</span>
          <input name="name" autoComplete="name" required minLength={2} maxLength={80} aria-invalid={error?.field === 'name' || undefined} />
        </label>
        <label className="cfield">
          <span className="mono">Email</span>
          <input name="email" type="email" autoComplete="email" inputMode="email" required maxLength={254} aria-invalid={error?.field === 'email' || undefined} />
        </label>
      </div>
      <label className="cfield">
        <span className="mono">Message</span>
        <textarea name="message" rows={4} required minLength={10} maxLength={4000} placeholder="A line or two about what you're building…" aria-invalid={error?.field === 'message' || undefined} />
      </label>
      {/* Hidden from people; bots that fill it are ignored. */}
      <label className="hp" aria-hidden>
        Website <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      {error ? <p className="cerr" role="alert">{error.text}</p> : null}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px 18px' }}>
        <button type="submit" className="btn btn-ink mono" disabled={status === 'sending'} style={{ minHeight: 58, fontSize: 13 }}>
          {status === 'sending' ? 'Sending…' : 'Send message →'}
        </button>
        <span className="mono" style={{ fontSize: 11, opacity: 0.8 }}>
          or email <a href={`mailto:${profile.email}`} data-action="hire" style={{ textDecoration: 'underline' }}>{profile.email}</a>
        </span>
      </div>
    </form>
  );
}
