import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright-core';

const WORKSPACE = path.resolve('.');
const END_STILL = path.join(WORKSPACE, 'public', 'stills', 'film1-end.png');
const OUT_BASE = path.join(WORKSPACE, 'public', 'seq', 'hero');
const DESKTOP_DIR = path.join(OUT_BASE, 'desktop');
const MOBILE_DIR = path.join(OUT_BASE, 'mobile');
const TMP_PNG_DIR = path.join(OUT_BASE, '_tmp_png');

fs.rmSync(DESKTOP_DIR, { recursive: true, force: true });
fs.rmSync(MOBILE_DIR, { recursive: true, force: true });
fs.rmSync(TMP_PNG_DIR, { recursive: true, force: true });
fs.mkdirSync(DESKTOP_DIR, { recursive: true });
fs.mkdirSync(MOBILE_DIR, { recursive: true });
fs.mkdirSync(TMP_PNG_DIR, { recursive: true });

const TOTAL_FRAMES = 72; // 3 seconds @ 24fps
const endStillB64 = fs.readFileSync(END_STILL).toString('base64');

const browser = await chromium.launch({
  executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  headless: true,
});

try {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await page.setContent(`
    <html><body style="margin:0;background:#0A0908;overflow:hidden;">
    <canvas id="c" width="1920" height="1080"></canvas>
    <script>
      const canvas = document.getElementById('c');
      const ctx = canvas.getContext('2d');
      const W = 1920, H = 1080;

      // Deterministic pseudo-random for jagged torn-paper edge & embers
      function seeded(seed) {
        let s = seed % 2147483647;
        if (s <= 0) s += 2147483646;
        return () => (s = (s * 16807) % 2147483647) / 2147483647;
      }

      const rand = seeded(365);
      const embers = Array.from({ length: 140 }, () => ({
        x0: rand() * W,
        y0: rand() * H,
        vx: 220 + rand() * 520,
        vy: -30 - rand() * 140,
        r: 1.2 + rand() * 3.4,
        phase: rand() * Math.PI * 2,
        alpha: 0.35 + rand() * 0.65,
      }));

      // Jagged edge profile (vertical tear centered around x = 1320)
      const STEPS = 64;
      const jagL = Array.from({ length: STEPS + 1 }, (_, i) => {
        const t = i / STEPS;
        return Math.sin(t * 19.3) * 26 + Math.cos(t * 47.1) * 14 + Math.sin(t * 91.7) * 7;
      });
      const jagR = Array.from({ length: STEPS + 1 }, (_, i) => {
        const t = i / STEPS;
        return Math.cos(t * 23.1) * 26 + Math.sin(t * 53.7) * 14 + Math.cos(t * 83.3) * 7;
      });

      let endImg = null;
      window.initImage = (b64) => new Promise((res) => {
        const img = new Image();
        img.onload = () => { endImg = img; res(true); };
        img.src = 'data:image/png;base64,' + b64;
      });

      function easeOutCubic(x) { return 1 - Math.pow(1 - x, 3); }
      function easeInOutCubic(x) { return x < 0.5 ? 4*x*x*x : 1 - Math.pow(-2*x+2, 3)/2; }

      function buildTearPath(cx, halfW, topY, botY, jagScale) {
        ctx.beginPath();
        // Left jagged edge (top -> bottom)
        for (let i = 0; i <= STEPS; i++) {
          const u = i / STEPS;
          const y = topY + (botY - topY) * u;
          // Taper tips smoothly at top and bottom when tear is narrow
          const tip = Math.sin(u * Math.PI);
          const x = cx - halfW * (0.25 + 0.75 * Math.pow(tip, 0.35)) + jagL[i] * jagScale * tip;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        // Right jagged edge (bottom -> top)
        for (let i = STEPS; i >= 0; i--) {
          const u = i / STEPS;
          const y = topY + (botY - topY) * u;
          const tip = Math.sin(u * Math.PI);
          const x = cx + halfW * (0.25 + 0.75 * Math.pow(tip, 0.35)) + jagR[i] * jagScale * tip;
          ctx.lineTo(x, y);
        }
        ctx.closePath();
      }

      window.renderFrame = (idx, total) => {
        const p = idx / (total - 1); // 0 .. 1

        // Base pure black void
        ctx.fillStyle = '#0A0908';
        ctx.fillRect(0, 0, W, H);

        // Tear progression: starts opening at p = 0.08, fills full screen by p = 0.88
        const tearP = Math.max(0, Math.min(1, (p - 0.08) / 0.80));
        const easedTear = easeInOutCubic(tearP);

        if (tearP > 0) {
          // Tear center starts right-of-center (1330px) and expands across full 1920px
          const cx = 1330 - easedTear * 370;
          const halfW = easedTear * 1450;
          const spanH = Math.min(1, tearP * 2.2);
          const topY = H * 0.48 - (H * 0.62) * easeOutCubic(spanH);
          const botY = H * 0.48 + (H * 0.68) * easeOutCubic(spanH);
          const jagScale = (1 - Math.max(0, (tearP - 0.75) / 0.25)) * (0.4 + 0.9 * Math.sin(tearP * Math.PI));

          // 1. Clipped fiery sunset + bust inside the tear (with subtle camera push-in)
          ctx.save();
          if (tearP < 0.99) {
            buildTearPath(cx, halfW, topY, botY, jagScale);
            ctx.clip();
          }
          // Subtle push-in from 1.09 -> 1.00 as we approach the live 3D bust handoff
          const zoom = 1.09 - 0.09 * easeOutCubic(p);
          const drawW = W * zoom;
          const drawH = H * zoom;
          const dx = (W - drawW) * 0.62;
          const dy = (H - drawH) * 0.45;
          ctx.drawImage(endImg, dx, dy, drawW, drawH);

          // Warm inner fire vignette while tear is opening
          if (tearP < 0.95) {
            const innerGlow = ctx.createRadialGradient(1320, 500, 120, 1320, 500, 900);
            innerGlow.addColorStop(0, 'rgba(255, 198, 41, 0)');
            innerGlow.addColorStop(1, 'rgba(232, 38, 43, ' + (0.28 * (1 - tearP)) + ')');
            ctx.fillStyle = innerGlow;
            ctx.fillRect(0, 0, W, H);
          }
          ctx.restore();

          // 2. Burning torn-paper glowing edge (red -> orange -> yellow)
          if (tearP > 0.01 && tearP < 0.98) {
            const edgeAlpha = Math.sin(tearP * Math.PI);
            ctx.save();
            // Outer red char glow
            buildTearPath(cx, halfW, topY, botY, jagScale);
            ctx.strokeStyle = 'rgba(232, 38, 43, ' + (0.85 * edgeAlpha) + ')';
            ctx.lineWidth = 22;
            ctx.shadowColor = '#E8262B';
            ctx.shadowBlur = 42;
            ctx.stroke();

            // Mid orange flame
            buildTearPath(cx, halfW, topY, botY, jagScale);
            ctx.strokeStyle = 'rgba(255, 107, 18, ' + (0.95 * edgeAlpha) + ')';
            ctx.lineWidth = 9;
            ctx.shadowColor = '#FF6B12';
            ctx.shadowBlur = 20;
            ctx.stroke();

            // Inner hot yellow ember line
            buildTearPath(cx, halfW, topY, botY, jagScale);
            ctx.strokeStyle = 'rgba(255, 198, 41, ' + (0.95 * edgeAlpha) + ')';
            ctx.lineWidth = 2.5;
            ctx.shadowColor = '#FFC629';
            ctx.shadowBlur = 10;
            ctx.stroke();
            ctx.restore();
          }
        }

        // 3. Drifting embers blowing left -> right
        for (const e of embers) {
          const x = (e.x0 + e.vx * p) % (W + 40) - 20;
          const y = (e.y0 + e.vy * p + Math.sin(p * 10 + e.phase) * 18 + H) % H;
          const a = e.alpha * (0.45 + 0.55 * (1 - Math.abs(p - 0.5)));
          const g = ctx.createRadialGradient(x, y, 0, x, y, e.r * 3.5);
          g.addColorStop(0, 'rgba(255, 198, 41, ' + a + ')');
          g.addColorStop(0.45, 'rgba(255, 107, 18, ' + (a * 0.65) + ')');
          g.addColorStop(1, 'rgba(232, 38, 43, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(x, y, e.r * 3.5, 0, Math.PI * 2);
          ctx.fill();
        }

        return canvas.toDataURL('image/png');
      };
    </script></body></html>
  `);

  await page.evaluate((b64) => window.initImage(b64), endStillB64);

  for (let i = 0; i < TOTAL_FRAMES; i++) {
    const dataUrl = await page.evaluate(([idx, tot]) => window.renderFrame(idx, tot), [i, TOTAL_FRAMES]);
    const fileName = String(i + 1).padStart(4, '0') + '.png';
    fs.writeFileSync(
      path.join(TMP_PNG_DIR, fileName),
      Buffer.from(dataUrl.replace(/^data:image\/png;base64,/, ''), 'base64')
    );
  }
  await page.close();
} finally {
  await browser.close();
}

console.log('Converting 72 PNGs -> desktop (1920px) and mobile (1080px, every 2nd frame) WebP...');

execFileSync('ffmpeg', [
  '-y',
  '-framerate', '24',
  '-i', path.join(TMP_PNG_DIR, '%04d.png'),
  '-c:v', 'libwebp',
  '-quality', '80',
  path.join(DESKTOP_DIR, '%04d.webp'),
], { stdio: 'inherit' });

execFileSync('ffmpeg', [
  '-y',
  '-framerate', '24',
  '-i', path.join(TMP_PNG_DIR, '%04d.png'),
  '-vf', 'select=not(mod(n\\,2)),setpts=N/FRAME_RATE/TB,scale=1080:-1:flags=lanczos',
  '-vsync', 'vfr',
  '-c:v', 'libwebp',
  '-quality', '78',
  path.join(MOBILE_DIR, '%04d.webp'),
], { stdio: 'inherit' });

fs.rmSync(TMP_PNG_DIR, { recursive: true, force: true });

const desktopCount = fs.readdirSync(DESKTOP_DIR).filter((f) => f.endsWith('.webp')).length;
const mobileCount = fs.readdirSync(MOBILE_DIR).filter((f) => f.endsWith('.webp')).length;
fs.writeFileSync(
  path.join(OUT_BASE, 'manifest.json'),
  JSON.stringify({ desktopCount, mobileCount, source: 'placeholder-tear' }, null, 2)
);

console.log(`Hero placeholder sequence ready: ${desktopCount} desktop WebP, ${mobileCount} mobile WebP.`);
