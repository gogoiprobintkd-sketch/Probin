import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import type { MutableRefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { EmberWindCanvas } from './EmberWindCanvas';

gsap.registerPlugin(ScrollTrigger);

const LiveBustCanvas = lazy(() => import('./LiveBustCanvas'));

interface HeroFilmProps {
  velocityRef: MutableRefObject<number>;
}

interface Manifest {
  desktopCount: number;
  mobileCount: number;
}

const HEADLINE_WORDS = ['I', 'turn', 'AI', 'into', 'stories', 'people', 'actually'];

export function HeroFilm({ velocityRef }: HeroFilmProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const framesRef = useRef<(HTMLImageElement | null)[]>([]);
  const currentFrameRef = useRef(0);

  const [firstFrameReady, setFirstFrameReady] = useState(false);
  const [loadPct, setLoadPct] = useState(0);
  const [loadFailed, setLoadFailed] = useState(false);
  const [mountLiveBust, setMountLiveBust] = useState(false);
  const [progress, setProgress] = useState(0);
  const [inView, setInView] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Helper: draw image with object-fit: cover math on DPR-aware canvas
  const drawCover = (img: HTMLImageElement) => {
    const canvas = canvasRef.current;
    if (!canvas || !img.complete || img.naturalWidth === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = Math.floor(canvas.clientWidth * dpr);
    const ch = Math.floor(canvas.clientHeight * dpr);
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }

    const imgRatio = img.naturalWidth / img.naturalHeight;
    const canvasRatio = cw / ch;
    let drawW = cw;
    let drawH = ch;
    let offsetX = 0;
    let offsetY = 0;

    if (canvasRatio > imgRatio) {
      drawH = cw / imgRatio;
      // Portrait mobile frames are already top-aligned around the face
      offsetY = window.innerWidth < 768 ? 0 : (ch - drawH) * 0.5;
    } else {
      drawW = ch * imgRatio;
      offsetX = (cw - drawW) * 0.5;
    }

    ctx.fillStyle = '#0A0908';
    ctx.fillRect(0, 0, cw, ch);
    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
  };

  // Load frame sequence (first 10 immediately, rest progressively)
  useEffect(() => {
    if (reducedMotion) {
      setFirstFrameReady(true);
      setProgress(1);
      return;
    }

    let cancelled = false;
    const isMobile = window.innerWidth < 768;
    const folder = isMobile ? 'mobile' : 'desktop';

    const loadFrame = (index: number): Promise<HTMLImageElement | null> =>
      new Promise((resolve) => {
        const img = new Image();
        const file = String(index + 1).padStart(4, '0') + '.webp';
        img.decoding = 'async';
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = `/seq/hero/${folder}/${file}`;
      });

    async function init() {
      try {
        const res = await fetch('/seq/hero/manifest.json');
        if (!res.ok) throw new Error('Manifest not found');
        const manifest: Manifest = await res.json();
        const total = isMobile ? manifest.mobileCount : manifest.desktopCount;
        if (!total || total < 1) throw new Error('Empty sequence');

        framesRef.current = new Array(total).fill(null);

        // Preload first 10 frames immediately
        const initialBatch = Math.min(10, total);
        let loaded = 0;

        await Promise.all(
          Array.from({ length: initialBatch }, (_, i) =>
            loadFrame(i).then((img) => {
              if (cancelled) return;
              framesRef.current[i] = img;
              loaded++;
              setLoadPct(Math.round((loaded / initialBatch) * 100));
              if (i === 0 && img) {
                drawCover(img);
                setFirstFrameReady(true);
              }
            })
          )
        );

        if (cancelled) return;
        if (!framesRef.current[0]) {
          setLoadFailed(true);
          setFirstFrameReady(true);
          return;
        }

        // Lazy-load the live 3D bust right after initial frames are ready
        setMountLiveBust(true);

        // Stream remaining frames progressively in chunks of 8
        const chunkSize = 8;
        for (let start = initialBatch; start < total; start += chunkSize) {
          if (cancelled) return;
          const end = Math.min(start + chunkSize, total);
          await Promise.all(
            Array.from({ length: end - start }, (_, offset) => {
              const idx = start + offset;
              return loadFrame(idx).then((img) => {
                if (cancelled) return;
                framesRef.current[idx] = img;
                if (currentFrameRef.current === idx && img) {
                  drawCover(img);
                }
              });
            })
          );
        }
      } catch {
        if (!cancelled) {
          setLoadFailed(true);
          setFirstFrameReady(true);
        }
      }
    }

    void init();

    const onResize = () => {
      const img = framesRef.current[currentFrameRef.current];
      if (img) drawCover(img);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelled = true;
      window.removeEventListener('resize', onResize);
    };
  }, [reducedMotion]);

  // GSAP ScrollTrigger pin + scrub
  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const isMobile = window.innerWidth < 768;
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top top',
        end: isMobile ? '+=160%' : '+=260%',
        pin: true,
        scrub: 0.8,
        onToggle: (self) => setInView(self.isActive),
        onUpdate: (self) => {
          const p = self.progress;
          setProgress(p);

          const frames = framesRef.current;
          if (frames.length > 0) {
            const idx = Math.min(frames.length - 1, Math.floor(p * (frames.length - 1)));
            currentFrameRef.current = idx;
            // Find nearest loaded frame if user scrubbed ahead fast
            let img = frames[idx];
            if (!img) {
              for (let k = idx - 1; k >= 0; k--) {
                if (frames[k]) {
                  img = frames[k];
                  break;
                }
              }
            }
            if (img) drawCover(img);
          }
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  // Live bust crossfade on final 14% of hero scroll (0.86 -> 0.98)
  const liveBustOpacity = reducedMotion
    ? 0
    : Math.max(0, Math.min(1, (progress - 0.86) / 0.12));

  // Sub-line and CTA buttons fade in once the tear has mostly opened (0.68 -> 0.86)
  const ctaOpacity = reducedMotion
    ? 1
    : Math.max(0, Math.min(1, (progress - 0.65) / 0.18));

  // Scroll hint fades out right after user starts scrolling
  const hintOpacity = reducedMotion ? 0 : Math.max(0, 1 - progress * 8);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative h-screen w-full overflow-hidden bg-[#0A0908]"
      aria-label="Hero showcase"
    >
      {/* Branded loader — only until frame 1 is ready */}
      {!firstFrameReady && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0A0908]">
          <div className="font-display text-2xl font-bold tracking-[-0.03em] text-[#FAFAFA]">
            Probin
          </div>
          <div className="mt-5 h-[2px] w-44 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full transition-all duration-150"
              style={{
                width: `${Math.max(12, loadPct)}%`,
                background: 'linear-gradient(90deg, #E8262B, #FF6B12, #FFC629)',
              }}
            />
          </div>
        </div>
      )}

      {/* Film 1 canvas (or static end-frame fallback for reduced-motion / load error) */}
      {reducedMotion || loadFailed ? (
        <img
          src="/stills/film1-end.webp"
          alt="Probin stylized 3D portrait in fiery sunset lighting"
          className="absolute inset-0 h-full w-full object-cover object-[72%_50%] md:object-center"
        />
      ) : (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 z-0 h-full w-full"
          aria-hidden="true"
        />
      )}

      {/* Lazy-loaded live 3D bust crossfading in seamlessly at the end of Film 1 */}
      {!reducedMotion && mountLiveBust && (
        <Suspense fallback={null}>
          <LiveBustCanvas variant="hero" active={inView} opacity={liveBustOpacity} />
        </Suspense>
      )}

      {/* Desktop left-side scrim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-15 hidden md:block"
        style={{
          background:
            'linear-gradient(90deg, rgba(10,9,8,0.86) 0%, rgba(10,9,8,0.52) 46%, rgba(10,9,8,0.06) 72%, rgba(10,9,8,0) 100%)',
        }}
      />

      {/* Mobile bottom-only scrim — keeps face/eyes in top ~55% completely clear */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-15 h-[56%] md:hidden"
        style={{
          background:
            'linear-gradient(to top, rgba(10,9,8,0.98) 0%, rgba(10,9,8,0.90) 58%, rgba(10,9,8,0.45) 82%, rgba(10,9,8,0) 100%)',
        }}
      />

      {/* Hero-only subtle ember wind layer reacting to scroll velocity */}
      <EmberWindCanvas velocityRef={velocityRef} active={inView} />

      {/* Real HTML text overlay — bottom ~45% on mobile, left column on desktop */}
      <div className="relative z-30 mx-auto flex h-full max-w-[1280px] flex-col justify-end px-6 pb-10 pt-24 md:justify-center md:px-10 md:pb-0 md:pt-28">
        <div className="max-w-[610px]">
          <p
            className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#FFC629] transition-opacity duration-500 md:mb-5"
            style={{ opacity: reducedMotion ? 1 : Math.min(1, 0.35 + progress * 2.5) }}
          >
            Skill 365 · AI Creator &amp; Storyteller
          </p>

          <h1
            aria-label="I turn AI into stories people actually finish."
            className="font-display text-[2.1rem] font-bold leading-[1.04] tracking-[-0.03em] text-[#FAFAFA] sm:text-5xl md:text-[4.15rem]"
          >
            {HEADLINE_WORDS.map((word, idx) => {
              const start = idx * 0.045;
              const wordAlpha = reducedMotion
                ? 1
                : idx < 3
                  ? 1
                  : Math.max(0.18, Math.min(1, (progress - start) / 0.12 + 0.18));
              const shiftY = reducedMotion ? 0 : (1 - wordAlpha) * 14;

              return (
                <span key={word} aria-hidden="true">
                  <span
                    className="inline-block transition-transform duration-150 will-change-transform"
                    style={{
                      opacity: wordAlpha,
                      transform: `translateY(${shiftY}px)`,
                    }}
                  >
                    {word}
                  </span>{' '}
                </span>
              );
            })}
            <span
              aria-hidden="true"
              className="font-serif-accent fire-text-sheen inline-block pr-2 text-[1.16em] font-normal leading-none"
              style={{
                opacity: reducedMotion ? 1 : Math.max(0.25, Math.min(1, (progress - 0.28) / 0.18 + 0.25)),
              }}
            >
              finish.
            </span>
          </h1>

          <p
            className="mt-4 max-w-[500px] text-sm leading-relaxed text-[#FAFAFA]/80 sm:text-lg md:mt-6"
            style={{
              opacity: ctaOpacity,
              transform: `translateY(${(1 - ctaOpacity) * 16}px)`,
              transition: 'transform 180ms ease-out',
            }}
          >
            Co-Founder of Skill 365 — Hinglish AI tutorials, data stories and history, animated in code.
          </p>

          <div
            className="mt-5 flex flex-wrap items-center gap-3.5 md:mt-8 md:gap-4"
            style={{
              opacity: ctaOpacity,
              transform: `translateY(${(1 - ctaOpacity) * 18}px)`,
              pointerEvents: ctaOpacity > 0.35 ? 'auto' : 'none',
            }}
          >
            <a
              href="#work"
              className="btn-fire inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold tracking-[-0.01em]"
            >
              See my work
              <span aria-hidden="true">→</span>
            </a>
            <a
              href="https://www.youtube.com/@Skill365PB"
              target="_blank"
              rel="noreferrer"
              aria-label="Skill 365 YouTube channel"
              title="YouTube — @Skill365PB"
              className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-[#0A0908]/45 text-[#FAFAFA] backdrop-blur-sm transition-all duration-300 hover:border-[#FF6B12] hover:text-[#FF6B12] hover:shadow-[0_0_20px_rgba(255,107,18,0.3)]"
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
              className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-[#0A0908]/45 text-[#FAFAFA] backdrop-blur-sm transition-all duration-300 hover:border-[#FF6B12] hover:text-[#FF6B12] hover:shadow-[0_0_20px_rgba(255,107,18,0.3)]"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
              </svg>
            </a>
          </div>
        </div>
      </div>

      {/* Subtle scroll cue at bottom-left */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-7 left-6 z-30 flex items-center gap-3 text-xs uppercase tracking-[0.18em] text-[#9C9C9C] md:left-10"
        style={{ opacity: hintOpacity }}
      >
        <span className="h-[1px] w-8 bg-gradient-to-r from-[#E8262B] via-[#FF6B12] to-[#FFC629]" />
        Scroll to enter
      </div>
    </section>
  );
}
