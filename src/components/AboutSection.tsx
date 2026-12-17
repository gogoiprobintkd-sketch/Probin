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

        <div className="mt-8 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <h2 className="about-reveal font-display text-4xl font-bold leading-[1.06] tracking-[-0.03em] text-[#FAFAFA] sm:text-5xl lg:text-[3.5rem]">
              Concept first.
              <br />
              AI second.
              <br />
              Story <span className="font-serif-accent font-normal text-[#FFC629]">always.</span>
            </h2>
          </div>

          <div className="space-y-6 text-base leading-[1.7] text-[#FAFAFA]/80 sm:text-lg lg:col-span-6">
            <p className="about-reveal">
              I&apos;m Probin — a Hinglish AI creator and the co-founder of{' '}
              <strong className="font-semibold text-[#FAFAFA]">Skill 365</strong>, a channel that
              teaches free AI tools to non-tech people in short, simple lessons:{' '}
              <span className="text-[#FAFAFA]">&ldquo;Roz 1 minute, 1 naya AI skill.&rdquo;</span>
            </p>
            <p className="about-reveal">
              I write, research and produce every video myself, and build the animations in code
              (HTML/JS motion graphics rendered to video) instead of leaning on stock templates.
              Every fact-based video ships with its sources right in the description.
            </p>
            <p className="about-reveal text-[#9C9C9C]">
              My workflow stays concept-first: the idea, script and visual look are decided before
              any tool opens. Then AI coding agents like Claude Code and Google Antigravity build
              it — including this portfolio itself — while I direct and check every frame.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
