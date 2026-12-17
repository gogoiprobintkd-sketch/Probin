import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import projectsData from '../data/projects.json';
import type { ProjectItem } from '../components/WorkSection';

const PROJECTS = projectsData as ProjectItem[];

export function ProjectDetail() {
  const { slug } = useParams<{ slug: string }>();
  const idx = PROJECTS.findIndex((p) => p.slug === slug);
  const project = idx >= 0 ? PROJECTS[idx] : null;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (!project) {
    return (
      <main className="mx-auto flex min-h-screen max-w-[1040px] flex-col items-start justify-center px-6 py-32 md:px-10">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#FFC629]">404</p>
        <h1 className="mt-4 font-display text-4xl font-bold text-[#FAFAFA]">Project not found</h1>
        <Link
          to="/"
          className="mt-8 inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 text-sm font-medium text-[#FAFAFA] transition-colors hover:border-[#FF6B12] hover:text-[#FFC629]"
        >
          ← Back to portfolio
        </Link>
      </main>
    );
  }

  const prevProject = PROJECTS[(idx - 1 + PROJECTS.length) % PROJECTS.length];
  const nextProject = PROJECTS[(idx + 1) % PROJECTS.length];
  const hasRealLink = Boolean(project.link && project.link.startsWith('http'));
  const hasRealSource = Boolean(project.sources && project.sources.startsWith('http'));

  return (
    <main className="min-h-screen bg-[#0A0908] px-6 pb-24 pt-28 md:px-10 md:pt-36">
      <div className="mx-auto max-w-[1040px]">
        <Link
          to="/#work"
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#9C9C9C] transition-colors hover:text-[#FFC629]"
        >
          ← Back to Selected Work
        </Link>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#FFC629]">
            {project.category}
          </span>
          <span className="text-white/20">·</span>
          <span className="text-xs uppercase tracking-[0.12em] text-[#9C9C9C]">
            {project.format}
          </span>
          <span className="rounded-full border border-white/15 px-3 py-0.5 text-[11px] uppercase tracking-[0.08em] text-[#FAFAFA]/80">
            {project.status}
          </span>
        </div>

        <h1 className="mt-5 font-display text-3xl font-bold leading-[1.08] tracking-[-0.03em] text-[#FAFAFA] sm:text-5xl">
          {project.title}
        </h1>

        {/* Full-width cover or embedded YouTube video */}
        <div className="mt-10 overflow-hidden rounded-2xl border border-white/10 bg-[#15110F]">
          {project.youtubeId ? (
            <div className="aspect-video w-full">
              <iframe
                src={`https://www.youtube.com/embed/${project.youtubeId}`}
                title={project.title}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : project.thumb ? (
            <img
              src={project.thumb}
              alt={project.title}
              className="aspect-video w-full object-cover"
            />
          ) : (
            <div
              className="flex aspect-video w-full flex-col justify-end p-8 sm:p-12"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 80% 20%, rgba(255, 107, 18, 0.28) 0%, rgba(232, 38, 43, 0.12) 45%, rgba(10, 9, 8, 1) 82%)',
              }}
            >
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#FFC629]">
                {project.category} · {project.format}
              </span>
              <span className="mt-3 max-w-2xl font-display text-3xl font-bold tracking-[-0.02em] fire-text-sheen sm:text-5xl">
                {project.title}
              </span>
            </div>
          )}
        </div>

        {/* Calm 3-block narrative: Idea, What Probin Did, Outcome */}
        <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-[#15110F] p-7">
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#FFC629]">
              The Idea
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#FAFAFA]/85">{project.idea}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#15110F] p-7">
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#FFC629]">
              What Probin Did
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#FAFAFA]/85">
              {project.whatProbinDid}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#15110F] p-7">
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#FFC629]">
              Outcome
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#FAFAFA]/85">{project.outcome}</p>
          </div>
        </div>

        {/* Watch & Sources bar */}
        <div className="mt-10 flex flex-wrap items-center gap-4 border-t border-white/10 pt-8">
          {hasRealLink ? (
            <a
              href={project.link}
              target="_blank"
              rel="noreferrer"
              className="btn-fire inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold"
            >
              Watch / Open project ↗
            </a>
          ) : (
            <Link
              to="/#contact"
              className="btn-fire inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold"
            >
              Contact Probin
            </Link>
          )}

          {hasRealSource ? (
            <a
              href={project.sources}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3.5 text-sm font-medium text-[#FAFAFA] transition-colors hover:border-[#FF6B12] hover:text-[#FFC629]"
            >
              View Sources ↗
            </a>
          ) : project.sources ? (
            <Link
              to="/#contact"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3.5 text-sm font-medium text-[#FAFAFA] transition-colors hover:border-[#FF6B12] hover:text-[#FFC629]"
            >
              Sources: Contact Probin
            </Link>
          ) : null}
        </div>

        {/* Prev / Next navigation */}
        <div className="mt-20 grid grid-cols-1 gap-5 border-t border-white/10 pt-10 sm:grid-cols-2">
          <Link
            to={`/work/${prevProject.slug}`}
            className="group rounded-2xl border border-white/10 bg-[#15110F] p-6 transition-all hover:border-[#FF6B12]/60"
          >
            <span className="text-xs uppercase tracking-[0.16em] text-[#9C9C9C]">
              ← Previous project
            </span>
            <p className="mt-2 font-display text-lg font-semibold text-[#FAFAFA] transition-colors group-hover:text-[#FFC629]">
              {prevProject.title}
            </p>
          </Link>

          <Link
            to={`/work/${nextProject.slug}`}
            className="group rounded-2xl border border-white/10 bg-[#15110F] p-6 text-right transition-all hover:border-[#FF6B12]/60"
          >
            <span className="text-xs uppercase tracking-[0.16em] text-[#9C9C9C]">
              Next project →
            </span>
            <p className="mt-2 font-display text-lg font-semibold text-[#FAFAFA] transition-colors group-hover:text-[#FFC629]">
              {nextProject.title}
            </p>
          </Link>
        </div>
      </div>

      <footer className="mx-auto mt-24 max-w-[1040px] border-t border-white/10 pt-8 text-center text-sm text-[#9C9C9C]">
        © Probin — I use AI like ancient people used hammer and chisel.
      </footer>
    </main>
  );
}
