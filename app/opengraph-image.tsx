import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';

// The preview card shown when the portfolio link is shared (LinkedIn, X,
// WhatsApp, Slack…). Rendered once at build time with the site's own fonts.

export const alt = 'Advay Anand — full-stack developer building AI products that ship';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const font = (pkg: string, file: string) => readFile(join(process.cwd(), 'node_modules/@fontsource', pkg, 'files', file));

export default async function Image() {
  const [syne, inter, mono] = await Promise.all([
    font('syne', 'syne-latin-800-normal.woff'),
    font('inter', 'inter-latin-500-normal.woff'),
    font('jetbrains-mono', 'jetbrains-mono-latin-400-normal.woff'),
  ]);
  const chip = { display: 'flex', padding: '10px 20px', borderRadius: 999, border: '1.5px solid #2a2a2e', color: '#d6d2ca' } as const;

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#0b0b0c', color: '#f1eee7', padding: '52px 64px', fontFamily: 'Inter' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'Mono', fontSize: 20, letterSpacing: 2, color: '#a19e97' }}>
          <div style={{ display: 'flex' }}>
            ADVAY<span style={{ color: '#ff5b23' }}>.</span>DEV
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 12, height: 12, borderRadius: 999, background: '#ff5b23' }} />
            OPEN TO WORK
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', fontFamily: 'Syne', fontSize: 150, lineHeight: 0.88, letterSpacing: -6 }}>
          <div style={{ display: 'flex' }}>ADVAY</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 28, color: '#ff5b23' }}>
            ANAND
            <div style={{ display: 'flex', width: 84, height: 84, borderRadius: 999, background: '#ff5b23', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#0b0b0c" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M7 17L17 7M8 7h9v9" />
              </svg>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div style={{ display: 'flex', fontSize: 38, letterSpacing: -0.5 }}>Full-stack developer building AI products that ship.</div>
          <div style={{ display: 'flex', gap: 12, fontFamily: 'Mono', fontSize: 19, letterSpacing: 1 }}>
            <div style={chip}>#1 TECHSPRINT GDG</div>
            <div style={chip}>10+ FREELANCE PROJECTS</div>
            <div style={{ ...chip, background: '#ff5b23', borderColor: '#ff5b23', color: '#0b0b0c' }}>PLAY BUG HUNT</div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: 'Syne', data: syne, weight: 800, style: 'normal' },
        { name: 'Inter', data: inter, weight: 500, style: 'normal' },
        { name: 'Mono', data: mono, weight: 400, style: 'normal' },
      ],
    },
  );
}
