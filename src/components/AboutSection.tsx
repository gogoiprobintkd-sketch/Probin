import { lazy, Suspense, useEffect, useRef, useState } from 'react';

const AboutSwordCanvas = lazy(() => import('./AboutSwordCanvas'));

export function AboutSection() {
  const ref = useRef<HTMLElement | null>(null);
  const scrollProgressRef = useRef(0.5);
  const [visible, setVisible] = useState(false);
  const [mount3D, setMount3D] = useState(false);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setVisible(true);
    }

    // Reveal animation observer
    const revealObs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          revealObs.disconnect();
        }
      },
      { threshold: 0.08 }
    );
    revealObs.observe(el);

    // Lazy-mount 3D model when approaching section + pause loop when offscreen
    const activeObs = new IntersectionObserver(
      (entries) => {
        const hit = entries.some((e) => e.isIntersecting);
        setInView(hit);
        if (hit) setMount3D(true);
      },
      { rootMargin: '600px 0px' }
    );
    activeObs.observe(el);

    const onScroll = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const total = rect.height + vh;
      const raw = (vh - rect.top) / Math.max(1, total);
      scrollProgressRef.current = Math.max(0, Math.min(1, raw));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      revealObs.disconnect();
      activeObs.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <section
      id="about"
      ref={ref}
      className={`relative overflow-hidden border-t border-white/10 bg-[#0A0908] px-6 py-28 transition-all duration-700 ease-out md:px-10 md:py-40 ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
      }`}
    >
      <div className="mx-auto max-w-[1280px]">
        <p className="about-reveal relative z-20 text-xs font-semibold uppercase tracking-[0.18em] text-[#FFC629]">
          01 — ABOUT
        </p>

        <div className="relative mt-6 grid grid-cols-1 items-center lg:grid-cols-12">
          {/* Interactive 3D Samurai — larger layered presentation */}
          <div className="relative z-10 lg:col-span-6">
            <div className="relative mx-auto h-[400px] w-full max-w-[390px] sm:h-[480px] sm:max-w-[460px] lg:-ml-12 lg:h-[600px] lg:w-[124%] lg:max-w-[720px]">
              {/* Subtle warm ambient glow behind 3D figure */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-10 rounded-full opacity-45 blur-3xl"
                style={{
                  background:
                    'radial-gradient(circle, rgba(255,107,18,0.28) 0%, rgba(232,38,43,0.14) 48%, rgba(10,9,8,0) 76%)',
                }}
              />

              {/* Interactive 3D canvas with soft edge translucency where text overlaps */}
              <div className="about-art-mask relative z-10 h-full w-full">
                {mount3D && (
                  <Suspense fallback={null}>
                    <AboutSwordCanvas
                      scrollProgressRef={scrollProgressRef}
                      active={inView}
                    />
                  </Suspense>
                )}
              </div>

              {/* Subtle interaction cue */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-2 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/10 bg-[#0A0908]/80 px-3.5 py-1 text-[11px] uppercase tracking-[0.14em] text-[#9C9C9C] backdrop-blur-sm lg:bottom-3 lg:left-[42%]"
              >
                Drag to rotate 3D
              </div>
            </div>
          </div>

          {/* Text column overlapping slightly on desktop with crisp readability */}
          <div className="pointer-events-none relative z-20 mt-8 lg:col-span-6 lg:-ml-12 lg:mt-0">
            <h2 className="about-reveal font-display text-4xl font-bold leading-[1.06] tracking-[-0.03em] text-[#FAFAFA] sm:text-5xl lg:text-[3.5rem]">
              Concept first.
              <br />
              AI second.
              <br />
              Story <span className="font-serif-accent font-normal text-[#FFC629]">always.</span>
            </h2>

            <div className="pointer-events-auto mt-8 space-y-6 text-base leading-[1.7] text-[#FAFAFA]/85 sm:text-lg">
              <p className="about-reveal">
                I&apos;m Probin — a Hinglish AI creator and the{' '}
                <strong className="font-semibold text-[#FAFAFA]">Co-Founder of Skill 365</strong>, an
                educational platform where people learn about AI, practical use cases, and how to use
                free AI tools in everyday work and learning.
              </p>
              <p className="about-reveal">
                Across our YouTube videos, we&apos;ve crossed{' '}
                <strong className="font-semibold text-[#FFC629]">100K+ total views</strong> teaching
                AI simply in Hinglish — with code-driven visuals built in HTML/JS instead of stock
                templates.
              </p>
              <p className="about-reveal text-[#9C9C9C]">
                My workflow stays concept-first: the idea, script and visual look are decided before
                any tool opens. Then AI coding agents like Claude Code and Google Antigravity build
                it — including this portfolio itself — while I direct and check every frame.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
