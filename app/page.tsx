import { Experience } from '@/components/experience';
import { GitHubSection } from '@/components/github-section';
import { MotionFX } from '@/components/motionfx';
import { Showreel } from '@/components/reel';
import { About, Bands, Clients, Contact, Focus, Footer, Hero, Journey, Nav, Preloader, Process, Rails, Stack, Work } from '@/components/sections';

// Re-render at most every 6 hours so the GitHub numbers stay fresh.
export const revalidate = 21600;

export default async function Home() {
  return (
    <Experience>
      <a className="skip" href="#main">Skip to content</a>
      <Preloader />
      <svg className="grain" aria-hidden>
        <filter id="grain-f">
          <feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves={3} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain-f)" />
      </svg>
      <MotionFX />
      <Rails />
      <Nav />
      <main id="main">
        <Hero />
        <Bands />
        <About />
        <Showreel />
        <Focus />
        <Work />
        <Clients />
        <Process />
        <Journey />
        <Stack />
        <GitHubSection />
        <Contact />
      </main>
      <Footer />
    </Experience>
  );
}
