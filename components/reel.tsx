'use client';

// Showreel: a Remotion-style composition that autoplays in a loop while it is
// on screen. Every frame is a pure function of the frame number, like a
// Remotion component, built from interpolate() and spring() helpers below.
// The Journey scene plays the photo chapters from `journey` in lib/content.

import { useEffect, useRef, useState } from 'react';
import { hackathons, journey, profile, stats, type ReelPhoto } from '@/lib/content';
import { createReelAudio, type ReelAudio } from './reel-audio';

const FPS = 30;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
// Width of a string in em for Syne 800. Letters differ a lot (I is 0.64em, W 1.9em), so once
// fonts load we measure with a canvas; until then assume a wide 1.3em per letter so nothing overflows.
let em: (text: string) => number = (text) => text.length * 1.3;
const fit = (text: string, width: number, max: number) => Math.min(max, width / em(text));
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const easeIn = (t: number) => t * t * t;
const interp = (f: number, [a, b]: [number, number], [c, d]: [number, number], e = easeOut) =>
  c + (d - c) * e(clamp((f - a) / (b - a)));
const spring = (f: number, delay = 0) => {
  const t = (f - delay) / FPS;
  return t <= 0 ? 0 : 1 - Math.exp(-6 * t) * Math.cos(9 * t);
};

const STEP = 4; // frames per music step
const BAR = STEP * 16;
const SHOT = 48; // frames per journey photo (12 music steps)
// Where each chapter starts, in frames from the start of the Journey scene.
const starts = journey.reduce<number[]>((a, ch, k) => [...a, (a[k] ?? 0) + ch.photos.length * SHOT], [0]);
const JOURNEY_END = 160 + starts[journey.length];
const scenes = [
  { name: 'Intro', a: 0, b: 80 },
  { name: 'Build', a: 80, b: 160 },
  { name: 'Journey', a: 160, b: JOURNEY_END },
  // Proof runs at least 50 frames and is padded so the whole reel is a whole number of
  // music bars (64 frames each), so the soundtrack loops cleanly with the picture.
  { name: 'Proof', a: JOURNEY_END, b: Math.ceil((JOURNEY_END + 50) / BAR) * BAR },
] as const;
const DUR = scenes[3].b;
const PROOF_LEN = DUR - JOURNEY_END;
// Frames where a photo changes, and where a chapter or scene begins: the music marks both.
const cutFrames = new Set(journey.flatMap((ch, i) => ch.photos.map((_, k) => 160 + starts[i] + k * SHOT)));
const hitFrames = new Set([80, 160, ...starts.slice(1, -1).map((st) => 160 + st), JOURNEY_END]);

const ACC = 'var(--accent)';
const TXT = 'var(--text)';
const BG = 'var(--bg)';
const SYNE = { fontFamily: 'Syne, Inter, sans-serif', fontWeight: 800 } as const;
const MONO = { fontFamily: "'JetBrains Mono', monospace", letterSpacing: '0.06em' } as const;

// Two stages: 1600x900 on wide screens, and a vertical 900x1500 one on phones, where the same
// scenes are laid out top to bottom so the words stay large enough to read.
type Stage = { v: boolean; W: number; H: number; x0: number; tw: number };
const WIDE: Stage = { v: false, W: 1600, H: 900, x0: 120, tw: 1360 };
const TALL: Stage = { v: true, W: 900, H: 1500, x0: 70, tw: 760 };

function Intro({ f, st }: { f: number; st: Stage }) {
  const { v, W, H } = st;
  const cx = W / 2;
  const burst = spring(f) * 1100;
  const out = interp(f, [66, 80], [0, -H], easeIn);
  const first = profile.first.toUpperCase().split('');
  const gap = v ? 160 : 250;
  return (
    <g transform={`translate(0 ${out})`}>
      <circle cx={cx} cy={H / 2} r={burst} fill={ACC} />
      <circle cx={cx} cy={H / 2} r={Math.max(0, burst - 90)} fill={BG} opacity={interp(f, [14, 30], [0, 1])} />
      {first.map((ch, i) => {
        const s = spring(f, 8 + i * 4);
        return (
          <text key={i} x={cx + (i - (first.length - 1) / 2) * gap} y={(v ? 780 : 470) + (1 - s) * 300} fontSize={v ? 190 : 290} textAnchor="middle" fill={TXT} style={SYNE} opacity={clamp(s * 1.4)}>
            {ch}
          </text>
        );
      })}
      <g transform={`translate(${interp(f, [24, 54], [240, 0])} 0)`} opacity={interp(f, [24, 36], [0, 1])}>
        <text x={cx} y={v ? 960 : 700} fontSize={v ? 130 : 200} textAnchor="middle" fill="none" stroke={ACC} strokeWidth={3} style={SYNE}>
          {profile.last.toUpperCase()}
        </text>
      </g>
      <text x={cx} y={v ? 1070 : 800} fontSize={v ? 30 : 26} textAnchor="middle" fill={TXT} style={MONO} opacity={interp(f, [40, 52], [0, 0.8])}>
        FULL-STACK & AI DEVELOPER
      </text>
    </g>
  );
}

function Build({ f, st }: { f: number; st: Stage }) {
  const { v, W, H, x0, tw } = st;
  const roles = profile.roles.slice(0, 3);
  const idx = clamp(Math.floor((f - 6) / 22), 0, roles.length - 1);
  const g = f - 6 - idx * 22;
  const word = roles[idx].toUpperCase();
  const fs = fit(word, tw, 150);
  const x = interp(g, [0, 9], [W, x0]);
  const bar = interp(g, [3, 13], [0, Math.min(tw, word.length * fs * 0.62)]);
  const wipe = interp(f, [66, 80], [0, W], easeIn);
  const wordY = v ? 720 : 500;
  const lines = v ? [760, 500, 280] : [980, 640, 360];
  return (
    <g>
      <text x={x0} y={v ? 420 : 250} fontSize={30} fill={ACC} style={MONO} opacity={interp(f, [0, 8], [0, 1])}>
        {'>_ I BUILD'}
      </text>
      <text x={x} y={wordY} fontSize={fs} fill={TXT} style={SYNE}>{word}</text>
      <rect x={x0} y={wordY + 40} height={22} width={bar} fill={ACC} />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={x0} y={(v ? 920 : 680) + i * 34} height={10} rx={5} width={interp(f, [10 + i * 6, 50 + i * 6], [0, lines[i]])} fill={i === 1 ? ACC : TXT} opacity={i === 1 ? 1 : 0.25} />
      ))}
      <text x={v ? x0 : 1480} y={v ? 1180 : 250} fontSize={v ? 28 : 30} fill={TXT} textAnchor={v ? 'start' : 'end'} style={MONO} opacity={interp(f, [44, 54], [0, 0.8])}>
        AND HUNT BUGS UNTIL NONE ARE LEFT
      </text>
      <rect width={wipe} height={H} fill={ACC} />
    </g>
  );
}

const BORDER = 14; // the coloured frame around the photo
type Box = { cx: number; cy: number; w: number; h: number };
// The largest the photo window gets, per stage.
const boxOf = (st: Stage): Box => (st.v ? { cx: 450, cy: 560, w: 760, h: 720 } : { cx: 1100, cy: 450, w: 820, h: 640 });

// Split a caption into lines of at most `max` characters for SVG, which has no text wrapping.
const wrap = (text: string, max: number) =>
  text.split(' ').reduce<string[]>((lines, w) => {
    const last = lines[lines.length - 1];
    if (last && (last + ' ' + w).length <= max) lines[lines.length - 1] = last + ' ' + w;
    else lines.push(w);
    return lines;
  }, []);

// The window takes each photo's own shape, as large as fits in the box, so the whole photo shows.
function dims(p: ReelPhoto, box: Box) {
  const r = p.w / p.h;
  return r > box.w / box.h ? { w: box.w, h: box.w / r } : { w: box.h * r, h: box.h };
}

// Fill the window rect with the photo (exact fit once the window has its shape), with a gentle
// zoom that settles at 1, so it breathes in without ever cropping the final frame.
function place(p: ReelPhoto, rect: { x: number; y: number; w: number; h: number }, zoom: number) {
  const scale = Math.max(rect.w / p.w, rect.h / p.h) * zoom;
  const iw = p.w * scale;
  const ih = p.h * scale;
  return { x: rect.x + (rect.w - iw) / 2, y: rect.y + (rect.h - ih) / 2, width: iw, height: ih };
}

function Journey({ f, st }: { f: number; st: Stage }) {
  const { v, W, H, x0 } = st;
  const box = boxOf(st);
  const n = journey.length;
  const i = Math.max(0, starts.findLastIndex((s0) => f >= s0 && s0 < starts[n]));
  const ch = journey[i];
  const c = f - starts[i]; // frame within the chapter
  const k = clamp(Math.floor(c / SHOT), 0, ch.photos.length - 1);
  const g = c - k * SHOT; // frame within the photo
  const onAccent = i % 2 === 0;
  const fg = onAccent ? BG : TXT;
  const pop = spring(c, 2); // the framed window springs in once per chapter
  const photo = ch.photos[k];
  const prev = k > 0 ? ch.photos[k - 1] : null;
  // Between photos the window reshapes from the last photo's shape to the next one's while the
  // new photo fades in over the old.
  const morph = prev ? interp(g, [0, 14], [0, 1], (t) => 0.5 - Math.cos(Math.PI * t) / 2) : 1;
  const a0 = dims(prev ?? photo, box);
  const a1 = dims(photo, box);
  const w = a0.w + (a1.w - a0.w) * morph;
  const h = a0.h + (a1.h - a0.h) * morph;
  const rect = { x: box.cx - w / 2, y: box.cy - h / 2, w, h };
  const fade = prev ? interp(g, [0, 12], [0, 1], (t) => t) : 1;
  const zoom = interp(g, [0, SHOT], [1.06, 1], (t) => 1 - (1 - t) ** 2);
  const chapterLen = ch.photos.length * SHOT;
  // One word per line, all at the size the longest word allows, so short titles land big.
  const words = ch.title.toUpperCase().split(' ');
  const tfs = Math.min(130, ...words.map((wd) => fit(wd, v ? 760 : 520, 130)));
  const titleTop = v ? 1010 : 260;
  const noteY = titleTop + tfs * words.length * 0.98 + (v ? 70 : 76);
  const pad = (n2: number) => String(n2).padStart(2, '0');
  const label = `CH ${pad(i + 1)} / ${pad(n)}  ·  PHOTO ${pad(k + 1)} / ${pad(ch.photos.length)}`;
  const { cx, cy } = box;
  const barW = v ? 178 : 114;
  const barStep = v ? 194 : 128;

  return (
    <g>
      <rect width={W} height={H} fill={onAccent ? ACC : BG} />
      <defs>
        <clipPath id="reel-jpanel">
          <rect x={rect.x} y={rect.y} width={rect.w} height={rect.h} rx={20} />
        </clipPath>
      </defs>
      <g transform={`translate(${cx} ${cy}) scale(${0.86 + 0.14 * pop}) translate(${-cx} ${-cy})`} opacity={clamp(pop * 1.5)}>
        <rect x={rect.x - BORDER} y={rect.y - BORDER} width={rect.w + BORDER * 2} height={rect.h + BORDER * 2} rx={20 + BORDER} fill={onAccent ? BG : ACC} />
        <g clipPath="url(#reel-jpanel)">
          <rect x={rect.x} y={rect.y} width={rect.w} height={rect.h} fill={BG} />
          {prev && fade < 1 && <image href={prev.src} {...place(prev, rect, 1)} preserveAspectRatio="none" />}
          <image href={photo.src} {...place(photo, rect, zoom)} preserveAspectRatio="none" opacity={fade} />
        </g>
      </g>
      <text x={x0} y={v ? 120 : 240} fontSize={v ? 28 : 26} fill={fg} style={MONO} opacity={interp(c, [2, 8], [0, 0.85])}>{label}</text>
      <g transform={`translate(${interp(c, [3, 12], [90, 0])} 0)`} opacity={interp(c, [3, 9], [0, 1])}>
        {words.map((wd, wi) => (
          <text key={wi} x={x0} y={titleTop + tfs * (wi + 1) * 0.98} fontSize={tfs} fill={fg} style={SYNE}>{wd}</text>
        ))}
      </g>
      {wrap(ch.note, v ? 30 : 24).map((line, li) => (
        <text key={li} x={x0} y={noteY + li * (v ? 58 : 50)} fontSize={v ? 44 : 38} fill={fg} opacity={interp(c, [8 + li * 2, 16 + li * 2], [0, 0.9])} style={{ fontFamily: 'Inter, sans-serif' }}>
          {line}
        </text>
      ))}
      {journey.map((_, bi) => (
        <g key={bi}>
          <rect x={x0 + bi * barStep} y={v ? 1420 : 792} width={barW} height={8} rx={4} fill={fg} opacity={0.22} />
          <rect x={x0 + bi * barStep} y={v ? 1420 : 792} height={8} rx={4} fill={fg} width={bi < i ? barW : bi === i ? barW * clamp(c / chapterLen) : 0} />
        </g>
      ))}
    </g>
  );
}

function Proof({ f, st }: { f: number; st: Stage }) {
  const { v, W, H, x0, tw } = st;
  const head = `${hackathons.winner.rank} ${hackathons.winner.label.toUpperCase()}`;
  const event = hackathons.winner.event.toUpperCase();
  const winLine = `${head} — ${event}`;
  const close = interp(f, [PROOF_LEN - 12, PROOF_LEN - 2], [0, 1000], easeIn);
  // Two columns by two rows, every number at one size that fits its column.
  const colW = v ? 360 : 620;
  const statSize = Math.min(v ? 150 : 170, ...stats.map((s0) => fit(`${s0.value}${s0.suffix}`, colW, 170)));
  const winIn = interp(f, [22, 32], [0, 1]);
  return (
    <g>
      {stats.map((s0, i) => {
        const k = interp(f, [2 + i * 3, 22 + i * 3], [0, 1]);
        const x = x0 + (i % 2) * (v ? 410 : 700);
        const y = (1 - k) * 50 + Math.floor(i / 2) * (v ? 330 : 250) + (v ? 90 : 0);
        return (
          <g key={s0.label} opacity={clamp(k * 2)} transform={`translate(${x} ${y})`}>
            <text x={0} y={290} fontSize={statSize} fill={TXT} style={SYNE}>
              {Math.round(s0.value * k)}
              <tspan fill={ACC}>{s0.suffix}</tspan>
            </text>
            <text x={4} y={340} fontSize={v ? 28 : 26} fill={TXT} opacity={0.7} style={MONO}>{s0.label.toUpperCase()}</text>
          </g>
        );
      })}
      {v ? (
        <g opacity={winIn}>
          <text x={x0} y={1060} fontSize={fit(head, tw, 120)} fill={ACC} style={SYNE}>{head}</text>
          <text x={x0} y={1170} fontSize={fit(event, tw, 90)} fill={TXT} style={SYNE}>{event}</text>
        </g>
      ) : (
        <text x={x0} y={790} fontSize={fit(winLine, tw, 64)} fill={ACC} style={SYNE} opacity={winIn}>
          {winLine}
        </text>
      )}
      <circle cx={W / 2} cy={H / 2} r={close} fill={BG} />
    </g>
  );
}

function Frame({ f, st }: { f: number; st: Stage }) {
  const s = scenes.find((x) => f >= x.a && f < x.b) ?? scenes[3];
  const l = f - s.a;
  return (
    <>
      <rect width={st.W} height={st.H} fill={BG} />
      {s.name === 'Intro' && <Intro f={l} st={st} />}
      {s.name === 'Build' && <Build f={l} st={st} />}
      {s.name === 'Journey' && <Journey f={l} st={st} />}
      {s.name === 'Proof' && <Proof f={l} st={st} />}
    </>
  );
}

const tc = (f: number) => `00:${String(Math.floor(f / FPS)).padStart(2, '0')}:${String(f % FPS).padStart(2, '0')}`;

export function Showreel() {
  const stage = useRef<HTMLDivElement>(null);
  const [frame, setFrame] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [, setMeasured] = useState(false);
  const [sound, setSound] = useState(false);
  // Phones get the vertical stage.
  const [tall, setTall] = useState(false);
  const st = tall ? TALL : WIDE;
  const playRef = useRef(true);
  const visible = useRef(false);
  const frameRef = useRef(0);
  // Sound: browsers only allow audio after a click, so it starts off. While it is on, the audio
  // clock drives the picture (frame = time since t0 x FPS), which keeps beat and cuts in sync.
  const audio = useRef<ReelAudio | null>(null);
  const soundRef = useRef(false);
  const t0 = useRef(0);
  const nextStep = useRef(0);
  frameRef.current = frame;

  // Autoplay at 30 fps while the player is on screen, looping forever.
  useEffect(() => {
    const narrow = matchMedia('(max-width: 640px)');
    const onNarrow = () => setTall(narrow.matches);
    onNarrow();
    narrow.addEventListener('change', onNarrow);
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (calm) {
      playRef.current = false;
      setPlaying(false);
      setFrame(60);
    }
    document.fonts.ready.then(() => {
      const ctx = document.createElement('canvas').getContext('2d');
      if (!ctx) return;
      ctx.font = '800 100px Syne, Inter, sans-serif';
      em = (text) => ctx.measureText(text).width / 100;
      setMeasured(true); // redraw with real widths, even when paused
    });
    // Warm the cache so each chapter's photo is ready before its cut.
    journey.forEach((ch) => ch.photos.forEach((p) => (new Image().src = p.src)));
    const io = new IntersectionObserver((es) => (visible.current = es[0].isIntersecting), { threshold: 0.2 });
    if (stage.current) io.observe(stage.current);
    let raf = 0;
    let last = 0;
    let acc = 0;
    const loop = (t: number) => {
      if (last) acc += ((t - last) / 1000) * FPS;
      last = t;
      const run = playRef.current && visible.current && !document.hidden;
      const a = audio.current;
      if (soundRef.current && a) {
        // Audio pauses with the picture; a suspended context also stops its clock, so t0 stays valid.
        if (run && a.ctx.state === 'suspended') a.ctx.resume();
        if (!run && a.ctx.state === 'running') a.ctx.suspend();
        if (run && a.ctx.state === 'running') {
          const len = STEP / FPS;
          const now = a.ctx.currentTime;
          while (t0.current + nextStep.current * len < now + 0.12) {
            const at = t0.current + nextStep.current * len;
            const step = nextStep.current % (DUR / STEP);
            const fr = step * STEP;
            const has = (set: Set<number>) => [0, 1, 2, 3].some((d) => set.has(fr + d));
            a.step(Math.max(at, now), { step, len, cut: has(cutFrames), hit: has(hitFrames) || fr === 0, intro: fr < 64 });
            nextStep.current++;
          }
          const f = Math.max(0, Math.floor((now - t0.current) * FPS)) % DUR;
          if (f !== frameRef.current) setFrame(f);
        }
        acc = 0;
      } else if (run) {
        if (acc >= 1) {
          const step = Math.floor(acc);
          acc -= step;
          setFrame((f) => (f + step) % DUR);
        }
      } else acc = 0;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      io.disconnect();
      narrow.removeEventListener('change', onNarrow);
      cancelAnimationFrame(raf);
      audio.current?.close();
    };
  }, []);

  // Point the audio clock at frame f, so the music picks up from there.
  const syncAudio = (f: number) => {
    const a = audio.current;
    if (!a) return;
    t0.current = a.ctx.currentTime - f / FPS;
    nextStep.current = Math.ceil(f / STEP);
  };
  const seekFrame = (f: number) => {
    frameRef.current = f;
    setFrame(f);
    if (soundRef.current) syncAudio(f);
  };
  const toggleSound = () => {
    if (!audio.current) audio.current = createReelAudio();
    const on = !soundRef.current;
    soundRef.current = on;
    setSound(on);
    if (on) {
      audio.current.ctx.resume();
      syncAudio(frameRef.current);
      if (!playRef.current) {
        playRef.current = true;
        setPlaying(true);
      }
    } else audio.current.ctx.suspend();
  };

  const toggle = () => {
    playRef.current = !playRef.current;
    setPlaying(playRef.current);
  };
  const seekTo = (clientX: number, el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    seekFrame(Math.round(clamp((clientX - r.left) / r.width) * (DUR - 1)));
  };
  const onKey = (e: React.KeyboardEvent) => {
    const d = ({ ArrowRight: 5, ArrowLeft: -5 } as Record<string, number>)[e.key];
    if (d) {
      e.preventDefault();
      seekFrame((frameRef.current + d + DUR) % DUR);
    } else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      toggle();
    }
  };

  const scene = scenes.find((x) => frame >= x.a && frame < x.b) ?? scenes[3];

  return (
    <section className="reel section" aria-label="Showreel">
      <div className="wrap reel-in">
        <div className="reel-head">
          <div>
            <div className="mono accent-text">( ▶ ) Showreel</div>
            <h2 className="disp">The <span className="outline">reel</span></h2>
          </div>
          <span className="mono muted">Every frame is code</span>
        </div>
        <div className="reel-player rv">
          <div className="reel-bar mono">
            <span><span className={playing ? 'rec' : 'rec off'} /> advay.reel.tsx</span>
            <span className="hide-sm">{st.W}×{st.H} · {FPS}fps</span>
            <span className="accent-text">{scene.name}</span>
          </div>
          <div className={tall ? 'reel-stage tall' : 'reel-stage'} ref={stage} onClick={toggle}>
            <svg viewBox={`0 0 ${st.W} ${st.H}`} role="img" aria-label={`Showreel, ${scene.name} scene`}>
              <Frame f={frame} st={st} />
            </svg>
          </div>
          <div className="reel-ctrl mono">
            <button type="button" className="reel-play" onClick={toggle} aria-label={playing ? 'Pause reel' : 'Play reel'} data-cursor={playing ? 'Pause' : 'Play'}>
              {playing ? (
                <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden><rect x="2" y="1" width="3.5" height="12" rx="1" fill="currentColor" /><rect x="8.5" y="1" width="3.5" height="12" rx="1" fill="currentColor" /></svg>
              ) : (
                <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden><path d="M3 1l10 6-10 6z" fill="currentColor" /></svg>
              )}
            </button>
            <button type="button" className={sound ? 'reel-sound on' : 'reel-sound'} onClick={toggleSound} aria-label={sound ? 'Turn sound off' : 'Turn sound on'} aria-pressed={sound} data-cursor={sound ? 'Mute' : 'Sound'}>
              <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
                <path d="M2 6.5h3l4-3.5v12l-4-3.5H2z" fill="currentColor" />
                {sound ? (
                  <path d="M12 6c1.3 1.6 1.3 4.4 0 6M14.5 4c2.4 2.8 2.4 7.2 0 10" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" />
                ) : (
                  <path d="M12 7l4 4M16 7l-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                )}
              </svg>
            </button>
            <span className="reel-tc">{tc(frame)}</span>
            <div
              className="reel-track"
              role="slider"
              tabIndex={0}
              aria-label="Reel position"
              aria-valuemin={0}
              aria-valuemax={DUR - 1}
              aria-valuenow={frame}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                seekTo(e.clientX, e.currentTarget);
              }}
              onPointerMove={(e) => {
                if (e.buttons) seekTo(e.clientX, e.currentTarget);
              }}
              onKeyDown={onKey}
            >
              {scenes.map((s) => (
                <div key={s.name} className={s.name === scene.name ? 'seg on' : 'seg'} style={{ flex: s.b - s.a }}>
                  <span>{s.name}</span>
                </div>
              ))}
              <div className="reel-head-line" style={{ left: `${(frame / (DUR - 1)) * 100}%` }} />
            </div>
            <span className="reel-fc">{String(frame).padStart(3, '0')}/{DUR}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
