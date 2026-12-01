'use client';

// Scroll and pointer driven motion, done with plain DOM work so it runs the
// same in every browser: reveal-on-enter, the progress bar, scroll-filled
// text, the timeline line, hero parallax and the pinned sideways project
// gallery (desktop only — phones get a swipeable row instead).

import { useEffect } from 'react';

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export function ScrollFX() {
  useEffect(() => {
    const root = document.documentElement;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Reveal elements once as they enter the viewport.
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    );
    document.querySelectorAll('.rv, .contact-card').forEach((el) => io.observe(el));

    // Numbers count up from zero the first time they come into view.
    const counters = Array.from(document.querySelectorAll<HTMLElement>('[data-count]'));
    const countRafs: number[] = [];
    const countIo = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          countIo.unobserve(e.target);
          const el = e.target as HTMLElement;
          const to = Number(el.dataset.count) || 0;
          const start = performance.now();
          const step = (now: number) => {
            const t = Math.min(1, (now - start) / 1400);
            el.textContent = String(Math.round(to * (1 - Math.pow(1 - t, 3))));
            if (t < 1) countRafs.push(requestAnimationFrame(step));
          };
          countRafs.push(requestAnimationFrame(step));
        }
      },
      { threshold: 0.4 },
    );
    if (!calm) {
      for (const el of counters) {
        el.textContent = '0';
        countIo.observe(el);
      }
    }

    const fills = Array.from(document.querySelectorAll<HTMLElement>('.sfill'));
    const draws = Array.from(document.querySelectorAll<HTMLElement>('[data-draw]'));
    const hsec = document.querySelector<HTMLElement>('[data-hscroll]');
    const sticky = hsec?.querySelector<HTMLElement>('.hsticky') ?? null;
    const track = hsec?.querySelector<HTMLElement>('.htrack') ?? null;
    let distance = 0;
    let pinned = false;

    function layout() {
      if (!hsec || !sticky || !track) return;
      const want = !calm && window.innerWidth > 980 && window.innerHeight >= 560;
      if (want !== pinned) {
        pinned = want;
        hsec.classList.toggle('pinned', want);
        if (!want) {
          hsec.style.height = '';
          track.style.transform = '';
        }
      }
      if (pinned) {
        distance = Math.max(0, track.scrollWidth - window.innerWidth);
        // Extra height = sideways distance, plus a short hold at each end.
        hsec.style.height = `${sticky.offsetHeight + distance + window.innerHeight * 0.35}px`;
      }
    }

    let raf = 0;
    function frame() {
      raf = 0;
      const vh = window.innerHeight;
      const max = root.scrollHeight - vh;
      root.style.setProperty('--progress', String(max > 0 ? clamp(window.scrollY / max) : 0));

      for (const el of fills) {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--fill', String(calm ? 1 : clamp((vh * 0.85 - r.top) / (r.height + vh * 0.35))));
      }
      for (const el of draws) {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--draw', String(calm ? 1 : clamp((vh * 0.8 - r.top) / (r.height * 0.9))));
      }
      if (pinned && hsec && sticky && track) {
        const r = hsec.getBoundingClientRect();
        const travel = hsec.offsetHeight - sticky.offsetHeight;
        const p = travel > 0 ? clamp(-r.top / travel) : 0;
        const q = clamp((p - 0.1) / 0.8); // hold still for the first and last 10%
        track.style.transform = `translate3d(${-q * distance}px, 0, 0)`;
      }
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const onResize = () => {
      layout();
      onScroll();
    };

    // Hero parallax follows the mouse (fine pointers only).
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    let praf = 0;
    const onPointer = (e: PointerEvent) => {
      if (praf) return;
      const x = e.clientX / window.innerWidth - 0.5;
      const y = e.clientY / window.innerHeight - 0.5;
      praf = requestAnimationFrame(() => {
        praf = 0;
        root.style.setProperty('--px', (x * 2).toFixed(3));
        root.style.setProperty('--py', (y * 2).toFixed(3));
      });
    };

    layout();
    frame();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    if (fine && !calm) window.addEventListener('pointermove', onPointer, { passive: true });
    // Fonts change card widths, so measure again once they are ready.
    document.fonts?.ready.then(onResize).catch(() => {});

    return () => {
      io.disconnect();
      countIo.disconnect();
      countRafs.forEach(cancelAnimationFrame);
      counters.forEach((el) => (el.textContent = el.dataset.count ?? el.textContent));
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointer);
      cancelAnimationFrame(raf);
      cancelAnimationFrame(praf);
    };
  }, []);

  return <div className="progress" aria-hidden />;
}
