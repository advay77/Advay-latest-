<div align="center">

<img src="docs/screenshots/banner.png" alt="Advay Anand — full-stack developer building AI products that ship" width="100%" />

# Advay Anand — Portfolio

**Full-stack developer building AI products that ship.**
Hackathon winner · 10+ freelance projects · AI/ML engineer at Vanna Protocol

[![Live site](https://img.shields.io/badge/Live-proofofwork--sigma.vercel.app-ff5b23?style=for-the-badge&labelColor=0b0b0c)](https://proofofwork-sigma.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-16-f1eee7?style=for-the-badge&logo=nextdotjs&logoColor=0b0b0c&labelColor=f1eee7)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-0b0b0c?style=for-the-badge&logo=react&logoColor=61dafb)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-0b0b0c?style=for-the-badge&logo=typescript&logoColor=3178c6)](https://www.typescriptlang.org)
[![Postgres](https://img.shields.io/badge/Postgres-Neon-0b0b0c?style=for-the-badge&logo=postgresql&logoColor=4169e1)](https://neon.tech)

</div>

---

Not a template. A one-page portfolio with an editorial, motion-heavy design, a playable
**Bug Hunt** with a shared, cheat-resistant leaderboard, a working **terminal**,
hidden **achievements**, live **GitHub** stats and a **contact form** — in dark and
light, from a 360px phone to a 4K screen.

## Contents

- [Screenshots](#screenshots)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Run it locally](#run-it-locally)
- [Deploy on Vercel](#deploy-on-vercel)
- [Edit the content](#edit-the-content)
- [How the leaderboard stays honest](#how-the-leaderboard-stays-honest)
- [Project structure](#project-structure)

## Screenshots

### Hero — dark and light

| Dark | Light |
|:---:|:---:|
| <img src="docs/screenshots/hero-dark.jpg" alt="Hero in dark mode with bugs crawling and the orbit widget" /> | <img src="docs/screenshots/hero-light.jpg" alt="Hero in light mode" /> |

### On a phone

<img src="docs/screenshots/phones.jpg" alt="Phone views: dark hero, light hero and the terminal as a bottom sheet" width="100%" />

### Bug Hunt and the leaderboard

| Aim and squash | Put your name on the board |
|:---:|:---:|
| <img src="docs/screenshots/bughunt.jpg" alt="Aiming reticle over a crawling bug" /> | <img src="docs/screenshots/leaderboard.jpg" alt="Win screen with the saved run on the leaderboard" /> |

### Terminal and achievements

| `neofetch` and `leaderboard` | Hall of fame |
|:---:|:---:|
| <img src="docs/screenshots/terminal.jpg" alt="Terminal showing neofetch and the leaderboard" /> | <img src="docs/screenshots/achievements.jpg" alt="Achievements panel with locked and unlocked cards" /> |

### Sections

| About | Selected work |
|:---:|:---:|
| <img src="docs/screenshots/about.jpg" alt="About statement that fills in as you scroll" /> | <img src="docs/screenshots/work.jpg" alt="Project gallery that slides sideways as you scroll" /> |
| **Client work** | **Journey** |
| <img src="docs/screenshots/clients.jpg" alt="Client cards with highlights and international badges" /> | <img src="docs/screenshots/journey.jpg" alt="Internships timeline and hackathon results" /> |
| **Live from GitHub** | **Tools I ship with** |
| <img src="docs/screenshots/github.jpg" alt="Live GitHub contributions and graph" /> | <img src="docs/screenshots/stack.jpg" alt="Tech stack with logos" /> |

### Contact

<img src="docs/screenshots/contact.jpg" alt="Contact card with the message form" width="100%" />

## Features

**Design and motion**
- Split-curtain intro (once per session), letter-by-letter hero, mouse parallax and an orbiting tech widget
- Statement text that fills in as you scroll, count-up stats, tilted marquees
- Pinned project gallery that slides sideways on desktop and becomes a swipe row on phones
- Custom cursor with labels, a spinning reticle over bugs and a "+1" hit flash
- Dark and light themes that follow the device, saved per visitor, with no flash on load
- Everything that moves switches off under `prefers-reduced-motion`

**Bug Hunt** — 8 bugs crawl across the page. Squash them all, type your name and land on
a shared top-10 leaderboard stored in Postgres. The server times every run itself, so
scores can't be faked (details [below](#how-the-leaderboard-stays-honest)).

**Terminal** — open it with <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>K</kbd> or the floating button.
`help`, `whoami`, `neofetch`, `projects`, `open <n>`, `clients`, `hackathons`, `experience`,
`stack`, `contact`, `hire`, `leaderboard`, `achievements`, `matrix`, `theme`, `ls`, `cat`
and a few easter eggs. Tab completes, ↑/↓ walk history, and on phones it opens as a bottom sheet.

**Achievements** — eight hidden trophies (open the terminal, squash all bugs, try `sudo`,
enter the matrix…) with toasts and a Hall of Fame panel. Progress is saved on the device.

**Live GitHub** — contributions, repos, stars, followers, contribution graph and languages
for [`advay77`](https://github.com/advay77), fetched on the server and refreshed every 6 hours.

**Contact form** — topic, name, email and message, saved to the database with a honeypot
and a per-IP limit against spam.

**Share preview** — a branded Open Graph image for LinkedIn, X and WhatsApp.

## Tech stack

| | |
|---|---|
| Framework | Next.js 16 (App Router, Server Components), React 19, TypeScript |
| Styling | One hand-written CSS file with CSS variables for both themes, container queries for fit-to-card type |
| Fonts | Syne, Inter and JetBrains Mono, self-hosted with Fontsource |
| Data | Postgres (Neon or Supabase) via `postgres.js` — leaderboard, rate limits, contact messages. Upstash Redis also supported |
| Images | `next/og` for the share image; tech logos from [Simple Icons](https://simpleicons.org) (CC0) |
| Hosting | Vercel |

No UI kit, no animation library and no third-party scripts in the browser.

## Run it locally

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:3000. Without a database the game and contact form still work, using
an in-memory store that resets when the server restarts.

```bash
npm run build
```

`npm run build` makes a production build and type-checks the project.

## Deploy on Vercel

1. Import this repo in Vercel (Next.js is detected automatically).
2. In the project, open **Storage** and **Connect** a Postgres database (Neon or Supabase).
   Tables for the leaderboard and the contact form are created on first use.
3. Deploy. Every push to `main` deploys to production.

Optional environment variables:

| Variable | What it does |
|---|---|
| `HUNT_SECRET` | 32+ random characters to sign Bug Hunt tokens. If unset, a key is derived from the database credentials. |
| `GITHUB_TOKEN` | A token with no scopes, only if GitHub's rate limit is ever hit. |
| `KV_REST_API_URL` / `KV_REST_API_TOKEN` | Use Upstash Redis instead of Postgres. |

## Edit the content

All text lives in **[`lib/content.ts`](lib/content.ts)**: profile, socials, stats, projects,
clients (with highlights and country badges), testimonials, internships, hackathons and
contact topics. Anything in `[square brackets]` is still a placeholder.

**Reading contact messages:** Neon console → your project → **Tables** → `contact_messages`, or run:

```sql
select created_at, name, email, topic, message from contact_messages order by created_at desc;
```

**Removing a leaderboard entry:**

```sql
delete from hunt_scores where name = '<name>';
```

## How the leaderboard stays honest

Anyone can play, so the browser is never trusted with the time:

- At the **first squash** the browser asks `POST /api/hunt/start` for a token holding the
  server's start time and a random nonce, signed with HMAC-SHA256.
- After the **last squash** the player sends the token and a name to `POST /api/hunt/submit`.
  The server measures `now − start` on its own clock.
- Each token works **once**; runs under 2.5 s or over 15 min are rejected.
- Starts and submits are **rate-limited per IP**.
- Names are 2–20 characters (letters, numbers, spaces, `. _ - '`); links and an abuse word
  list are rejected, and React escapes everything on render.
- Only the best 100 runs are kept; the board shows the top 10.

`GET /api/hunt/leaderboard` doubles as a status check: it reports which store is in use and
whether the database answers.

## Project structure

```
app/
  layout.tsx              fonts, metadata, pre-paint theme + intro script
  page.tsx                composes the sections (revalidates every 6 hours)
  globals.css             all styles
  opengraph-image.tsx     share preview card
  api/hunt/               start · submit · leaderboard
  api/contact/            contact form
components/
  sections.tsx            page sections (server components)
  github-section.tsx      live GitHub stats
  experience.tsx          client layer: theme, achievements, terminal, game, cursor
  bughunt.tsx             game + leaderboard UI
  terminal.tsx            the shell
  achievements.tsx        toast + hall of fame
  contact-form.tsx        contact form
  scrollfx.tsx            reveals, progress bar, pinned gallery, count-ups, parallax
  cursor.tsx, controls.tsx, icons.tsx
lib/
  content.ts              ← edit me
  icons.ts                tech logos
  achievements.ts         achievement list
  github.ts               GitHub fetch + contributions parser
  hunt.ts                 token signing, name rules
  store.ts                Postgres / Redis / in-memory storage
docs/screenshots/         images used in this README
```

## Accessibility

Real buttons and links with labels everywhere, visible focus, a skip link, form errors that
point at the field to fix, and a custom cursor that only appears with a mouse.

---

<div align="center">

Built by **Advay Anand** · [GitHub](https://github.com/advay77) · [LinkedIn](https://linkedin.com/in/advay-anand-a89024277) · [X](https://x.com/AnandAdvay91289) · [LeetCode](https://leetcode.com/u/Advay87/)

<sub>“Code like there's no tomorrow. Debug like you built the Matrix.”</sub>

</div>
