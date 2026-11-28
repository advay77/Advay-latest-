'use client';

// The interactive layer that sits over the static page: theme, achievements,
// the terminal, Bug Hunt and the custom cursor. Page sections stay server
// components; simple links opt in with data attributes (data-action="hire",
// data-cursor="View ↗") which this provider handles by event delegation.

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { achievements, type AchKey } from '@/lib/achievements';
import { AchievementsPanel, AchievementToast } from './achievements';
import { BugHunt, useHunt, type Hunt } from './bughunt';
import { Cursor } from './cursor';
import { ScrollFX } from './scrollfx';
import { Terminal } from './terminal';

type Theme = 'dark' | 'light';

type Ctx = {
  theme: Theme;
  setTheme: (t: Theme) => void;
  ach: Partial<Record<AchKey, true>>;
  unlock: (k: AchKey) => void;
  toast: AchKey | null;
  achOpen: boolean;
  setAchOpen: (b: boolean) => void;
  termOpen: boolean;
  setTermOpen: (b: boolean) => void;
  cursorLabel: string;
  setCursorLabel: (s: string) => void;
  hunt: Hunt;
};

const ExperienceContext = createContext<Ctx | null>(null);

export function useExperience() {
  const c = useContext(ExperienceContext);
  if (!c) throw new Error('useExperience must be used inside <Experience>');
  return c;
}

export function Experience({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>('dark');
  const [ach, setAch] = useState<Partial<Record<AchKey, true>>>({});
  const [toast, setToast] = useState<AchKey | null>(null);
  const [achOpen, setAchOpen] = useState(false);
  const [termOpen, setTermOpenState] = useState(false);
  const [cursorLabel, setCursorLabel] = useState('');
  const achRef = useRef<Partial<Record<AchKey, true>>>({});
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Restore theme and achievements saved by earlier visits.
  useEffect(() => {
    const t = document.documentElement.getAttribute('data-theme');
    setThemeState(t === 'light' ? 'light' : 'dark');
    try {
      const saved = JSON.parse(localStorage.getItem('achievements') || '{}') as Partial<Record<AchKey, true>>;
      const valid = Object.fromEntries(Object.keys(saved).filter((k) => achievements.some((a) => a.k === k)).map((k) => [k, true]));
      achRef.current = valid;
      setAch(valid);
    } catch {
      /* ignore corrupt storage */
    }
  }, []);

  const unlock = useCallback((k: AchKey) => {
    if (achRef.current[k]) return;
    achRef.current = { ...achRef.current, [k]: true };
    setAch(achRef.current);
    try {
      localStorage.setItem('achievements', JSON.stringify(achRef.current));
    } catch {
      /* storage full or blocked — achievements just won't persist */
    }
    setToast(k);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3400);
  }, []);

  const setTheme = useCallback(
    (t: Theme) => {
      document.documentElement.setAttribute('data-theme', t);
      try {
        localStorage.setItem('theme', t);
      } catch {}
      setThemeState(t);
      unlock('theme');
    },
    [unlock],
  );

  const setTermOpen = useCallback(
    (b: boolean) => {
      setTermOpenState(b);
      setCursorLabel('');
      if (b) unlock('shell');
    },
    [unlock],
  );

  const hunt = useHunt(unlock);

  // Delegated clicks for server-rendered links, plus Ctrl/⌘+K for the terminal.
  useEffect(() => {
    function onClick(e: MouseEvent) {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-action],[data-close-menu]');
      if (!el) return;
      if (el.dataset.action === 'hire') unlock('hire');
      if (el.hasAttribute('data-close-menu')) {
        document.getElementById('mobile-menu')?.classList.remove('open');
        document.querySelector('[data-menu-btn]')?.setAttribute('aria-expanded', 'false');
      }
    }
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setTermOpenState((o) => {
          if (!o) unlock('shell');
          return !o;
        });
      } else if (e.key === 'Escape') {
        setAchOpen(false);
        hunt.setLbOpen(false);
      }
    }
    document.addEventListener('click', onClick);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onClick);
      window.removeEventListener('keydown', onKey);
    };
  }, [unlock, hunt]);

  // Keep the page from scrolling behind open dialogs.
  const anyModal = termOpen || achOpen || hunt.lbOpen || hunt.phase === 'won';
  useEffect(() => {
    document.documentElement.style.overflow = anyModal ? 'hidden' : '';
  }, [anyModal]);

  const value = useMemo<Ctx>(
    () => ({ theme, setTheme, ach, unlock, toast, achOpen, setAchOpen, termOpen, setTermOpen, cursorLabel, setCursorLabel, hunt }),
    [theme, setTheme, ach, unlock, toast, achOpen, termOpen, setTermOpen, cursorLabel, hunt],
  );

  return (
    <ExperienceContext.Provider value={value}>
      {children}
      <ScrollFX />
      <Cursor />
      <BugHunt />
      <LaunchButton />
      <Terminal />
      <AchievementToast />
      <AchievementsPanel />
    </ExperienceContext.Provider>
  );
}

function LaunchButton() {
  const { setTermOpen } = useExperience();
  return (
    <button type="button" className="launch mono" style={{ fontSize: 11 }} onClick={() => setTermOpen(true)} aria-label="Open terminal">
      <span className="accent-text">&gt;_</span>
      <span className="ltxt">Terminal</span>
      <span className="caret ltxt" aria-hidden />
    </button>
  );
}
