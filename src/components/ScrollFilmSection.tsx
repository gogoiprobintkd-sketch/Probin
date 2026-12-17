import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface ScrollFilmSectionProps {
  id?: string;
  film: 'splash' | 'finale';
  fallbackImage: string;
  fallbackAlt: string;
  desktopScrollVh?: number;
  mobileScrollVh?: number;
  children: (state: { progress: number; inView: boolean; reducedMotion: boolean }) => React.ReactNode;
}

interface Manifest {
  desktopCount: number;
  mobileCount: number;
}

export function ScrollFilmSection({
  id,
  film,
  fallbackImage,
  fallbackAlt,
  desktopScrollVh = 180,
  mobileScrollVh = 130,
  children,
}: ScrollFilmSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const framesRef = useRef<(HTMLImageElement | null)[]>([]);
  const currentFrameRef = useRef(0);
  const progressRef = useRef(0);

  const [shouldLoad, setShouldLoad] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [progress, setProgress] = useState(0);
  const [inView, setInView] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Lazy-trigger frame loading only when user scrolls within 900px of this film
  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShouldLoad(true);
          obs.disconnect();
        }
      },
      { rootMargin: '900px 0px' }
    );
    obs.observe(sectionRef.current);
    return () => obs.disconnect();
  }, [reducedMotion]);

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
      offsetY = window.innerWidth < 768 ? 0 : (ch - drawH) * 0.5;
    } else {
      drawW = ch * imgRatio;
      offsetX = (cw - drawW) * 0.5;
    }

    ctx.fillStyle = '#0A0908';
    ctx.fillRect(0, 0, cw, ch);
    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
  };

  useEffect(() => {
    if (reducedMotion) {
      setProgress(1);
      return;
    }
    if (!shouldLoad) return;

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
        img.src = `/seq/${film}/${folder}/${file}`;
      });

    async function init() {
      try {
        const res = await fetch(`/seq/${film}/manifest.json`);
        if (!res.ok) throw new Error('Manifest missing');
        const manifest: Manifest = await res.json();
        const total = isMobile ? manifest.mobileCount : manifest.desktopCount;
        if (!total) throw new Error('Empty manifest');

        framesRef.current = new Array(total).fill(null);
        currentFrameRef.current = Math.min(
          total - 1,
          Math.floor(progressRef.current * (total - 1))
        );

        // Prioritize first, last, and currently scrolled target frame immediately
        const prioritySet = Array.from(new Set([0, total - 1, currentFrameRef.current]));
        await Promise.all(
          prioritySet.map((idx) =>
            loadFrame(idx).then((img) => {
              if (cancelled) return;
              framesRef.current[idx] = img;
              if (idx === currentFrameRef.current && img) {
                drawCover(img);
              }
            })
          )
        );

        const chunkSize = 16;
        for (let start = 0; start < total; start += chunkSize) {
          if (cancelled) return;
          const end = Math.min(start + chunkSize, total);
          await Promise.all(
            Array.from({ length: end - start }, (_, offset) => {
              const idx = start + offset;
              if (framesRef.current[idx]) return Promise.resolve();
              return loadFrame(idx).then((img) => {
                if (cancelled) return;
                framesRef.current[idx] = img;
                if (idx === currentFrameRef.current && img) {
                  drawCover(img);
                }
              });
            })
          );
        }

        if (!framesRef.current[0] && !cancelled) {
          setLoadFailed(true);
        }
      } catch {
        if (!cancelled) setLoadFailed(true);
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
  }, [film, reducedMotion, shouldLoad]);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const isMobile = window.innerWidth < 768;
    const endPct = isMobile ? mobileScrollVh : desktopScrollVh;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top top',
        end: `+=${endPct}%`,
        pin: true,
        scrub: 0.8,
        onToggle: (self) => setInView(self.isActive),
        onUpdate: (self) => {
          const p = self.progress;
          progressRef.current = p;
          setProgress(p);
          const frames = framesRef.current;
          if (frames.length > 0) {
            const idx = Math.min(frames.length - 1, Math.floor(p * (frames.length - 1)));
            currentFrameRef.current = idx;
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
  }, [desktopScrollVh, mobileScrollVh, reducedMotion]);

  return (
    <section
      id={id}
      ref={sectionRef}
      className="relative h-screen w-full overflow-hidden bg-[#0A0908]"
    >
      {reducedMotion || loadFailed ? (
        <img
          src={fallbackImage}
          alt={fallbackAlt}
          className="absolute inset-0 h-full w-full object-cover"
          loading="lazy"
        />
      ) : (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 z-0 h-full w-full"
          aria-hidden="true"
        />
      )}

      {children({ progress, inView, reducedMotion })}
    </section>
  );
}
