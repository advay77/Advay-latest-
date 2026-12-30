'use client';

// Bug Hunt: eight bugs crawl around the page; squash them all and put your name
// on the shared leaderboard. The clock that counts is the server's — see
// lib/hunt.ts — the time shown while playing is only a preview.

import { useCallback, useEffect, useRef, useState } from 'react';
import type { AchKey } from '@/lib/achievements';
import { profile } from '@/lib/content';
import { useExperience } from './experience';
import { BugMini, Close } from './icons';

const BUGS = [
  { l: 8, t: 24, r: 'r1', dur: 26, del: -3 },
  { l: 72, t: 20, r: 'r2', dur: 30, del: -10 },
  { l: 36, t: 58, r: 'r3', dur: 22, del: -6 },
  { l: 14, t: 72, r: 'r4', dur: 18, del: -2 },
  { l: 60, t: 50, r: 'r1', dur: 34, del: -15 },
  { l: 50, t: 30, r: 'r4', dur: 20, del: -8 },
  { l: 30, t: 40, r: 'r2', dur: 28, del: -4 },
  { l: 64, t: 76, r: 'r3', dur: 24, del: -12 },
] as const;
export const BUG_COUNT = BUGS.length;

export type Score = { name: string; ms: number; at: number; id: string };
type Phase = 'idle' | 'playing' | 'won';

export function fmt(ms: number) {
  return (ms / 1000).toFixed(2) + 's';
}

export async function fetchTop(): Promise<{ top: Score[]; error?: string }> {
  try {
    const r = await fetch('/api/hunt/leaderboard', { cache: 'no-store' });
    const j = (await r.json()) as { top?: Score[]; error?: string };
    return { top: j.top ?? [], error: r.ok ? undefined : j.error || 'Leaderboard unavailable.' };
  } catch {
    return { top: [], error: 'Leaderboard unavailable.' };
  }
}

/** All hunt state lives here; the provider owns it so the terminal can use it too. */
export function useHunt(unlock: (k: AchKey) => void) {
  const [visible, setVisible] = useState(false);
  const [dead, setDead] = useState<boolean[]>(() => BUGS.map(() => false));
  const [phase, setPhase] = useState<Phase>('idle');
  const [clientMs, setClientMs] = useState(0);
  const [lbOpen, setLbOpen] = useState(false);
  const startAt = useRef(0);
  const token = useRef<Promise<{ token: string | null; error?: string }> | null>(null);
  const round = useRef(0);
  const deadRef = useRef<boolean[]>(BUGS.map(() => false));

  // Bugs arrive after the intro (or straight away when there is none).
  useEffect(() => {
    if (sessionStorage.getItem('bugsHidden') === '1') return;
    const intro = document.documentElement.classList.contains('intro');
    const t = setTimeout(() => setVisible(true), intro ? 2900 : 900);
    return () => clearTimeout(t);
  }, []);

  const reset = useCallback(() => {
    round.current += 1;
    token.current = null;
    startAt.current = 0;
    deadRef.current = BUGS.map(() => false);
    setDead(deadRef.current);
    setPhase('idle');
    setClientMs(0);
  }, []);

  const start = useCallback(() => {
    reset();
    sessionStorage.removeItem('bugsHidden');
    setVisible(true);
  }, [reset]);

  const hide = useCallback(() => {
    sessionStorage.setItem('bugsHidden', '1');
    setVisible(false);
  }, []);

  const kill = useCallback(
    (i: number) => {
      // A ref holds the truth so side effects run once, outside the state updater.
      if (deadRef.current[i]) return;
      const next = deadRef.current.slice();
      next[i] = true;
      deadRef.current = next;
      setDead(next);
      const n = next.filter(Boolean).length;
      if (n === 1) {
        // First squash: the server starts its clock now.
        startAt.current = performance.now();
        const myRound = round.current;
        token.current = fetch('/api/hunt/start', { method: 'POST' })
          .then((r) => r.json())
          .then((j: { token?: string; error?: string }) =>
            myRound === round.current ? { token: j.token ?? null, error: j.error } : { token: null, error: 'This run was reset.' },
          )
          .catch(() => ({ token: null, error: 'Could not reach the server.' }));
        setPhase('playing');
        unlock('first');
      }
      if (n === BUG_COUNT) {
        setClientMs(performance.now() - startAt.current);
        setPhase('won');
        unlock('exterminator');
      }
    },
    [unlock],
  );

  return {
    visible,
    dead,
    phase,
    clientMs,
    alive: dead.filter((d) => !d).length,
    token,
    lbOpen,
    setLbOpen,
    start,
    hide,
    kill,
    reset,
    closeWin: () => {
      reset();
      setVisible(false);
      sessionStorage.setItem('bugsHidden', '1');
    },
  };
}
export type Hunt = ReturnType<typeof useHunt>;

const confetti = Array.from({ length: 36 }, (_, i) => ({
  ['--x' as string]: `${(i * 37) % 100}vw`,
  ['--d' as string]: `${(2.2 + (i % 5) * 0.35).toFixed(2)}s`,
  ['--w' as string]: `${((i % 7) * 0.08).toFixed(2)}s`,
  ['--r' as string]: `${((i * 97) % 720) - 360}deg`,
  ['--c' as string]: ['var(--accent)', 'var(--text)', '#ffd23f', 'var(--on-accent)'][i % 4],
}));

function Board({ top, me, loading, error }: { top: Score[]; me?: string; loading: boolean; error?: string }) {
  if (loading) return <p className="mono" style={{ margin: 0 }}>Loading leaderboard…</p>;
  if (error) return <p className="mono" style={{ margin: 0 }}>{error}</p>;
  if (!top.length) return <p style={{ margin: 0 }}>No runs yet — be the first name on the board.</p>;
  return (
    <ol className="lb">
      {top.map((s, i) => (
        <li key={s.id} className={s.id === me ? 'me' : undefined}>
          <span className="rank">{i + 1}</span>
          <span className="who">{s.name}{s.id === me ? ' (you)' : ''}</span>
          <span className="time">{fmt(s.ms)}</span>
        </li>
      ))}
    </ol>
  );
}

export function LeaderboardModal() {
  const { hunt } = useExperience();
  const [data, setData] = useState<{ top: Score[]; error?: string } | null>(null);
  useEffect(() => {
    if (!hunt.lbOpen) return;
    setData(null);
    fetchTop().then(setData);
  }, [hunt.lbOpen]);
  if (!hunt.lbOpen) return null;
  const me = typeof window !== 'undefined' ? localStorage.getItem('huntLastId') ?? undefined : undefined;
  return (
    <div className="modal" role="dialog" aria-modal="true" aria-labelledby="lb-title">
      <button type="button" className="modal-bg" aria-label="Close leaderboard" onClick={() => hunt.setLbOpen(false)} />
      <div className="modal-card">
        <div className="modal-head">
          <div style={{ minWidth: 0 }}>
            <span className="mono accent-text">Bug Hunt · top 10 fastest</span>
            {/* Sized from the card's width so the word fits beside the close button; on
                phones it breaks before "board" instead of shrinking further. */}
            <h2 id="lb-title" className="disp" style={{ margin: '10px 0 0', fontSize: 'clamp(30px, calc((100cqi - 64px) / 12.8), 40px)' }}>Leader<wbr /><span className="outline">board</span></h2>
          </div>
          <button type="button" className="x-btn" aria-label="Close leaderboard" onClick={() => hunt.setLbOpen(false)}><Close /></button>
        </div>
        <Board top={data?.top ?? []} me={me} loading={!data} error={data?.error} />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <button type="button" className="btn btn-accent mono" style={{ fontSize: 12 }} onClick={() => { hunt.setLbOpen(false); hunt.start(); }}>Play now</button>
          <span className="mono muted" style={{ alignSelf: 'center' }}>Times are measured by the server.</span>
        </div>
      </div>
    </div>
  );
}

function WinModal() {
  const { hunt, unlock } = useExperience();
  const [name, setName] = useState('');
  const [status, setStatus] = useState<'form' | 'saving' | 'saved'>('form');
  const [err, setErr] = useState('');
  const [result, setResult] = useState<{ ms: number; rank: number; id: string; top: Score[] } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setName(localStorage.getItem('huntName') ?? '');
    setStatus('form');
    setErr('');
    setResult(null);
    const t = setTimeout(() => inputRef.current?.focus(), 400);
    return () => clearTimeout(t);
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr('');
    const clean = name.trim();
    if (clean.length < 2) return setErr('Name needs at least 2 characters.');
    setStatus('saving');
    const started = await (hunt.token.current ?? Promise.resolve({ token: null, error: 'The run never started on the server.' }));
    const tok = started.token;
    if (!tok) {
      setStatus('form');
      return setErr(`This run could not be saved: ${started.error || 'the leaderboard is offline.'}`);
    }
    try {
      const r = await fetch('/api/hunt/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: tok, name: clean }),
      });
      const j = (await r.json()) as { ms?: number; rank?: number; id?: string; top?: Score[]; error?: string };
      if (!r.ok || !j.id) {
        setStatus('form');
        return setErr(j.error || 'Could not save your run.');
      }
      localStorage.setItem('huntName', clean);
      localStorage.setItem('huntLastId', j.id);
      const best = Number(localStorage.getItem('huntBest') || 0);
      if (!best || (j.ms ?? 0) < best) localStorage.setItem('huntBest', String(j.ms));
      setResult({ ms: j.ms!, rank: j.rank!, id: j.id, top: j.top ?? [] });
      setStatus('saved');
    } catch {
      setStatus('form');
      setErr('Could not save your run.');
    }
  }

  return (
    <>
      {confetti.map((style, i) => <span key={i} className="cf" style={style} aria-hidden />)}
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="win-title">
        <button type="button" className="modal-bg" aria-label="Close" onClick={hunt.closeWin} />
        <div className="modal-card hot">
          <div className="modal-head">
            <span className="mono">Bug hunt complete · {result ? `${fmt(result.ms)} (server time)` : `~${fmt(hunt.clientMs)}`}</span>
            <button type="button" className="x-btn" aria-label="Close" onClick={hunt.closeWin}><Close /></button>
          </div>
          <h2 id="win-title" className="disp" style={{ margin: 0, fontSize: 'clamp(44px, 5.4vw, 72px)', lineHeight: 0.88 }}>0 bugs<br />alive.</h2>

          {status !== 'saved' ? (
            <>
              <p style={{ margin: 0, fontSize: 16, maxWidth: 460 }}>You squashed all 8 bugs. Put your name on the leaderboard so the next visitor knows who to beat.</p>
              <form className="name-form" onSubmit={submit}>
                <label htmlFor="hunt-name" className="sr-only">Your name for the leaderboard</label>
                <input
                  id="hunt-name"
                  ref={inputRef}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={20}
                  minLength={2}
                  autoComplete="nickname"
                  placeholder="Your name"
                  aria-describedby={err ? 'hunt-err' : undefined}
                />
                <button type="submit" className="btn btn-ink mono" disabled={status === 'saving'} style={{ fontSize: 12 }}>
                  {status === 'saving' ? 'Saving…' : 'Save my time'}
                </button>
              </form>
              {err ? <p id="hunt-err" className="form-err" role="alert">{err}</p> : null}
            </>
          ) : (
            <>
              <p style={{ margin: 0, fontSize: 16 }}>
                You placed <strong>#{result!.rank}</strong> with <strong>{fmt(result!.ms)}</strong>.
                {result!.rank <= 10 ? ' You are on the board!' : ' Not top 10 yet — go again?'}
              </p>
              <Board top={result!.top} me={result!.id} loading={false} />
            </>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, paddingTop: 4 }}>
            <a className="btn btn-ink mono" href={`mailto:${profile.email}`} onClick={() => unlock('hire')} style={{ fontSize: 12 }}>Hire the hunter →</a>
            <button type="button" className="btn on-accent-btn mono" onClick={hunt.start} style={{ fontSize: 12 }}>Play again</button>
            <button type="button" className="btn on-accent-btn mono" onClick={() => { hunt.closeWin(); hunt.setLbOpen(true); }} style={{ fontSize: 12 }}>Leaderboard</button>
          </div>
        </div>
      </div>
    </>
  );
}

export function BugHunt() {
  const { hunt, setCursorLabel } = useExperience();
  // When a bug dies it stops taking the pointer, which fires pointerleave at
  // once; remember the hit so that doesn't wipe the "+1" flash.
  const lastHit = useRef(0);
  return (
    <>
      {hunt.visible && hunt.phase !== 'won'
        ? BUGS.map((b, i) => (
            <button
              key={i}
              type="button"
              className={`bug ${b.r}${hunt.dead[i] ? ' dead' : ''}`}
              style={{ left: `${b.l}%`, top: `${b.t}%`, animationDuration: `${b.dur}s`, animationDelay: `${b.del}s` }}
              aria-label={`Squash bug ${i + 1}`}
              onClick={() => {
                hunt.kill(i);
                // Brief "+1" flash in the cursor ring, then back to normal.
                lastHit.current = Date.now();
                setCursorLabel('@hit');
                setTimeout(() => setCursorLabel(''), 450);
              }}
              onPointerEnter={() => setCursorLabel('@target')}
              onPointerLeave={() => {
                if (Date.now() - lastHit.current > 450) setCursorLabel('');
              }}
              tabIndex={hunt.dead[i] ? -1 : 0}
            >
              {!hunt.dead[i] ? (
                <svg className="bb" viewBox="0 0 32 32" aria-hidden>
                  <g className="legs bug-lit" stroke="currentColor" strokeWidth={2} strokeLinecap="round" fill="none">
                    <path d="M10 13l-5-3M10 18H4M10 23l-5 3M22 13l5-3M22 18h6M22 23l5 3" />
                  </g>
                  <path className="bug-lit" d="M14 7l-2-4M18 7l2-4" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" fill="none" />
                  <ellipse className="bug-lit" cx="16" cy="9.5" rx="4" ry="3.5" fill="currentColor" />
                  <ellipse cx="16" cy="19" rx="6.5" ry="8.5" fill="var(--accent)" />
                  <path d="M16 11.5v15" stroke="var(--bg)" strokeWidth={1.5} />
                  <circle cx="13.5" cy="17" r="1.3" fill="var(--bg)" />
                  <circle cx="18.5" cy="21" r="1.3" fill="var(--bg)" />
                </svg>
              ) : (
                <>
                  <svg className="splat" viewBox="0 0 64 64" aria-hidden>
                    <path fill="currentColor" d="M32 10c4 0 5 6 9 6s7-5 10-2-2 8 0 11 9 3 9 7-7 4-8 8 5 8 2 11-8-2-11 0-2 9-6 9-4-7-8-7-8 5-11 2 2-8 0-11-9-2-9-6 7-5 8-9-6-7-3-10 8 2 11 0 2-9 6-9z" />
                  </svg>
                  <span className="plus" aria-hidden>+1 bug</span>
                </>
              )}
            </button>
          ))
        : null}

      {hunt.visible && hunt.phase !== 'won' ? (
        <div className="hud" role="status" aria-live="polite">
          <BugMini />
          <span className="mono" style={{ fontSize: 11 }}>
            Bugs <strong className="accent-text" style={{ fontWeight: 500 }}>{hunt.alive}</strong>/{BUG_COUNT}
          </span>
          <button type="button" className="hud-btn mono" style={{ fontSize: 11 }} onClick={() => hunt.setLbOpen(true)}>Top 10</button>
          <button type="button" className="hud-btn mono" style={{ fontSize: 11 }} onClick={hunt.hide}>Hide</button>
        </div>
      ) : null}
      {!hunt.visible && hunt.phase !== 'won' ? (
        <div className="hud" style={{ padding: 4 }}>
          <button type="button" className="hud-btn primary mono" style={{ fontSize: 11, display: 'inline-flex', alignItems: 'center', gap: 8 }} onClick={hunt.start} aria-label="Play Bug Hunt">
            <BugMini size={16} /> Play
          </button>
        </div>
      ) : null}

      {hunt.phase === 'won' ? <WinModal /> : null}
      <LeaderboardModal />
    </>
  );
}
