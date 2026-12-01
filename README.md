# Advay Anand — portfolio

Personal portfolio built with **Next.js 16** (App Router, React 19, TypeScript).
Dark and light themes, scroll-driven motion, a working terminal, achievements and
**Bug Hunt** — a mini-game with a shared, cheat-resistant leaderboard.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (type-checks)
```

Locally the leaderboard works without any setup (scores are kept in memory and
reset when the server restarts).

## Edit the content

All text lives in **`lib/content.ts`** — projects, client work, testimonials,
internships, hackathons, socials, email. Anything in `[square brackets]` is a
placeholder waiting for real information:

- `[YOUR EMAIL]`, `[YOUR RESUME LINK]`
- internship roles and years
- client projects 2–4, Edunex Global's result, number of industries
- testimonials (use real quotes, with the client's permission)

Tech logos are in `lib/icons.ts` (paths from [Simple Icons](https://simpleicons.org), CC0).

## Deploy on Vercel

Import the repo in Vercel, then in the project open **Storage** and click
**Connect** on any Postgres database (Neon or Supabase). That's it — the
leaderboard tables are created automatically on the first game.

Optional:
- `HUNT_SECRET` (32+ random characters) to sign game tokens. If it is not set,
  the key is derived from the database credentials, which are already secret.
- Upstash Redis works too (`KV_REST_API_URL` / `KV_REST_API_TOKEN`) if no
  Postgres is connected.

With no database at all the game still plays, but scores are not saved.

## Live GitHub section

"Still shipping" pulls contributions, repos, stars, followers, languages and
recently pushed repos for `advay77` on the server, cached for 6 hours. No setup
needed; add `GITHUB_TOKEN` (a token with no scopes) only if you ever hit
GitHub's rate limit. If GitHub is unreachable the section shows a link instead.

## Share preview

`app/opengraph-image.tsx` renders the card shown when the link is shared on
LinkedIn, X or WhatsApp.

## Contact form messages

Messages from the contact form are saved in the same database, in the
`contact_messages` table. To read them: Neon console → your project →
**Tables** → `contact_messages`, or run
`select created_at, name, email, topic, message from contact_messages order by created_at desc;`
in the SQL editor. Bots are filtered with a hidden field and a per-IP limit
(5 messages per 10 minutes).

## How the leaderboard stays honest

Anyone can play, so the browser is never trusted with the time:

- At the **first squash** the browser asks `POST /api/hunt/start` for a token.
  The token holds the server's start time and a random nonce, signed with
  `HUNT_SECRET` (HMAC-SHA256).
- After the **last squash** the player types a name and sends the token to
  `POST /api/hunt/submit`. The server measures `now − start` on its own clock.
- Each token works **once**; runs under 2.5 s or over 15 min are rejected.
- Submits and starts are **rate-limited per IP**.
- Names are 2–20 characters (letters, numbers, spaces, `. _ - '`), links and an
  obvious-abuse word list are rejected, and React escapes everything on render.
- Only the best 100 runs are stored; the board shows the top 10.

To remove an entry, open your database's SQL editor and run
`delete from hunt_scores where name = '<name>';`

## Structure

```
app/
  layout.tsx            fonts, metadata, pre-paint theme + intro script
  page.tsx              composes the sections
  globals.css           all styles (CSS variables for both themes)
  api/hunt/             start · submit · leaderboard
components/
  sections.tsx          page sections (server components)
  experience.tsx        client layer: theme, achievements, terminal, game, cursor
  bughunt.tsx           game + leaderboard UI
  terminal.tsx          the shell (Ctrl/⌘+K)
  achievements.tsx      toast + hall of fame
  scrollfx.tsx          reveals, progress bar, pinned gallery, parallax
  cursor.tsx, controls.tsx, icons.tsx
lib/
  content.ts            ← edit me
  icons.ts              tech logos
  achievements.ts       achievement list
  hunt.ts               token signing, name rules (server only)
  store.ts              Postgres / Upstash Redis / in-memory store (server only)
```

## Accessibility and motion

Every control is a real button or link with a label, focus is visible, and
`prefers-reduced-motion` turns off the intro, marquees, parallax, bugs' movement
and the custom cursor. The custom cursor only appears with a mouse.
