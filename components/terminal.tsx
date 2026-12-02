'use client';

// The portfolio shell. Opens from the nav, the floating button or Ctrl/⌘+K.
// Output appears line by line; Tab autocompletes, ↑/↓ walk history, Esc closes.

import { useCallback, useEffect, useRef, useState } from 'react';
import { achievements } from '@/lib/achievements';
import { clients, hackathons, internships, profile, projects, socials } from '@/lib/content';
import { toolGroups } from '@/lib/icons';
import { BUG_COUNT, fetchTop, fmt } from './bughunt';
import { useExperience } from './experience';
import { Close } from './icons';

type Line = { text: string; cls?: string; href?: string; art?: string };

const COMMANDS = [
  'help', 'whoami', 'neofetch', 'about', 'projects', 'open', 'clients', 'hackathons', 'experience', 'stack',
  'contact', 'hire', 'resume', 'hunt', 'leaderboard', 'achievements', 'matrix', 'theme', 'ls', 'cat', 'clear',
  'exit', 'date', 'echo', 'sudo',
];

const LOGO = ['    ___      ___ ', '   /   |    /   |', '  / /| |   / /| |', ' / ___ |  / ___ |', '/_/  |_| /_/  |_|'];

const INIT: Line[] = [
  { text: 'advay-os 2.0 — portfolio shell', cls: 'big' },
  { text: 'Type `help` to see what I can do. Try `neofetch`, `projects`, `hire` or `hunt`.', cls: 'mut' },
  { text: 'Tab autocompletes · ↑↓ history · Esc closes', cls: 'dim' },
  { text: ' ' },
];

const pad = (s: string, n: number) => (s + ' '.repeat(n)).slice(0, n);

const matrixCols = Array.from({ length: 28 }, (_, i) => ({
  text: Array.from({ length: 30 }, (_, k) => '01アイウエオカキ<>{}/$#'[(i * 7 + k * 13) % 22]).join(''),
  style: { ['--d' as string]: `${(1.6 + (i % 6) * 0.35).toFixed(2)}s`, ['--w' as string]: `-${((i * 0.37) % 2).toFixed(2)}s` },
}));

export function Terminal() {
  const { termOpen, setTermOpen, theme, setTheme, unlock, ach, hunt } = useExperience();
  const [lines, setLines] = useState<Line[]>(INIT);
  const [shown, setShown] = useState(INIT.length);
  const [value, setValue] = useState('');
  const [hist, setHist] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(0);
  const [max, setMax] = useState(false);
  const [matrix, setMatrix] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const outRef = useRef<HTMLDivElement>(null);

  // Reveal queued lines one at a time for the typing feel.
  useEffect(() => {
    if (shown >= lines.length) return;
    const t = setTimeout(() => setShown((n) => n + 1), 40);
    return () => clearTimeout(t);
  }, [shown, lines.length]);

  useEffect(() => {
    outRef.current?.scrollTo({ top: outRef.current.scrollHeight });
  }, [shown]);

  useEffect(() => {
    if (termOpen) setTimeout(() => inputRef.current?.focus(), 50);
  }, [termOpen]);

  useEffect(() => {
    if (!matrix) return;
    const t = setTimeout(() => setMatrix(false), 3500);
    return () => clearTimeout(t);
  }, [matrix]);

  const linesRef = useRef<Line[]>(INIT);
  const push = useCallback((add: Line[], clear = false) => {
    const prevLen = clear ? 0 : linesRef.current.length;
    const next = clear ? add : [...linesRef.current, ...add];
    linesRef.current = next;
    setLines(next);
    setShown((s) => Math.min(s, prevLen) + (add.length ? 1 : 0));
  }, []);

  const run = useCallback(
    (raw: string) => {
      const cmd = raw.trim();
      const out: Line[] = [{ text: `advay@portfolio:~$ ${cmd}`, cls: 'cmd' }];
      const say = (text: string, cls?: string, href?: string) => out.push({ text, cls, href });
      if (cmd) {
        setHist((h) => [...h, cmd]);
        setHistIdx(hist.length + 1);
      }
      const parts = cmd.split(/\s+/);
      const c = (parts[0] || '').toLowerCase();
      const arg = parts.slice(1).join(' ').toLowerCase();

      switch (c) {
        case '':
          break;
        case 'help':
          [
            ['whoami', 'who is this guy'], ['neofetch', 'system info, dev edition'], ['about', 'the short story'],
            ['projects', 'list live projects'], ['open <n>', 'open a project'], ['clients', 'freelance work'],
            ['hackathons', 'wins and finals'], ['experience', 'internships + community'], ['stack', 'tools I ship with'],
            ['contact', 'all the ways to reach me'], ['hire', 'the best command here'], ['resume', 'grab my CV'],
            ['hunt', 'release the bugs'], ['leaderboard', 'fastest bug hunters'], ['achievements', 'your trophies'],
            ['matrix', 'you know what this does'], ['theme <dark|light>', 'switch the theme'], ['clear', 'clear the screen'],
            ['exit', 'close the terminal'],
          ].forEach(([k, v]) => say('  ' + pad(k, 20) + v, 'mut'));
          break;
        case 'whoami':
          say(profile.name, 'acc');
          say('Full-stack developer · AI integrations · ML models');
          say('AI/ML Engineer @ Vanna Protocol · 10+ freelance projects · Techsprint GDG winner', 'mut');
          break;
        case 'neofetch': {
          unlock('neofetch');
          const info = [
            ['', 'advay@portfolio'], ['', '---------------'], ['OS', 'advay-os 2.0'], ['Role', 'Full-stack · AI · ML'],
            ['Now', 'AI/ML Engineer @ Vanna Protocol'], ['Wins', 'Techsprint GDG #1 · 3× finalist'], ['Shipped', '10+ freelance projects'],
            ['Community', 'TechMasters 500+ · GSA lead'], ['Stack', 'Next.js · Node · Mongo · Postgres'], ['Uptime', 'always shipping'],
          ];
          // Narrow screens (phones) get the info without the ASCII logo, so lines don't wrap.
          const narrow = typeof window !== 'undefined' && window.innerWidth < 640;
          info.forEach(([k, v], i) =>
            out.push(narrow ? { text: (k ? pad(k + ':', 11) : '') + v } : { art: pad(LOGO[i] ?? '', 21), text: (k ? pad(k + ':', 11) : '') + v }),
          );
          break;
        }
        case 'about':
          say(profile.statement);
          say("I don't debug — I hunt bugs and leave none alive.", 'mut');
          break;
        case 'projects':
          projects.forEach((p, i) => say(`  [${i + 1}] ${pad(p.name, 14)} ${p.desc}`));
          say('Type `open 1` … `open ' + projects.length + '` to visit one.', 'mut');
          break;
        case 'open': {
          const n = parseInt(arg, 10);
          if (n >= 1 && n <= projects.length) {
            say(`→ ${projects[n - 1].name} is live. Click to open:`, 'acc');
            say(projects[n - 1].url, undefined, projects[n - 1].url);
          } else say(`usage: open <1-${projects.length}>`, 'mut');
          break;
        }
        case 'clients':
        case 'freelance':
          clients.forEach((cl, i) => say(`  [${i + 1}] ${cl.name} — ${cl.brief}`));
          say('Want to be next? Type `hire`.', 'mut');
          break;
        case 'hackathons':
          say(`  ${pad(hackathons.winner.rank, 7)} ${pad(hackathons.winner.event, 16)} — ${hackathons.winner.label}`, 'acc');
          hackathons.others.forEach((h) => say(`  ${pad('Top ' + h.top, 7)} ${h.event}`));
          say(`  ${pad('Ran it', 7)} ${pad(hackathons.organised, 16)} — Organiser`, 'mut');
          break;
        case 'experience':
          say('Internships', 'acc');
          internships.forEach((x) => say(`  ${pad(x.company, 16)} ${pad(x.role, 20)} ${x.when}`));
          say('Community', 'acc');
          say('  TechMasters — 500+ developers · GSA — Mentor & Tech Lead');
          break;
        case 'stack':
          toolGroups.forEach((g) => say(`${pad(g.title.toLowerCase(), 10)}${g.tools.map((t) => t.name).join(' · ')}`));
          break;
        case 'contact':
          say(`email     ${profile.email}`, undefined, `mailto:${profile.email}`);
          socials.forEach((s) => say(`${pad(s.label.toLowerCase(), 10)}${s.href.replace(/^https?:\/\//, '')}`, undefined, s.href));
          break;
        case 'hire':
        case 'hire-me':
          unlock('hire');
          say('Excellent decision. Booting offer letter…', 'acc');
          say(`→ Email me: ${profile.email}`, undefined, `mailto:${profile.email}`);
          say('→ Or LinkedIn', undefined, socials.find((s) => s.label === 'LinkedIn')?.href);
          break;
        case 'resume':
        case 'cv':
          if (profile.resume.startsWith('http')) say('→ Resume', 'acc', profile.resume);
          else say(`→ Resume: ${profile.resume}`, 'acc');
          break;
        case 'hunt':
          say(`Releasing ${BUG_COUNT} bugs… close this window and squash them.`, 'acc');
          hunt.start();
          break;
        case 'leaderboard':
        case 'top':
          say('Fetching the fastest bug hunters…', 'mut');
          fetchTop().then(({ top, error }) => {
            const rows: Line[] = [];
            if (error) rows.push({ text: error, cls: 'mut' });
            else if (!top.length) rows.push({ text: 'No runs yet. Type `hunt` and be the first.', cls: 'mut' });
            else top.forEach((s, i) => rows.push({ text: `  ${pad('#' + (i + 1), 5)}${pad(s.name, 22)}${fmt(s.ms)}`, cls: i === 0 ? 'acc' : undefined }));
            rows.push({ text: ' ' });
            push(rows);
          });
          break;
        case 'achievements':
        case 'trophies':
          achievements.forEach((a) => say(ach[a.k] ? `  [x] ${a.name} — ${a.desc}` : `  [ ] ??? — ${a.hint}`, ach[a.k] ? 'acc' : 'mut'));
          say(`${Object.keys(ach).length}/${achievements.length} unlocked`, 'mut');
          break;
        case 'matrix':
          unlock('matrix');
          say('Wake up, recruiter…', 'acc');
          setMatrix(true);
          break;
        case 'theme':
          if (arg === 'dark' || arg === 'light') {
            setTheme(arg);
            say(`theme set to ${arg}`, 'acc');
          } else say('usage: theme <dark|light>', 'mut');
          break;
        case 'ls':
          say('about.txt   projects/   clients/   hackathons.log   stack.json   contact.md');
          break;
        case 'cat': {
          const map: Record<string, string> = { 'about.txt': 'about', 'hackathons.log': 'hackathons', 'stack.json': 'stack', 'contact.md': 'contact' };
          if (map[arg]) return run(map[arg]);
          say(`cat: ${arg || '?'}: no such file. Try \`ls\`.`, 'mut');
          break;
        }
        case 'sudo':
          unlock('sudo');
          say('Nice try. Permission denied.', 'acc');
          say('But you can run `hire` without sudo.', 'mut');
          break;
        case 'rm':
          say('Deleting bugs is my job. Try `hunt`.', 'acc');
          break;
        case 'date':
          say(new Date().toString());
          break;
        case 'echo':
          say(raw.trim().slice(5));
          break;
        case 'clear':
          push([], true);
          setValue('');
          return;
        case 'exit':
          setTermOpen(false);
          break;
        default:
          say(`command not found: ${c} — type \`help\``, 'mut');
      }
      out.push({ text: ' ' });
      push(out);
      setValue('');
    },
    [ach, hist.length, hunt, push, setTermOpen, setTheme, unlock],
  );

  function onKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault();
      run(value);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setTermOpen(false);
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const v = value.trim().toLowerCase();
      if (!v) return;
      const m = COMMANDS.filter((c) => c.startsWith(v));
      if (m.length === 1) setValue(m[0] + ' ');
      else if (m.length > 1) push([{ text: m.join('   '), cls: 'mut' }]);
    } else if (e.key === 'ArrowUp' && hist.length) {
      e.preventDefault();
      const k = Math.max(0, histIdx - 1);
      setHistIdx(k);
      setValue(hist[k] ?? '');
    } else if (e.key === 'ArrowDown' && hist.length) {
      e.preventDefault();
      const k = Math.min(hist.length, histIdx + 1);
      setHistIdx(k);
      setValue(hist[k] ?? '');
    }
  }

  if (!termOpen) return null;
  const chips = ['help', 'neofetch', 'projects', 'clients', 'leaderboard', 'achievements', 'hire', 'hunt', 'matrix', theme === 'dark' ? 'theme light' : 'theme dark'];

  return (
    <div className="tov" role="dialog" aria-modal="true" aria-label="Portfolio terminal">
      <button type="button" className="modal-bg" aria-label="Close terminal" onClick={() => setTermOpen(false)} />
      <div className={max ? 'twin max' : 'twin'}>
        <div className="tbar">
          <span className="tdots">
            <button type="button" aria-label="Close terminal" onClick={() => setTermOpen(false)} style={{ background: '#ff5f57' }} />
            <button type="button" aria-label="Clear terminal" onClick={() => push([], true)} style={{ background: '#febc2e' }} />
            <button type="button" aria-label={max ? 'Restore terminal size' : 'Maximise terminal'} onClick={() => setMax((m) => !m)} style={{ background: '#28c840' }} />
          </span>
          <span style={{ marginLeft: 10, fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: '#a19e97' }}>advay@portfolio — zsh</span>
          <button type="button" className="tclose" aria-label="Close terminal" onClick={() => setTermOpen(false)}><Close size={14} /></button>
        </div>
        <div className="tout" ref={outRef} aria-live="polite">
          {matrix ? (
            <div className="matrix" aria-hidden>
              {matrixCols.map((m, i) => <span key={i} style={m.style}>{m.text}</span>)}
            </div>
          ) : null}
          {lines.slice(0, shown).map((l, i) => (
            <div key={i} className={`tl ${l.cls ?? ''}`}>
              {l.art ? <span className="art">{l.art}</span> : null}
              {l.href ? <a href={l.href} target={l.href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer">{l.text}</a> : l.text}
            </div>
          ))}
          {shown < lines.length ? <div className="tl"><span className="tcur" /></div> : null}
        </div>
        <label className="tin">
          <span style={{ color: '#ff6a36', whiteSpace: 'nowrap' }}>advay@portfolio:~$</span>
          <input
            ref={inputRef}
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKey}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="send"
            aria-label="Type a command"
          />
        </label>
        <div className="tchips" aria-label="Suggested commands">
          {chips.map((c) => <button key={c} type="button" onClick={() => run(c)}>{c}</button>)}
        </div>
        <div className="tstatus">
          <span><b>●</b> main</span>
          <span>zsh</span>
          <span>theme {theme}</span>
          <span>bugs {hunt.alive}/{BUG_COUNT}</span>
          <span className="hint" style={{ marginLeft: 'auto' }}>Tab autocomplete · ↑↓ history · Esc close</span>
        </div>
      </div>
    </div>
  );
}
