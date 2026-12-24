// Page sections. These are server components: plain markup and classes, no
// client JavaScript of their own. Motion comes from CSS plus ScrollFX, and the
// few interactive controls are small client components from ./controls.

import {
  clientStats,
  clients,
  community,
  focus,
  hackathons,
  internships,
  marqueeA,
  marqueeB,
  processSteps,
  profile,
  projects,
  socials,
  stats,
  testimonials,
} from '@/lib/content';
import { logoRow, toolGroups } from '@/lib/icons';
import { AchButton, ActionButton, MenuButton, ThemeButton } from './controls';
import { ContactForm } from './contact-form';
import { ArrowDown, ArrowRight, ArrowUpRight, Code, Flag, Globe, Quote, Sparkle, Star, Trophy } from './icons';

const navItems = [
  { href: '#about', n: '01', label: 'About' },
  { href: '#focus', n: '02', label: 'Focus' },
  { href: '#work', n: '03', label: 'Work' },
  { href: '#clients', n: '04', label: 'Clients' },
  { href: '#journey', n: '05', label: 'Journey' },
  { href: '#contact', n: '06', label: 'Contact' },
];

function Label({ n, children }: { n: string; children: React.ReactNode }) {
  return (
    <div className="mono label rv">
      <span className="num">( {n} )</span>
      <span className="line" />
      <span data-scramble="">{children}</span>
    </div>
  );
}

const Letters = ({ word, from }: { word: string; from: number }) => (
  <>
    {word.split('').map((ch, i) => (
      <span key={i} className="lt" style={{ ['--i' as string]: from + i }}>
        {ch}
      </span>
    ))}
  </>
);

export function Preloader() {
  return (
    <div aria-hidden>
      <div className="cur top">
        <div className="wrap cur-row">
          <span className="mask"><span className="pre-word disp">{profile.first}</span></span>
          <span className="mono" style={{ paddingBottom: 18 }}>Portfolio ©2026</span>
        </div>
      </div>
      <div className="cur bot">
        <div className="wrap cur-row">
          <span className="mono" style={{ paddingTop: 18 }}>Compiling bugs into features…</span>
          <span className="mask"><span className="pre-word disp">{profile.last}</span></span>
        </div>
      </div>
    </div>
  );
}

export function Rails() {
  return (
    <>
      <div className="rail l mono" aria-hidden>
        <span>{profile.name}</span>
        <span style={{ width: 1, height: 60, background: 'var(--line)' }} />
        <span>Portfolio 2026</span>
      </div>
      <nav className="rail r mono" aria-label="Social links">
        {socials.slice(0, 4).map((s) => (
          <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a>
        ))}
      </nav>
    </>
  );
}

export function Nav() {
  return (
    <header className="nav" id="site-nav">
      <div className="wrap nav-in">
        <a className="logo" href="#top" aria-label="Advay Anand — back to top">ADVAY<span className="accent">.</span><span className="logo-tld">DEV</span></a>
        <nav aria-label="Main" className="mono nav-links">
          {navItems.map((i) => (
            <a key={i.href} className="nl" href={i.href}>
              <span>{i.n} — {i.label}</span>
              <span className="alt" aria-hidden>{i.n} — {i.label}</span>
            </a>
          ))}
        </nav>
        <div className="nav-tools">
          <span className="mono status hide-lg"><span className="pulse" />Open to work</span>
          <ActionButton action="terminal" className="pill-btn mono hide-md" style={{ fontSize: 11 }}>
            <span className="accent-text">&gt;_</span> Terminal <kbd>Ctrl K</kbd>
          </ActionButton>
          <AchButton />
          <ThemeButton />
          <a className="btn btn-accent btn-sm mono hide-md" href="#contact" data-action="hire" style={{ fontSize: 12 }}>Hire me</a>
          <MenuButton />
        </div>
      </div>
      <nav id="mobile-menu" className="mobile-menu" aria-label="Mobile">
        {navItems.map((i) => (
          <a key={i.href} href={i.href} data-close-menu="">
            {i.label}
            <span className="mono accent-text">{i.n}</span>
          </a>
        ))}
        <a href="#contact" data-action="hire" data-close-menu="">Hire me <span className="mono accent-text">→</span></a>
      </nav>
    </header>
  );
}

export function Hero() {
  return (
    <section className="wrap hero" id="top" aria-label="Introduction">

      <h1 className="disp hero-name">
        <span className="sr-only">{profile.name}</span>
        <span className="mask" aria-hidden><Letters word={profile.first.toUpperCase()} from={0} /></span>
        <span className="mask outline" aria-hidden><Letters word={profile.last.toUpperCase()} from={5} /></span>
      </h1>

      <div className="orbit fade" aria-hidden>
        <div className="orbit-in">
          <div className="ring" style={{ inset: 0 }} />
          <div className="ring" style={{ inset: 60, borderStyle: 'dashed' }} />
          <div className="ring" style={{ inset: 130 }} />
          <div className="orb1">
            <span className="counter1 mono chip-o" style={{ left: '50%', top: -16, marginLeft: -46, width: 92, background: 'var(--text)', color: 'var(--bg)', borderColor: 'var(--text)' }}>React</span>
            <span className="counter1 mono chip-o" style={{ left: '50%', bottom: -16, marginLeft: -46, width: 92 }}>Node.js</span>
            <span className="counter1 mono chip-o" style={{ top: '50%', left: -40, marginTop: -16, width: 80, background: 'var(--accent)', color: 'var(--on-accent)', borderColor: 'var(--accent)' }}>AI</span>
            <span className="counter1 mono chip-o" style={{ top: '50%', right: -46, marginTop: -16, width: 92 }}>Next.js</span>
          </div>
          <div className="orb2">
            <span className="counter2 mono chip-o" style={{ left: '50%', top: -15, marginLeft: -42, width: 84, fontSize: 10 }}>MongoDB</span>
            <span className="counter2 mono chip-o" style={{ left: '50%', bottom: -15, marginLeft: -42, width: 84, fontSize: 10 }}>AWS</span>
          </div>
          <div className="core"><Code /></div>
        </div>
      </div>

      <div className="hero-row">
        <p className="fade hero-lede">
          I build{' '}
          <span className="ticker" aria-hidden>
            <span className="ticker-track">
              {[...profile.roles, profile.roles[0]].map((r, i) => <span key={i}>{r}</span>)}
            </span>
          </span>
          <span className="sr-only">{profile.roles.join(', ')}</span>
          <br />
          and hunt bugs until none are left alive.
        </p>
        <div className="fade hero-cta">
          <a className="btn btn-accent mono" href="#work" style={{ minHeight: 58, fontSize: 13 }}>See the work <ArrowDown /></a>
          <a className="btn btn-solid mono" href="#contact" style={{ minHeight: 58, fontSize: 13 }}>Let&apos;s talk</a>
        </div>
      </div>
      <p className="mono fade hero-hint">
        <span className="pulse" />
        Psst — 8 bugs are loose on this page. Squash them all and get on the leaderboard, or
        <ActionButton action="terminal" className="link-btn">open the terminal</ActionButton>
        and type help.
      </p>
    </section>
  );
}

export function Bands() {
  const a = [...marqueeA, ...marqueeA];
  const b = [...marqueeB, ...marqueeB];
  return (
    <section className="band" aria-label="Tech stack">
      <div className="band-a">
        <div className="marquee">
          {a.map((m, i) => (
            <span key={i} className="disp mq-item" aria-hidden={i >= marqueeA.length}>
              {m}
              <Sparkle />
            </span>
          ))}
        </div>
      </div>
      <div className="band-b" aria-hidden>
        <div className="marquee rev">
          {b.map((m, i) => (
            <span key={i} className="disp outline mq-item" style={{ paddingRight: 48 }}>{m}</span>
          ))}
        </div>
      </div>
    </section>
  );
}

export function About() {
  return (
    <section id="about" className="wrap section">
      <Label n="01">About</Label>
      <p className="statement"><span className="sfill">{profile.statement}</span></p>
      <div className="grid-auto">
        {stats.map((s) => (
          <div key={s.label} className="stat rv">
            <span className="mono muted">{s.label}</span>
            <span className="disp stat-num">
              <span data-count={s.value}>{s.value}</span>
              <span className="accent">{s.suffix}</span>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Focus() {
  return (
    <section id="focus" className="wrap" style={{ paddingBottom: 'clamp(80px, 10vw, 140px)' }}>
      <div style={{ marginBottom: 40 }}><Label n="02">What I do — hover to open</Label></div>
      <div className="panels rv">
        {focus.map((f, i) => (
          <div key={f.title.join(' ')} className="panel" style={{ ['--len' as string]: Math.max(...f.title.map((w) => w.length)) }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span className="mono muted">Focus</span>
              <span className="disp pnum">0{i + 1}</span>
            </div>
            <div>
              <h3 className="disp">{f.title[0]}<br />{f.title[1]}</h3>
              <p className="pdesc">{f.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Work() {
  return (
    <section id="work" className="hsec" data-hscroll="">
      <div className="hsticky">
        <div className="wrap whead">
          <div>
            <div className="mono accent-text">( 03 ) Selected work</div>
            <h2 className="disp">Mission <span className="outline">log</span></h2>
          </div>
          <span className="mono muted" style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
            <span className="hint-desktop">Scroll down — cards slide sideways</span><span className="hint-touch">Swipe to see more</span> <ArrowRight />
          </span>
        </div>
        <div className="htrack">
          {projects.map((p, i) => (
            <a key={p.name} className="card" href={p.url} target="_blank" rel="noopener noreferrer" data-cursor="View ↗">
              <div className={`cover cv${i % 6}`}>
                <div className="pat" aria-hidden />
                <span className="disp ini outline" aria-hidden>{p.ini}</span>
                <span className="mono tag">{p.tag}</span>
                <span className="go"><ArrowUpRight size={22} /></span>
              </div>
              <div style={{ padding: '0 6px 6px' }}>
                <div style={{ minWidth: 0 }}>
                  <div className="mono accent-text">{String(i + 1).padStart(3, '0')}</div>
                  <h3 className="disp">{p.name}</h3>
                  <p style={{ margin: '0 0 10px' }} className="muted">{p.desc}</p>
                  <div className="mono muted cstack" style={{ fontSize: 11 }}>{p.stack}</div>
                </div>
              </div>
            </a>
          ))}
          <a className="card card-more" href="https://github.com/advay77" target="_blank" rel="noopener noreferrer" data-cursor="GitHub ↗">
            <span className="mono">More on GitHub</span>
            <span className="disp">All<br />repos<br />↗</span>
          </a>
        </div>
      </div>
    </section>
  );
}

export function Clients() {
  // The marquee scrolls by half its width, so each half must be wider than the screen:
  // repeat a short list until a half holds at least six cards.
  const half = Array.from({ length: Math.ceil(6 / testimonials.length) }, () => testimonials).flat();
  const loop = [...half, ...half];
  return (
    <section id="clients" className="section" style={{ overflow: 'hidden' }}>
      <div className="wrap">
        <Label n="04">Freelance</Label>
        <div className="fl-head">
          <h2 className="disp rv" style={{ margin: 0, fontSize: 'clamp(40px, 11vw, 140px)' }}>Client <span className="outline">work</span></h2>
          <div className="fl-stats rv">
            <div>
              <div className="disp" style={{ fontSize: 'clamp(46px, 5vw, 72px)', lineHeight: 0.9 }}>{clientStats.delivered.replace('+', '')}<span className="accent">+</span></div>
              <div className="mono muted" style={{ marginTop: 6 }}>Projects delivered</div>
            </div>
            <div>
              <div className="disp" style={{ fontSize: 'clamp(46px, 5vw, 72px)', lineHeight: 0.9 }}>{clientStats.industries}</div>
              <div className="mono muted" style={{ marginTop: 6 }}>Industries</div>
            </div>
            <a className="btn btn-accent mono" href={`mailto:${profile.email}`} data-action="hire" style={{ fontSize: 12 }}>Start a project →</a>
          </div>
        </div>
        <div className="fl-grid">
          {clients.map((c, i) => (
            <a key={i} className="fcard rv" href={c.url} {...(c.url.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})} data-cursor="View ↗">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                <span className="fini">{c.ini}</span>
                <span className="farrow"><ArrowUpRight /></span>
              </div>
              {c.country ? (
                <span className="intl mono"><Globe /> International · {c.country}</span>
              ) : null}
              <span className="mono accent-text">{c.industry}</span>
              <h3 className="disp fname">{c.name}</h3>
              <p className="muted" style={{ margin: 0, fontSize: 15, flexGrow: 1 }}>{c.brief}</p>
              {c.tags?.length ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {c.tags.map((tg, k) => <span key={k} className="fchip">{tg}</span>)}
                </div>
              ) : null}
              {c.highlight ? (
                <div className="fhl">
                  <span className="disp">{c.highlight.value}</span>
                  <span className="mono">{c.highlight.label}</span>
                </div>
              ) : null}
              {c.result ? (
                <div className="fresult"><span className="mono" style={{ fontSize: 11 }}>Result</span><strong style={{ fontWeight: 600 }}>{c.result}</strong></div>
              ) : null}
              <div className="fresult"><span className="mono" style={{ fontSize: 11 }}>Live</span><span className="mono furl">{c.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}</span></div>
            </a>
          ))}
        </div>
      </div>

      <div style={{ marginTop: 'clamp(64px, 8vw, 96px)' }}>
        <div className="wrap" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 20, marginBottom: 32 }}>
          <h3 className="disp rv" style={{ margin: 0, fontSize: 'clamp(36px, 8vw, 88px)' }}>Kind <span className="outline">words</span></h3>
          <span className="mono muted rv">From clients · hover to pause</span>
        </div>
        <div className="tband" tabIndex={0} aria-label="Client testimonials">
          <div className="tmarq">
            {loop.map((q, i) => (
              <figure key={i} className="tcard" aria-hidden={i >= testimonials.length}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Quote />
                  <span className="accent" style={{ display: 'inline-flex', gap: 3 }} aria-label="5 out of 5">
                    {Array.from({ length: 5 }, (_, k) => <Star key={k} size={16} />)}
                  </span>
                </div>
                <blockquote>{q.quote}</blockquote>
                <figcaption>
                  <span className="avatar">{q.ini}</span>
                  <span style={{ display: 'flex', flexDirection: 'column' }}>
                    <strong style={{ fontWeight: 600 }}>{q.name}</strong>
                    <span className="mono muted" style={{ fontSize: 11 }}>{q.role}</span>
                    {q.country ? (
                      <span className="intl mono" style={{ marginTop: 8 }}><Globe /> International · {q.country}</span>
                    ) : null}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const stepArt = [
  // Discover: a lens sweeping
  <svg key="d" viewBox="0 0 80 80" aria-hidden><g className="sa-lens"><circle cx="34" cy="34" r="18" fill="none" stroke="currentColor" strokeWidth="5" /><path d="M47 47l14 14" stroke="currentColor" strokeWidth="6" strokeLinecap="round" /></g></svg>,
  // Design: screens stacking
  <svg key="s" viewBox="0 0 80 80" aria-hidden><rect className="sa-s1" x="12" y="14" width="44" height="30" rx="5" fill="none" stroke="currentColor" strokeWidth="4" /><rect className="sa-s2" x="24" y="34" width="44" height="30" rx="5" fill="var(--accent)" /></svg>,
  // Build: brackets with a blinking caret
  <svg key="b" viewBox="0 0 80 80" aria-hidden><path d="M28 22L12 40l16 18M52 22l16 18-16 18" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /><rect className="sa-caret" x="37" y="28" width="6" height="24" fill="var(--accent)" /></svg>,
  // Launch: an arrow lifting off
  <svg key="l" viewBox="0 0 80 80" aria-hidden><g className="sa-up"><path d="M40 12l16 22H46v22H34V34H24z" fill="var(--accent)" /></g><path d="M22 68h36" stroke="currentColor" strokeWidth="5" strokeLinecap="round" /></svg>,
];

export function Process() {
  return (
    <section id="process" className="wrap section">
      <Label n="⁂">Process</Label>
      <div className="proc-head">
        <h2 className="disp rv">How a project <span className="outline">runs</span></h2>
        <p className="muted rv">From the first call to the day it goes live, four steps and no surprises.</p>
      </div>
      <div className="proc" data-draw="">
        <div className="proc-line" aria-hidden><span /></div>
        <ol>
          {processSteps.map((st, i) => (
            <li key={st.title} className="step rv" style={{ ['--d' as string]: `${i * 0.12}s` }}>
              <div className="step-top">
                <span className="step-dot" aria-hidden />
                <span className="mono accent-text">Step {i + 1}</span>
              </div>
              <div className="step-art">{stepArt[i]}</div>
              <h3 className="disp">{st.title}</h3>
              <p className="muted">{st.desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Journey() {
  return (
    <section id="journey" className="wrap section">
      <Label n="05">Journey</Label>
      <h2 className="disp rv" style={{ margin: '40px 0 56px', fontSize: 'clamp(38px, 10.5vw, 150px)' }}>The <span className="outline">journey</span></h2>
      <div className="journey-grid">
        <div className="jcard rv">
          <div className="jcard-head">
            <h3 className="disp">Internships</h3>
            <span className="mono muted">0{internships.length} companies</span>
          </div>
          <div className="timeline" data-draw="">
            <div className="tl-track" aria-hidden />
            <div className="tl-fill" aria-hidden />
            <ol>
              {internships.map((x) => (
                <li key={x.company}>
                  <span className={x.current ? 'tl-dot now pulse' : 'tl-dot'} aria-hidden />
                  <div className="tl-row">
                    <span className="tl-name">{x.company}</span>
                    {x.current ? <span className="mono now-badge">{x.when}</span> : <span className="mono muted" style={{ fontSize: 11 }}>{x.when}</span>}
                  </div>
                  <div className="mono muted" style={{ marginTop: 6 }}>{x.role}</div>
                  {x.work ? <p className="tl-work">{x.work}</p> : null}
                </li>
              ))}
            </ol>
          </div>
          <div className="chips">
            {community.map((c) => (
              <span key={c.name} className="soft-chip"><strong style={{ fontWeight: 600 }}>{c.name}</strong> <span className="muted">· {c.note}</span></span>
            ))}
          </div>
        </div>

        <div className="jcard rv" style={{ gap: 16, overflow: 'hidden' }}>
          <div className="jcard-head">
            <h3 className="disp">Hackathons</h3>
            <span className="mono muted">3× finalist · 5+</span>
          </div>
          <p className="mono muted" style={{ margin: 0 }}>One win, three finals, one hackathon run</p>
          <div className="hk hk-win">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
              <span className="mono">{hackathons.winner.event}</span>
              <span className="trophy"><Trophy size={44} /></span>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
              <span className="disp" style={{ fontSize: 'clamp(80px, 8vw, 128px)', lineHeight: 0.82 }}>{hackathons.winner.rank}</span>
              <span className="disp" style={{ fontSize: 'clamp(26px, 2.4vw, 38px)', lineHeight: 0.95 }}>{hackathons.winner.label}</span>
            </div>
          </div>
          <div className="hk-grid">
            {hackathons.others.map((h) => (
              <div key={h.event} className="hk">
                <span className="mono muted">{h.event}</span>
                <span style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                  <span className="mono accent-text">Top</span>
                  <span className="disp hk-num">{h.top}</span>
                </span>
                <span className="mono" style={{ fontSize: 11 }}>Finalist</span>
              </div>
            ))}
            <div className="hk" style={{ border: '1.5px dashed var(--accent)' }}>
              <span className="mono accent-text">{hackathons.organised}</span>
              <span className="accent-text"><Flag /></span>
              <span className="disp hk-org">Organiser</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Stack() {
  return (
    <section id="stack" className="section" style={{ paddingTop: 0, overflow: 'hidden' }}>
      <div className="wrap">
        <Label n="⁂">Arsenal</Label>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 20, margin: '36px 0' }}>
          <h2 className="disp rv" style={{ margin: 0, fontSize: 'clamp(40px, 9vw, 140px)' }}>Tools I <span className="outline">ship</span> with</h2>
          <p className="muted rv" style={{ margin: 0, maxWidth: 360 }}>The stack behind every project on this page — hover a tool.</p>
        </div>
        <div className="cats">
          {toolGroups.map((g) => (
            <div key={g.code} className="cat rv">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0 }}>
                <div style={{ display: 'flex', gap: 14, alignItems: 'baseline' }}>
                  <span className="mono accent-text">{g.code}</span>
                  <span className="mono muted">{String(g.tools.length).padStart(2, '0')} tools</span>
                </div>
                <h3 className="disp">{g.title}</h3>
              </div>
              <div className="tools">
                {g.tools.map((t) => (
                  <span key={t.name} className="tool">
                    {t.icon ? (
                      <svg viewBox="0 0 24 24" width={34} height={34} fill="currentColor" aria-hidden><path d={t.icon} /></svg>
                    ) : (
                      <svg viewBox="0 0 24 24" width={34} height={34} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={t.stroke} /></svg>
                    )}
                    <span>{t.name}</span>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="iconband" aria-hidden>
        <div className="iconrow">
          {[...logoRow, ...logoRow].map((d, i) => (
            <span key={i}><svg viewBox="0 0 24 24" width={52} height={52} fill="currentColor"><path d={d} /></svg></span>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Contact() {
  const line = "Let's work together —";
  return (
    <section id="contact" className="contact">
      <div className="contact-card">
        <div className="wrap">
          <div className="mono" style={{ display: 'flex', flexWrap: 'wrap', gap: '10px 24px', justifyContent: 'space-between' }}>
            <span>( 06 ) Contact</span>
            <span>Freelance · Full-time · Hackathon teams</span>
          </div>
        </div>
        <a className="contact-big" href={`mailto:${profile.email}`} data-action="hire" data-cursor="Say hi" aria-label={`Email ${profile.name}`}>
          <span className="marquee" aria-hidden>
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className={i % 2 ? 'disp hollow' : 'disp'}>{line}</span>
            ))}
          </span>
        </a>
        <div className="wrap contact-grid">
          <div className="contact-side">
            <p className="contact-lede">Got a product, a startup or a hackathon team that needs a builder? Let&apos;s make it real.</p>
            <a className="btn btn-ink mono contact-mail" href={`mailto:${profile.email}`} data-action="hire">{profile.email} →</a>
            <div className="mono" style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {socials.map((s) => (
                <a key={s.label} className="btn on-accent-btn" href={s.href} target="_blank" rel="noopener noreferrer" style={{ minHeight: 48, padding: '0 18px' }}>{s.label}</a>
              ))}
            </div>
          </div>
          <ContactForm />
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer>
      <div className="wrap mono footer-row">
        <span>© 2026 {profile.name}</span>
        <span>“{profile.quote}”</span>
        <a href="#top">Back to top ↑</a>
      </div>
    </footer>
  );
}

