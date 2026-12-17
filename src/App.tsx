import { useEffect, useRef, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Navbar } from './components/Navbar';
import { HeroFilm } from './components/HeroFilm';
import { AboutSection } from './components/AboutSection';
import { SkillsSection } from './components/SkillsSection';
import { ScrollFilmSection } from './components/ScrollFilmSection';
import { WorkSection } from './components/WorkSection';
import { ProcessSection } from './components/ProcessSection';
import { ContactFinale } from './components/ContactFinale';
import { ProjectDetail } from './pages/ProjectDetail';
import { soundEngine } from './utils/sound';

gsap.registerPlugin(ScrollTrigger);

function HomePage({ velocityRef }: { velocityRef: React.MutableRefObject<number> }) {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.slice(1);
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  }, [location.hash]);

  return (
    <main>
      {/* 2. FILM 1 — Hero "The Tear" */}
      <HeroFilm velocityRef={velocityRef} />

      {/* 3. About (01 — ABOUT) */}
      <AboutSection />

      {/* 4. Skills (02 — SKILLS) */}
      <SkillsSection />

      {/* 5. FILM 2 — Transition "The Splash" */}
      <ScrollFilmSection
        film="splash"
        fallbackImage="/seq/splash/desktop/0096.webp"
        fallbackAlt="Dramatic golden-red splash transitioning into calm dark underwater light rays"
        desktopScrollVh={170}
        mobileScrollVh={120}
      >
        {({ progress, reducedMotion }) => {
          const titleAlpha = reducedMotion
            ? 1
            : Math.max(0, Math.min(1, (progress - 0.68) / 0.24));
          return (
            <div
              className="pointer-events-none relative z-20 mx-auto flex h-full max-w-[1280px] flex-col items-center justify-center px-6 text-center"
              style={{
                opacity: titleAlpha,
                transform: `translateY(${(1 - titleAlpha) * 28}px)`,
              }}
            >
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#FFC629]">
                03 — WORK
              </p>
              <h2 className="mt-4 font-display text-5xl font-bold tracking-[-0.03em] text-[#FAFAFA] sm:text-7xl">
                Selected <span className="font-serif-accent fire-text-sheen font-normal">Work</span>
              </h2>
            </div>
          );
        }}
      </ScrollFilmSection>

      {/* 6. Selected Work (03 — WORK) */}
      <WorkSection />

      {/* 7. Process (04 — PROCESS) */}
      <ProcessSection />

      {/* 8 & 9. FILM 3 — Finale "The Rise" + Contact + Footer */}
      <ContactFinale />
    </main>
  );
}

function AppShell() {
  const velocityRef = useRef(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const location = useLocation();

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const updateProgress = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setScrollProgress(window.scrollY / maxScroll);
    };

    if (prefersReduced) {
      window.addEventListener('scroll', updateProgress, { passive: true });
      return () => window.removeEventListener('scroll', updateProgress);
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on('scroll', (e: { velocity: number }) => {
      velocityRef.current = e.velocity;
      soundEngine.setWindIntensity(e.velocity);
      ScrollTrigger.update();
      updateProgress();
    });

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.destroy();
    };
  }, [location.pathname]);

  return (
    <div className="relative min-h-screen bg-[#0A0908] text-[#FAFAFA]">
      <div className="film-grain" aria-hidden="true" />
      <Navbar scrollProgress={scrollProgress} />

      <Routes>
        <Route path="/" element={<HomePage velocityRef={velocityRef} />} />
        <Route path="/work/:slug" element={<ProjectDetail />} />
        <Route path="*" element={<HomePage velocityRef={velocityRef} />} />
      </Routes>
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}

export default App;
