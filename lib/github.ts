import 'server-only';

// Live GitHub data for the portfolio, fetched on the server and cached for six
// hours (ISR), so visitors never wait on GitHub and the API limit is never hit.
// Works without a token; set GITHUB_TOKEN (no scopes needed) for a higher limit.
// Every piece fails soft: if GitHub is unreachable the section shows a link.

export const GITHUB_USER = 'advay77';
const REVALIDATE = 60 * 60 * 6;

export type Day = { date: string; level: number };
export type Repo = { name: string; description: string | null; language: string | null; stars: number; url: string; pushedAt: string };
export type GitHubData = {
  profileUrl: string;
  publicRepos: number | null;
  followers: number | null;
  stars: number | null;
  contributions: number | null;
  days: Day[];
  languages: { name: string; share: number }[];
  recent: Repo[];
};

function headers(): HeadersInit {
  const h: Record<string, string> = { 'User-Agent': 'advay-portfolio', Accept: 'application/vnd.github+json' };
  if (process.env.GITHUB_TOKEN) h.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  return h;
}

async function getJson<T>(url: string): Promise<T | null> {
  try {
    const r = await fetch(url, { headers: headers(), next: { revalidate: REVALIDATE } });
    if (!r.ok) {
      console.error(`[github] ${url} → ${r.status}`);
      return null;
    }
    return (await r.json()) as T;
  } catch (e) {
    console.error(`[github] ${url} failed:`, (e as Error).message);
    return null;
  }
}

async function getText(url: string): Promise<string | null> {
  try {
    const r = await fetch(url, { headers: { 'User-Agent': 'advay-portfolio' }, next: { revalidate: REVALIDATE } });
    if (!r.ok) {
      console.error(`[github] ${url} → ${r.status}`);
      return null;
    }
    return await r.text();
  } catch (e) {
    console.error(`[github] ${url} failed:`, (e as Error).message);
    return null;
  }
}

/** Parses the public contributions calendar (the same HTML github.com shows). */
export function parseContributions(html: string): { total: number | null; days: Day[] } {
  const days: Day[] = [];
  for (const m of html.matchAll(/<td\b[^>]*>/g)) {
    const tag = m[0];
    const date = /data-date="(\d{4}-\d{2}-\d{2})"/.exec(tag)?.[1];
    const level = /data-level="(\d)"/.exec(tag)?.[1];
    if (date && level !== undefined) days.push({ date, level: Math.min(4, Number(level)) });
  }
  days.sort((a, b) => a.date.localeCompare(b.date));
  const t = /([\d,]+)\s+contributions?\s+in the last year/i.exec(html.replace(/\s+/g, ' '));
  return { total: t ? Number(t[1].replace(/,/g, '')) : null, days };
}

type ApiUser = { public_repos?: number; followers?: number; html_url?: string };
type ApiRepo = {
  name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  html_url: string;
  pushed_at: string;
  fork: boolean;
  archived?: boolean;
};

export async function getGitHub(): Promise<GitHubData | null> {
  const [user, repos, calendar] = await Promise.all([
    getJson<ApiUser>(`https://api.github.com/users/${GITHUB_USER}`),
    getJson<ApiRepo[]>(`https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=pushed`),
    getText(`https://github.com/users/${GITHUB_USER}/contributions`),
  ]);
  if (!user && !repos && !calendar) return null;

  const own = (repos ?? []).filter((r) => !r.fork && !r.archived);
  const counts = new Map<string, number>();
  for (const r of own) if (r.language) counts.set(r.language, (counts.get(r.language) ?? 0) + 1);
  const totalLang = [...counts.values()].reduce((a, b) => a + b, 0);
  const languages = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, n]) => ({ name, share: totalLang ? n / totalLang : 0 }));

  const cal = calendar ? parseContributions(calendar) : { total: null, days: [] };

  return {
    profileUrl: user?.html_url ?? `https://github.com/${GITHUB_USER}`,
    publicRepos: user?.public_repos ?? null,
    followers: user?.followers ?? null,
    stars: repos ? own.reduce((a, r) => a + r.stargazers_count, 0) : null,
    contributions: cal.total,
    days: cal.days.slice(-371),
    languages,
    recent: own
      .filter((r) => r.name.toLowerCase() !== GITHUB_USER.toLowerCase())
      .slice(0, 4)
      .map((r) => ({ name: r.name, description: r.description, language: r.language, stars: r.stargazers_count, url: r.html_url, pushedAt: r.pushed_at })),
  };
}
