import { useEffect, useRef } from 'react';
import type { MutableRefObject } from 'react';

interface EmberWindCanvasProps {
  velocityRef: MutableRefObject<number>;
  active: boolean;
}

interface Ember {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  phase: number;
  hue: 'red' | 'orange' | 'yellow';
}

export function EmberWindCanvas({ velocityRef, active }: EmberWindCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !active) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const count = width < 768 ? 90 : 190;
    const hues: Ember['hue'][] = ['yellow', 'orange', 'orange', 'red'];
    const embers: Ember[] = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: 0.45 + Math.random() * 1.4,
      vy: -(0.12 + Math.random() * 0.45),
      r: 0.8 + Math.random() * 2.1,
      alpha: 0.25 + Math.random() * 0.65,
      phase: Math.random() * Math.PI * 2,
      hue: hues[Math.floor(Math.random() * hues.length)],
    }));

    let rafId = 0;
    let t = 0;

    const tick = () => {
      if (!document.hidden) {
        t += 0.016;
        ctx.clearRect(0, 0, width, height);

        // Faster scroll = stronger gust left -> right
        const gust = Math.min(14, Math.abs(velocityRef.current) * 0.22);

        for (let i = 0; i < embers.length; i++) {
          const e = embers[i];
          e.x += e.vx + gust * (0.4 + e.r * 0.25);
          e.y += e.vy + Math.sin(t * 1.8 + e.phase) * 0.35 - gust * 0.08;

          if (e.x > width + 16) {
            e.x = -12;
            e.y = Math.random() * height;
          }
          if (e.y < -16) {
            e.y = height + 12;
            e.x = Math.random() * width;
          }

          const flicker = 0.65 + 0.35 * Math.sin(t * 4.2 + e.phase);
          const a = e.alpha * flicker;

          const color =
            e.hue === 'yellow'
              ? `rgba(255, 198, 41, ${a})`
              : e.hue === 'orange'
                ? `rgba(255, 107, 18, ${a})`
                : `rgba(232, 38, 43, ${a})`;

          ctx.beginPath();
          ctx.fillStyle = color;
          ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [active, velocityRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 h-full w-full"
    />
  );
}
