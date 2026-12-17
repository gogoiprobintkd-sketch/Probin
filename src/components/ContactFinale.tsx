import { lazy, Suspense } from 'react';
import { ScrollFilmSection } from './ScrollFilmSection';

const LiveBustCanvas = lazy(() => import('./LiveBustCanvas'));

export function ContactFinale() {
  return (
    <div id="contact">
      <ScrollFilmSection
        film="finale"
        fallbackImage="/stills/film3-end.webp"
        fallbackAlt="Probin rising into sunrise with glowing ring behind head"
        desktopScrollVh={180}
        mobileScrollVh={130}
      >
        {({ progress, inView, reducedMotion }) => {
          const liveOpacity = reducedMotion
            ? 0
            : Math.max(0, Math.min(1, (progress - 0.82) / 0.14));
          const ctaOpacity = reducedMotion
            ? 1
            : Math.max(0, Math.min(1, (progress - 0.68) / 0.22));
          const mountLive = !reducedMotion && progress > 0.35;

          return (
            <>
              {/* Lazy-loaded live 3D bust centered for finale hand-off */}
              {mountLive && (
                <Suspense fallback={null}>
                  <LiveBustCanvas variant="finale" active={inView} opacity={liveOpacity} />
                </Suspense>
              )}

              {/* Bottom gradient scrim starting below chin so Contact CTA never overlaps the face */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[48%]"
                style={{
                  background:
                    'linear-gradient(to top, rgba(10,9,8,0.98) 0%, rgba(10,9,8,0.92) 55%, rgba(10,9,8,0) 100%)',
                }}
              />

              {/* Contact CTA sitting cleanly below the chin (bottom ~44% of viewport) */}
              <div
                className="relative z-30 mx-auto flex h-full max-w-[1280px] flex-col items-center justify-end px-6 pb-8 text-center md:px-10 md:pb-10"
                style={{
                  opacity: ctaOpacity,
                  transform: `translateY(${(1 - ctaOpacity) * 18}px)`,
                  pointerEvents: ctaOpacity > 0.35 ? 'auto' : 'none',
                }}
              >
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#FFC629]">
                  05 — CONTACT
                </p>
                <h2 className="mt-2.5 max-w-xl font-display text-2xl font-bold leading-tight tracking-[-0.03em] text-[#FAFAFA] sm:text-4xl">
                  Want a cinematic portfolio like this?{' '}
                  <span className="font-serif-accent fire-text-sheen font-normal">
                    Let&apos;s build yours.
                  </span>
                </h2>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-3.5">
                  <a
                    href="mailto:gogoi.probin.tkd@gmail.com"
                    className="btn-fire inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-semibold"
                  >
                    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z" />
                    </svg>
                    <span>gogoi.probin.tkd@gmail.com</span>
                  </a>
                  <a
                    href="https://wa.me/919148291679"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="WhatsApp"
                    className="inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-[#0A0908]/50 px-6 py-3.5 text-sm font-medium text-[#FAFAFA] backdrop-blur-sm transition-colors hover:border-[#FF6B12] hover:text-[#FFC629]"
                  >
                    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M20.52 3.48A11.86 11.86 0 0 0 12.05 0C5.49 0 .16 5.33.16 11.89c0 2.1.55 4.15 1.59 5.95L0 24l6.33-1.66a11.84 11.84 0 0 0 5.71 1.46h.01c6.56 0 11.89-5.33 11.89-11.89 0-3.18-1.24-6.16-3.42-8.43zM12.05 21.8a9.87 9.87 0 0 1-5.04-1.38l-.36-.21-3.76.99 1-3.66-.24-.38a9.87 9.87 0 0 1-1.51-5.27c0-5.46 4.44-9.9 9.91-9.9 2.64 0 5.13 1.03 7 2.9a9.84 9.84 0 0 1 2.9 7c0 5.47-4.44 9.91-9.9 9.91zm5.43-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.21 5.09 4.5.71.31 1.27.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35z" />
                    </svg>
                    <span>WhatsApp</span>
                  </a>
                </div>

                <div className="mt-6 flex items-center gap-4">
                  <a
                    href="https://www.youtube.com/@Skill365PB"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Skill 365 YouTube channel"
                    title="YouTube — @Skill365PB"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#0A0908]/60 text-[#FAFAFA] transition-all duration-300 hover:border-[#FF6B12] hover:text-[#FF6B12] hover:shadow-[0_0_20px_rgba(255,107,18,0.3)]"
                  >
                    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                    </svg>
                  </a>
                  <a
                    href="https://www.instagram.com/_skill_365/"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Skill 365 Instagram profile"
                    title="Instagram — @_skill_365"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#0A0908]/60 text-[#FAFAFA] transition-all duration-300 hover:border-[#FF6B12] hover:text-[#FF6B12] hover:shadow-[0_0_20px_rgba(255,107,18,0.3)]"
                  >
                    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                    </svg>
                  </a>
                </div>
              </div>
            </>
          );
        }}
      </ScrollFilmSection>

      <footer className="border-t border-white/10 bg-[#0A0908] px-6 py-8 text-center text-sm text-[#9C9C9C] md:px-10">
        © Probin — I use AI like ancient people used hammer and chisel.
      </footer>
    </div>
  );
}
