import { useState } from 'react';
import { Link } from 'react-router-dom';
import projectsData from '../data/projects.json';

export interface ProjectItem {
  slug: string;
  title: string;
  category: string;
  format: string;
  status: string;
  featured: boolean;
  outcome: string;
  idea: string;
  whatProbinDid: string;
  link: string;
  youtubeId?: string;
  sources: string;
  thumb: string | null;
}

const PROJECTS = projectsData as ProjectItem[];

const CATEGORIES = [
  'All',
  'Tutorials',
  'Data Stories',
  'History & Mystery',
  'Series',
  'Products',
] as const;

function StatusBadge({ status }: { status: string }) {
  const isPublished = status === 'Published';
  return (
    <span
      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-[0.08em] ${
        isPublished
          ? 'border-[#FFC629]/40 text-[#FFC629]'
          : 'border-white/15 text-[#9C9C9C]'
      }`}
    >
      {status}
    </span>
  );
}

function CardMedia({ project, featured }: { project: ProjectItem; featured?: boolean }) {
  if (project.thumb) {
    return (
      <img
        src={project.thumb}
        alt={project.title}
        loading="lazy"
        className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
      />
    );
  }

  // Designed black card with title in fire gradient — never a broken image
  return (
    <div className="flex h-full w-full flex-col justify-between bg-[#0A0908] p-6" style={{
      backgroundImage:
        'radial-gradient(circle at 82% 20%, rgba(255, 107, 18, 0.22) 0%, rgba(232, 38, 43, 0.10) 40%, rgba(10, 9, 8, 1) 80%)',
    }}>
      <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FFC629]">
        {project.category} · {project.format}
      </span>
      <span
        className={`font-display font-bold leading-tight tracking-[-0.02em] fire-text-sheen ${
          featured ? 'text-3xl' : 'text-xl'
        }`}
      >
        {project.title}
      </span>
    </div>
  );
}

export function WorkSection() {
  const [activeTab, setActiveTab] = useState<(typeof CATEGORIES)[number]>('All');

  const filtered =
    activeTab === 'All'
      ? PROJECTS
      : PROJECTS.filter((p) => p.category === activeTab);

  const featuredList = activeTab === 'All' ? filtered.filter((p) => p.featured) : [];
  const gridList = activeTab === 'All' ? filtered.filter((p) => !p.featured) : filtered;

  return (
    <section
      id="work"
      className="border-t border-white/10 bg-[#0A0908] px-6 py-32 md:px-10 md:py-44"
    >
      <div className="mx-auto max-w-[1280px]">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#FFC629]">
              03 — WORK
            </p>
            <h2 className="mt-4 font-display text-4xl font-bold tracking-[-0.03em] text-[#FAFAFA] sm:text-5xl">
              Selected Work
            </h2>
          </div>

          {/* Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="flex flex-wrap gap-2"
          >
            {CATEGORIES.map((cat) => {
              const active = activeTab === cat;
              return (
                <button
                  key={cat}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setActiveTab(cat)}
                  className={`rounded-full border px-4 py-2 text-xs font-medium tracking-[0.04em] transition-all duration-300 ${
                    active
                      ? 'border-[#FF6B12] bg-[#15110F] text-[#FFC629] shadow-[0_0_20px_rgba(255,107,18,0.22)]'
                      : 'border-white/10 bg-transparent text-[#9C9C9C] hover:border-white/25 hover:text-[#FAFAFA]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Featured 4 projects: 2 per row, 16:10 large cinematic cards */}
        {featuredList.length > 0 && (
          <div className="mt-14 grid grid-cols-1 gap-7 md:grid-cols-2">
            {featuredList.map((project) => (
              <Link
                key={project.slug}
                to={`/work/${project.slug}`}
                className="group relative block aspect-[16/10] overflow-hidden rounded-2xl border border-white/10 bg-[#15110F] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:border-[#FF6B12]/65 hover:shadow-[0_18px_48px_rgba(255,107,18,0.16)]"
              >
                <CardMedia project={project} featured />
                {/* Dark bottom gradient overlay */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(to top, rgba(10,9,8,0.96) 0%, rgba(10,9,8,0.68) 42%, rgba(10,9,8,0.08) 78%, rgba(10,9,8,0) 100%)',
                  }}
                />
                <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-white/15 bg-[#0A0908]/70 px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-[0.08em] text-[#FAFAFA]/85 backdrop-blur-sm">
                      {project.format}
                    </span>
                    <StatusBadge status={project.status} />
                  </div>
                  <h3 className="font-display text-xl font-bold leading-snug tracking-[-0.02em] text-[#FAFAFA] sm:text-2xl">
                    {project.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#FAFAFA]/75">
                    {project.outcome}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Remaining / Filtered projects: 3-column grid */}
        <div
          className={`grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 ${
            featuredList.length > 0 ? 'mt-10' : 'mt-14'
          }`}
        >
          {gridList.map((project) => (
            <Link
              key={project.slug}
              to={`/work/${project.slug}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#15110F] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:border-[#FF6B12]/60 hover:shadow-[0_14px_40px_rgba(255,107,18,0.14)]"
            >
              <div className="aspect-[16/10] w-full overflow-hidden border-b border-white/10 bg-[#0A0908]">
                <CardMedia project={project} />
              </div>
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-white/10 px-2.5 py-0.5 text-[11px] uppercase tracking-[0.06em] text-[#9C9C9C]">
                      {project.format}
                    </span>
                    <StatusBadge status={project.status} />
                  </div>
                  <h3 className="font-display text-lg font-semibold leading-snug tracking-[-0.02em] text-[#FAFAFA] transition-colors group-hover:text-[#FFC629]">
                    {project.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#9C9C9C]">
                    {project.outcome}
                  </p>
                </div>
                <div className="mt-5 text-xs font-medium uppercase tracking-[0.12em] text-[#FF6B12]">
                  View project →
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
