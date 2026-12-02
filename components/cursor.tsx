'use client';

// Dot + trailing ring cursor for mouse users only. Position updates go straight
// to the DOM (no React re-render per mouse move). Elements with data-cursor
// show a label inside the ring; bugs set it through context.

import { useEffect, useRef, useState } from 'react';
import { useExperience } from './experience';

export function Cursor() {
  const { cursorLabel } = useExperience();
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [hoverLabel, setHoverLabel] = useState('');
  const [inTerminal, setInTerminal] = useState(false);

  useEffect(() => {
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || calm) return;
    document.documentElement.classList.add('has-cursor');
    let raf = 0;
    let x = 0;
    let y = 0;
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const t = `translate(${x}px, ${y}px)`;
        if (dot.current) dot.current.style.transform = t;
        if (ring.current) ring.current.style.transform = t;
      });
    };
    const over = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      const el = target?.closest<HTMLElement>('[data-cursor]');
      setHoverLabel(el?.dataset.cursor ?? '');
      // Inside the terminal the custom cursor steps aside for a native text cursor.
      setInTerminal(Boolean(target?.closest('.twin')));
    };
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerover', over);
    return () => {
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerover', over);
      document.documentElement.classList.remove('has-cursor');
      cancelAnimationFrame(raf);
    };
  }, []);

  const label = cursorLabel || hoverLabel;
  // Special states: "@target" (aiming at a bug) and "@hit" (just squashed one).
  const mode = label === '@target' ? 'target' : label === '@hit' ? 'hit' : label ? 'big' : '';
  const hidden = inTerminal ? ' off' : '';
  return (
    <>
      <div ref={dot} className={`cdot${hidden}`} aria-hidden />
      <div ref={ring} className={`cring ${mode}${hidden}`} aria-hidden>
        {mode === 'target' ? (
          <svg className="reticle" viewBox="0 0 64 64" width="64" height="64" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="32" cy="32" r="14" />
            <path d="M32 4v12M32 48v12M4 32h12M48 32h12" />
          </svg>
        ) : mode === 'hit' ? (
          <span className="mono clab">+1</span>
        ) : (
          <span className="mono clab">{label}</span>
        )}
      </div>
    </>
  );
}
