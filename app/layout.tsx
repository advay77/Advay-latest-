import type { Metadata, Viewport } from 'next';
import '@fontsource/syne/600.css';
import '@fontsource/syne/700.css';
import '@fontsource/syne/800.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import './globals.css';

// Absolute base for share-preview URLs: the production domain on Vercel.
const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'Advay Anand — Full-stack & AI developer',
  description:
    'Full-stack developer building AI products that ship. Hackathon winner, freelancer with 10+ projects delivered, AI/ML engineer at Vanna Protocol.',
  openGraph: {
    title: 'Advay Anand — Full-stack & AI developer',
    description: 'AI agents, full-stack apps and ML features. Hackathon winner and freelancer.',
    type: 'website',
  },
  twitter: { card: 'summary_large_image', title: 'Advay Anand — Full-stack & AI developer' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#0b0b0c' },
    { media: '(prefers-color-scheme: light)', color: '#efece5' },
  ],
};

// Runs before first paint: picks the saved (or system) theme so there is no
// flash, marks that JavaScript is on, and decides whether to play the intro
// (once per browser session, never with reduced motion).
const boot = `(function(){try{var d=document.documentElement;d.classList.add('js');var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark'){t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'}d.setAttribute('data-theme',t);var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;if(!sessionStorage.getItem('introSeen')&&!rm){d.classList.add('intro');d.style.setProperty('--intro','2.1s');sessionStorage.setItem('introSeen','1')}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
