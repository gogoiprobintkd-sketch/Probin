import { useEffect, useRef, useState } from 'react';

export function AboutSection() {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !ref.current) {
      setVisible(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.08 }
    );
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <section
      id="about"
      ref={ref}
      className={`border-t border-white/10 bg-[#0A0908] px-6 py-32 transition-all duration-700 ease-out md:px-10 md:py-44 ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
      }`}
    >
      <div className="mx-auto max-w-[1280px]">
        <p className="about-reveal text-xs font-semibold uppercase tracking-[0.18em] text-[#FFC629]">
          01 — ABOUT
        </p>

        <div className="mt-8 grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-[300px] sm:max-w-[340px] lg:mx-0">
              {/* Subtle warm ambient glow behind transparent portrait */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-4 bottom-4 top-8 rounded-full opacity-55 blur-3xl"
                style={{
                  background:
                    'radial-gradient(circle, rgba(255,107,18,0.32) 0%, rgba(232,38,43,0.16) 45%, rgba(10,9,8,0) 75%)',
                }}
              />
              <img
                src="/stills/probin-about.webp"
                alt="Probin, Co-Founder of Skill 365"
                loading="lazy"
                className="relative z-10 block h-auto w-full select-none object-contain"
              />
              {/* Soft bottom fade into #0A0908 so hoodie melts seamlessly into the page */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[24%]"
                style={{
                  background:
                    'linear-gradient(to top, #0A0908 0%, rgba(10,9,8,0.72) 48%, rgba(10,9,8,0) 100%)',
                }}
              />
            </div>
          </div>

          <div className="lg:col-span-7">
            <h2 className="about-reveal font-display text-4xl font-bold leading-[1.06] tracking-[-0.03em] text-[#FAFAFA] sm:text-5xl lg:text-[3.5rem]">
              Concept first.
              <br />
              AI second.
              <br />
              Story <span className="font-serif-accent font-normal text-[#FFC629]">always.</span>
            </h2>

            <div className="mt-8 space-y-6 text-base leading-[1.7] text-[#FAFAFA]/80 sm:text-lg">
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
