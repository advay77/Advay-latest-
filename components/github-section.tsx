// "Live from GitHub": contribution heatmap, headline numbers, languages and the
// most recently pushed repos. Server component; data comes from lib/github.ts.

import { getGitHub, GITHUB_USER, type Day } from '@/lib/github';
import { ArrowUpRight, Star } from './icons';

const LANG_COLOURS = ['var(--accent)', 'var(--text)', 'var(--muted)', 'var(--dim)', 'var(--line)'];

function ago(iso: string) {
  const d = (Date.now() - new Date(iso).getTime()) / 86400000;
  if (d < 1) return 'today';
  if (d < 2) return 'yesterday';
  if (d < 30) return `${Math.floor(d)}d ago`;
  if (d < 365) return `${Math.floor(d / 30)}mo ago`;
  return `${Math.floor(d / 365)}y ago`;
}

function Heatmap({ days }: { days: Day[] }) {
  // Pad the front so each column is one Sunday-to-Saturday week, like github.com.
  const first = days.length ? new Date(days[0].date + 'T00:00:00Z').getUTCDay() : 0;
  const cells: (Day | null)[] = [...Array.from({ length: first }, () => null), ...days];
  return (
    <div className="gh-scroll">
      <div className="gh-grid" role="img" aria-label={`Contribution calendar for the last year`}>
        {cells.map((d, i) => (d ? <span key={i} className={`gh-cell l${d.level}`} title={d.date} /> : <span key={i} className="gh-cell pad" />))}
      </div>
    </div>
  );
}

export async function GitHubSection() {
  const gh = await getGitHub();
  const profile = gh?.profileUrl ?? `https://github.com/${GITHUB_USER}`;

  return (
    <section id="github" className="wrap section" style={{ paddingTop: 0 }}>
      <div className="mono label rv">
        <span className="num">( &lt;/&gt; )</span>
        <span className="line" />
        <span>Live from GitHub</span>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 20, margin: '36px 0' }}>
        <h2 className="disp rv" style={{ margin: 0, fontSize: 'clamp(40px, 9vw, 140px)' }}>Still <span className="outline">shipping</span></h2>
        <a className="btn btn-solid mono rv" href={profile} target="_blank" rel="noopener noreferrer" style={{ fontSize: 12 }}>
          github.com/{GITHUB_USER} <ArrowUpRight size={16} />
        </a>
      </div>

      {!gh ? (
        <div className="gh-card rv">
          <p style={{ margin: 0 }} className="muted">GitHub is taking a breather — see everything on the profile directly.</p>
        </div>
      ) : (
        <>
          <div className="gh-stats">
            {[
              { label: 'Contributions · last year', value: gh.contributions },
              { label: 'Public repos', value: gh.publicRepos },
              { label: 'Stars earned', value: gh.stars },
              { label: 'Followers', value: gh.followers },
            ]
              .filter((s) => s.value !== null)
              .map((s) => (
                <div key={s.label} className="stat gh-stat rv">
                  <span className="mono muted">{s.label}</span>
                  <span className="disp gh-num">{(s.value as number).toLocaleString('en-IN')}</span>
                </div>
              ))}
          </div>

          {gh.days.length ? (
            <div className="gh-card rv" style={{ marginTop: 16 }}>
              <div className="gh-head">
                <span className="mono muted">Contribution graph</span>
                <span className="mono muted gh-legend" aria-hidden>
                  Less {[0, 1, 2, 3, 4].map((l) => <span key={l} className={`gh-cell l${l}`} />)} More
                </span>
              </div>
              <Heatmap days={gh.days} />
            </div>
          ) : null}

          <div className="gh-split">
            {gh.languages.length ? (
              <div className="gh-card rv">
                <span className="mono muted">Languages across repos</span>
                <div className="gh-bar" aria-hidden>
                  {gh.languages.map((l, i) => <span key={l.name} style={{ width: `${l.share * 100}%`, background: LANG_COLOURS[i] }} />)}
                </div>
                <ul className="gh-langs">
                  {gh.languages.map((l, i) => (
                    <li key={l.name}>
                      <span className="gh-dot" style={{ background: LANG_COLOURS[i] }} />
                      <span>{l.name}</span>
                      <span className="mono muted">{Math.round(l.share * 100)}%</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {gh.recent.length ? (
              <div className="gh-card rv">
                <span className="mono muted">Recently pushed</span>
                <ul className="gh-repos">
                  {gh.recent.map((r) => (
                    <li key={r.name}>
                      <a href={r.url} target="_blank" rel="noopener noreferrer" data-cursor="Repo ↗">
                        <span style={{ minWidth: 0 }}>
                          <strong>{r.name}</strong>
                          {r.description ? <span className="muted gh-desc">{r.description}</span> : null}
                        </span>
                        <span className="mono muted gh-meta">
                          {r.language ? <span>{r.language}</span> : null}
                          {r.stars ? <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><Star size={12} /> {r.stars}</span> : null}
                          <span>{ago(r.pushedAt)}</span>
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
          <p className="mono muted" style={{ margin: '18px 0 0', fontSize: 11 }}>Pulled from GitHub automatically · refreshes every 6 hours</p>
        </>
      )}
    </section>
  );
}
