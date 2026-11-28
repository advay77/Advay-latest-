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
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-cursor]');
      setHoverLabel(el?.dataset.cursor ?? '');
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
  return (
    <>
      <div ref={dot} className="cdot" aria-hidden />
      <div ref={ring} className={label ? 'cring big' : 'cring'} aria-hidden>
        <span className="mono clab">{label}</span>
      </div>
    </>
  );
}
