'use client';

// Extra motion layer, all driven by plain DOM work and CSS variables:
// - [data-scramble] text decodes from random glyphs the first time it is seen
// - .btn elements lean toward the pointer (magnetic)
// - cards get a spotlight that follows the pointer (--mx / --my)
// - marquee items skew with scroll speed (--skew)
// - the hero name drifts up and fades as you scroll past it (--hs)
// Everything is skipped under prefers-reduced-motion.

import { useEffect } from 'react';

const GLYPHS = '!<>-_\\/[]{}—=+*^?#01ABCDEFXYZ';

function scramble(el: HTMLElement) {
  const final = el.dataset.text ?? el.textContent ?? '';
  el.dataset.text = final;
  const start = performance.now();
  const dur = 700 + final.length * 18;
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / dur);
    const fixed = Math.floor(t * final.length);
    let out = final.slice(0, fixed);
    for (let i = fixed; i < final.length; i++) {
      out += final[i] === ' ' ? ' ' : GLYPHS[(Math.random() * GLYPHS.length) | 0];
    }
    el.textContent = out;
    if (t < 1) requestAnimationFrame(step);
    else el.textContent = final;
  };
  requestAnimationFrame(step);
}

export function MotionFX() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const root = document.documentElement;
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

    // Scramble-in labels.
    const scrambleIo = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          scrambleIo.unobserve(e.target);
          scramble(e.target as HTMLElement);
        }
      },
      { threshold: 0.6 },
    );
    document.querySelectorAll<HTMLElement>('[data-scramble]').forEach((el) => scrambleIo.observe(el));
    const onHoverScramble = (e: Event) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>('.nl > span:first-child, [data-scramble]');
      if (el) scramble(el);
    };

    // Magnetic buttons and card spotlight.
    const cards = '.card, .fcard, .jcard, .cat, .step, .hk, .stat';
    let magnet: HTMLElement | null = null;
    const onMove = (e: PointerEvent) => {
      const t = e.target as HTMLElement;
      const btn = t.closest<HTMLElement>('.btn');
      if (magnet && magnet !== btn) {
        magnet.style.translate = '';
        magnet = null;
      }
      if (btn) {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.25;
        const y = (e.clientY - r.top - r.height / 2) * 0.35;
        btn.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
        magnet = btn;
      }
      const card = t.closest<HTMLElement>(cards);
      if (card) {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      }
    };

    // Scroll speed skew + hero drift.
    let lastY = window.scrollY;
    let skew = 0;
    let raf = 0;
    const hero = document.querySelector<HTMLElement>('.hero');
    const tick = () => {
      const y = window.scrollY;
      const v = y - lastY;
      lastY = y;
      skew += (Math.max(-12, Math.min(12, v * 0.35)) - skew) * 0.18;
      root.style.setProperty('--skew', `${skew.toFixed(2)}deg`);
      if (hero) {
        const h = hero.offsetHeight || 1;
        root.style.setProperty('--hs', Math.min(1, Math.max(0, y / h)).toFixed(3));
      }
      raf = Math.abs(skew) > 0.05 || Math.abs(v) > 0 ? requestAnimationFrame(tick) : 0;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    if (fine) {
      window.addEventListener('pointermove', onMove, { passive: true });
      document.addEventListener('pointerover', onHoverScramble);
    }
    tick();

    return () => {
      scrambleIo.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerover', onHoverScramble);
      cancelAnimationFrame(raf);
    };
  }, []);

  return null;
}
