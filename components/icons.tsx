// Small inline stroke icons. Decorative by default (aria-hidden); the button or
// link around them carries the accessible name.

type P = { size?: number; className?: string };

const base = (size: number) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
});

export const ArrowUpRight = ({ size = 20, className }: P) => (
  <svg {...base(size)} className={className}><path d="M7 17L17 7M8 7h9v9" /></svg>
);
export const ArrowDown = ({ size = 16, className }: P) => (
  <svg {...base(size)} className={className}><path d="M12 5v14M19 12l-7 7-7-7" /></svg>
);
export const ArrowRight = ({ size = 16, className }: P) => (
  <svg {...base(size)} className={className}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
export const Sun = ({ size = 18 }: P) => (
  <svg {...base(size)}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
);
export const Moon = ({ size = 18 }: P) => (
  <svg {...base(size)}><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>
);
export const Trophy = ({ size = 18, className }: P) => (
  <svg {...base(size)} className={className}><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3" /></svg>
);
export const Lock = ({ size = 20 }: P) => (
  <svg {...base(size)}><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
);
export const Close = ({ size = 16 }: P) => (
  <svg {...base(size)} strokeWidth={2.2}><path d="M6 6l12 12M18 6L6 18" /></svg>
);
export const Code = ({ size = 36 }: P) => (
  <svg {...base(size)}><path d="M16 18l6-6-6-6M8 6l-6 6 6 6" /></svg>
);
export const Menu = ({ size = 20 }: P) => (
  <svg {...base(size)}><path d="M4 7h16M4 12h16M4 17h16" /></svg>
);
export const Flag = ({ size = 30 }: P) => (
  <svg {...base(size)} strokeWidth={1.8}><path d="M4 22V4M4 4h13l-2 4 2 4H4" /></svg>
);
export const Star = ({ size = 20 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 20.9l1.6-7L2 9.2l7.1-.6z" />
  </svg>
);
export const Sparkle = ({ size = 28 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" />
  </svg>
);
export const Quote = ({ size = 40 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden className="accent">
    <path d="M10 7H6a3 3 0 0 0-3 3v7h7v-7H6a1 1 0 0 1 1-1h3V7zm11 0h-4a3 3 0 0 0-3 3v7h7v-7h-4a1 1 0 0 1 1-1h3V7z" />
  </svg>
);
export const Globe = ({ size = 14 }: P) => (
  <svg {...base(size)}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></svg>
);
export const BugMini = ({ size = 18 }: P) => (
  <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
    <ellipse cx="16" cy="19" rx="6.5" ry="8.5" fill="var(--accent)" />
    <ellipse cx="16" cy="9.5" rx="4" ry="3.5" fill="currentColor" />
  </svg>
);
