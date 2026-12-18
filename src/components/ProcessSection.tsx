import { useEffect, useRef, useState } from 'react';

const STEPS = [
  {
    num: '01',
    title: 'Research',
    subtitle: 'Sources first',
    desc: 'Every fact-based story starts with primary reports, datasets, or papers — verified before a single line is written.',
  },
  {
    num: '02',
    title: 'Script',
    subtitle: 'Hinglish',
    desc: 'Short sentences, clear metaphors, and a sharp hook so non-tech viewers stay all the way to the last frame.',
  },
  {
    num: '03',
    title: 'Create with AI',
    subtitle: 'Claude Code, Antigravity, code animation',
    desc: 'Custom HTML/JS motion graphics, live web builds, and directed AI visuals — never generic stock templates.',
  },
  {
    num: '04',
    title: 'Publish & learn',
    subtitle: 'Ship with sources',
    desc: 'Release with links in the description, study what audiences finish, and sharpen the next story.',
  },
];

export function ProcessSection() {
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
      { threshold: 0.06 }
    );
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <section
      id="process"
      ref={ref}
      className={`border-t border-white/10 bg-[#15110F] px-6 py-32 transition-all duration-700 ease-out md:px-10 md:py-44 ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
      }`}
    >
      <div className="mx-auto max-w-[1280px]">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#FFC629]">
          04 — PROCESS
        </p>
        <h2 className="mt-4 font-display text-4xl font-bold tracking-[-0.03em] text-[#FAFAFA] sm:text-5xl">
          How an idea becomes a story
        </h2>

        <div className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, i) => (
            <div
              key={step.num}
              className="process-step fire-border-card relative flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0A0908] p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_36px_rgba(255,107,18,0.14)]"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-display text-4xl font-bold tracking-[-0.03em] text-[#FFC629]">
                    {step.num}
                  </span>
                  {i < STEPS.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="hidden text-lg text-white/25 lg:inline"
                    >
                      →
                    </span>
                  )}
                </div>
                <h3 className="mt-6 font-display text-xl font-semibold text-[#FAFAFA]">
                  {step.title}
                </h3>
                <p className="mt-1 text-xs font-medium uppercase tracking-[0.14em] text-[#FF6B12]">
                  {step.subtitle}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-[#9C9C9C]">
                  {step.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
