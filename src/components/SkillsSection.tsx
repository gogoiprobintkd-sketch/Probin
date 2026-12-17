import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

interface ProofLink {
  label: string;
  to: string;
  isAnchor?: boolean;
}

interface SkillItem {
  title: string;
  description: string;
  proofs: ProofLink[];
  icon: React.ReactNode;
}

const SKILLS: SkillItem[] = [
  {
    title: 'AI Video Generation',
    description:
      'Concept-first AI videos: I shape the idea, the script and the look, then direct AI to make it — explainers, stories and Shorts, animated in code with Claude.',
    proofs: [
      { label: 'Free AI Job Kit', to: '/work/free-ai-job-kit' },
      { label: 'Ahom Kingdom', to: '/work/ahom-kingdom' },
      { label: 'Roopkund', to: '/work/roopkund' },
    ],
    icon: (
      <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
        <rect x="2" y="4" width="20" height="16" rx="2.5" />
        <polygon points="10,9 16,12 10,15" />
      </svg>
    ),
  },
  {
    title: 'Apps & Websites with AI',
    description:
      'Working apps and websites built with Claude Code and Antigravity — from plan to a live link.',
    proofs: [
      { label: 'This portfolio', to: '#hero', isAnchor: true },
      { label: 'Online Selling Guide', to: '/work/online-selling-guide' },
      { label: 'Seller Profit App', to: '/work/seller-profit-app' },
    ],
    icon: (
      <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
        <line x1="14" y1="4" x2="10" y2="20" />
      </svg>
    ),
  },
  {
    title: 'Ebooks & Digital Products',
    description: 'Ebooks, prompt packs and templates people can download, use and buy.',
    proofs: [
      { label: 'Panchatantra', to: '/work/panchatantra' },
      { label: 'Free AI Job Kit', to: '/work/free-ai-job-kit' },
      { label: 'Automation Recipes', to: '/work/automation-recipes' },
    ],
    icon: (
      <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M4 19.5A2.5 2.5 0 016.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" />
      </svg>
    ),
  },
  {
    title: 'No-code Automation',
    description: 'Multi-app automations in Zapier and Make that run on their own.',
    proofs: [
      { label: 'Zapier AI Agent', to: '/work/zapier-ai-agent' },
      { label: 'Automation Recipes', to: '/work/automation-recipes' },
    ],
    icon: (
      <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
        <circle cx="6" cy="6" r="3" />
        <circle cx="18" cy="18" r="3" />
        <circle cx="18" cy="6" r="3" />
        <path d="M9 6h6M18 9v6M6 9v3a6 6 0 006 6h3" />
      </svg>
    ),
  },
  {
    title: 'Research & Hinglish Scriptwriting',
    description: 'Every fact checked against a source, then told simply in Hinglish.',
    proofs: [
      { label: 'Broken Ladder', to: '/work/broken-ladder' },
      { label: 'Freshers First Job', to: '/work/freshers-first-job' },
      { label: 'Brands Drop AI Ads', to: '/work/brands-drop-ai-ads' },
    ],
    icon: (
      <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z" />
      </svg>
    ),
  },
  {
    title: 'Thumbnails, Covers & 3D Assets',
    description: 'Bold thumbnails, brand kits and 3D models — like the 3D me on this page.',
    proofs: [
      { label: 'Skill 365 Intro', to: '/work/skill365-intro' },
      { label: 'Skydive ka Sach', to: '/work/skydive-ka-sach' },
    ],
    icon: (
      <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
        <polygon points="12 2 2 7 12 12 22 7 12 2" />
        <polyline points="2 17 12 22 22 17" />
        <polyline points="2 12 12 17 22 12" />
      </svg>
    ),
  },
];

const TOOLS: { name: string; primary?: boolean; icon: React.ReactNode }[] = [
  {
    name: 'Claude Code',
    primary: true,
    icon: (
      <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
      </svg>
    ),
  },
  {
    name: 'Antigravity',
    primary: true,
    icon: (
      <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3l8 16-8-4-8 4 8-16z" />
      </svg>
    ),
  },
  {
    name: 'Claude',
    icon: (
      <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2l1.6 6.2L19.5 6l-3.7 5.2L22 12l-6.2 1.6 3.7 5.2-5.9-2.2L12 22l-1.6-6.2-5.9 2.2 3.7-5.2L2 12l6.2-1.6L4.5 6l5.9 2.2L12 2z" />
      </svg>
    ),
  },
  {
    name: 'Gemini',
    icon: (
      <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2C12.8 7.6 16.4 11.2 22 12c-5.6.8-9.2 4.4-10 10-.8-5.6-4.4-9.2-10-10 5.6-.8 9.2-4.4 10-10z" />
      </svg>
    ),
  },
  {
    name: 'Google AI Studio',
    icon: (
      <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="4" />
        <path d="M12 7c.5 2.8 2.2 4.5 5 5-2.8.5-4.5 2.2-5 5-.5-2.8-2.2-4.5-5-5 2.8-.5 4.5-2.2 5-5z" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    name: 'Zapier',
    icon: (
      <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
        <path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4" />
      </svg>
    ),
  },
  {
    name: 'Make.com',
    icon: (
      <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="currentColor">
        <rect x="3" y="5" width="4" height="14" rx="1.5" transform="rotate(-14 5 12)" />
        <rect x="10" y="5" width="4" height="14" rx="1.5" transform="rotate(-14 12 12)" />
        <rect x="17" y="5" width="4" height="14" rx="1.5" transform="rotate(-14 19 12)" />
      </svg>
    ),
  },
  {
    name: 'Netlify',
    icon: (
      <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
        <polygon points="12 2 22 12 12 22 2 12 12 2" />
        <path d="M8.5 12h7M12 8.5v7" />
      </svg>
    ),
  },
  {
    name: 'Tripo',
    icon: (
      <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
        <path d="M12 2l8.5 5v10L12 22l-8.5-5V7L12 2z" />
        <path d="M12 22V12M20.5 7L12 12 3.5 7" />
      </svg>
    ),
  },
  {
    name: 'Three.js',
    icon: (
      <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
        <polygon points="12 3 21 19 3 19 12 3" />
        <polygon points="12 11 16.5 19 7.5 19 12 11" />
      </svg>
    ),
  },
  {
    name: 'GSAP',
    icon: (
      <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M13 2L4 14h7l-1 8 10-12h-7l0-8z" />
      </svg>
    ),
  },
];

export function SkillsSection() {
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
      id="skills"
      ref={ref}
      className={`border-t border-white/10 bg-[#15110F] px-6 py-32 transition-all duration-700 ease-out md:px-10 md:py-44 ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
      }`}
    >
      <div className="mx-auto max-w-[1280px]">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#FFC629]">
          02 — SKILLS
        </p>
        <h2 className="mt-4 font-display text-4xl font-bold tracking-[-0.03em] text-[#FAFAFA] sm:text-5xl">
          What I&apos;m great at
        </h2>

        {/* Tidy 3x2 grid of equal-height cards */}
        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {SKILLS.map((skill) => (
            <article
              key={skill.title}
              className="skill-card group flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0A0908] p-7 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:border-[#FF6B12]/60 hover:shadow-[0_14px_40px_rgba(255,107,18,0.12)]"
            >
              <div>
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-[#15110F] text-[#FF6B12] transition-transform duration-500 ease-out group-hover:scale-110 group-hover:rotate-6">
                  {skill.icon}
                </div>
                <h3 className="mt-6 font-display text-xl font-semibold tracking-[-0.02em] text-[#FAFAFA]">
                  {skill.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#9C9C9C]">
                  {skill.description}
                </p>
              </div>

              <div className="mt-7 flex flex-wrap gap-2 border-t border-white/10 pt-5">
                {skill.proofs.map((proof) =>
                  proof.isAnchor ? (
                    <a
                      key={proof.label}
                      href={proof.to}
                      className="rounded-full border border-white/10 px-3 py-1 text-xs text-[#9C9C9C] transition-colors hover:border-[#FF6B12]/60 hover:text-[#FFC629]"
                    >
                      {proof.label}
                    </a>
                  ) : (
                    <Link
                      key={proof.label}
                      to={proof.to}
                      className="rounded-full border border-white/10 px-3 py-1 text-xs text-[#9C9C9C] transition-colors hover:border-[#FF6B12]/60 hover:text-[#FFC629]"
                    >
                      {proof.label}
                    </Link>
                  )
                )}
              </div>
            </article>
          ))}
        </div>

        {/* Tool stack with logos — core tools highlighted in yellow */}
        <div className="mt-14 flex flex-wrap items-center gap-3 border-t border-white/10 pt-8">
          {TOOLS.map((tool) => (
            <span
              key={tool.name}
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium tracking-[0.02em] transition-colors ${
                tool.primary
                  ? 'border-[#FFC629]/35 bg-[#0A0908] text-[#FFC629]'
                  : 'border-white/10 bg-[#0A0908]/60 text-[#9C9C9C] hover:border-white/25 hover:text-[#FAFAFA]'
              }`}
            >
              {tool.icon}
              <span>{tool.name}</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
