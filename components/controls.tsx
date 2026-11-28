'use client';

// Small interactive controls that live inside server-rendered sections.

import { useState } from 'react';
import { achievements } from '@/lib/achievements';
import { useExperience } from './experience';
import { Close, Menu, Moon, Sun, Trophy } from './icons';

export function ActionButton({
  action,
  className,
  style,
  children,
}: {
  action: 'terminal' | 'achievements' | 'leaderboard' | 'hunt';
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  const { setTermOpen, setAchOpen, hunt } = useExperience();
  const run = () => {
    if (action === 'terminal') setTermOpen(true);
    else if (action === 'achievements') setAchOpen(true);
    else if (action === 'leaderboard') hunt.setLbOpen(true);
    else hunt.start();
  };
  return (
    <button type="button" className={className} style={style} onClick={run}>
      {children}
    </button>
  );
}

export function ThemeButton() {
  const { theme, setTheme } = useExperience();
  const next = theme === 'dark' ? 'light' : 'dark';
  return (
    <button type="button" className="icon-btn" onClick={() => setTheme(next)} aria-label={`Switch to ${next} mode`}>
      {theme === 'dark' ? <Sun /> : <Moon />}
    </button>
  );
}

export function AchButton() {
  const { ach, setAchOpen, toast } = useExperience();
  const n = Object.keys(ach).length;
  return (
    <button
      type="button"
      className={toast ? 'pill-btn mono pop' : 'pill-btn mono'}
      style={{ fontSize: 11 }}
      onClick={() => setAchOpen(true)}
      aria-label={`Achievements, ${n} of ${achievements.length} unlocked`}
    >
      <Trophy />
      <span>{n}/{achievements.length}</span>
    </button>
  );
}

export function MenuButton() {
  const [open, setOpen] = useState(false);
  const toggle = () => {
    const next = !open;
    setOpen(next);
    document.getElementById('mobile-menu')?.classList.toggle('open', next);
  };
  return (
    <button type="button" className="icon-btn menu-btn" data-menu-btn="" aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={toggle}>
      {open ? <Close size={18} /> : <Menu />}
    </button>
  );
}
