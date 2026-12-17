import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const CINEMATIC_DIR = path.resolve('cinematic');
const SEQ_DIR = path.resolve('public', 'seq');

const FILMS = [
  { file: 'hero.mp4', name: 'hero' },
  { file: 'splash.mp4', name: 'splash' },
  { file: 'finale.mp4', name: 'finale' },
];

fs.mkdirSync(CINEMATIC_DIR, { recursive: true });
fs.mkdirSync(SEQ_DIR, { recursive: true });

for (const film of FILMS) {
  const inputPath = path.join(CINEMATIC_DIR, film.file);
  if (!fs.existsSync(inputPath)) {
    console.log(`[skip] ${film.file} not found in cinematic/ — keeping existing frames.`);
    continue;
  }

  const desktopOut = path.join(SEQ_DIR, film.name, 'desktop');
  const mobileOut = path.join(SEQ_DIR, film.name, 'mobile');
  fs.rmSync(desktopOut, { recursive: true, force: true });
  fs.rmSync(mobileOut, { recursive: true, force: true });
  fs.mkdirSync(desktopOut, { recursive: true });
  fs.mkdirSync(mobileOut, { recursive: true });

  console.log(`[extract] ${film.file} -> desktop (1920px, 24fps, WebP q80)...`);
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-i', inputPath,
      '-vf', 'fps=24,scale=1920:-1:flags=lanczos',
      '-c:v', 'libwebp',
      '-quality', '80',
      path.join(desktopOut, '%04d.webp'),
    ],
    { stdio: 'inherit' }
  );

  console.log(`[extract] ${film.file} -> mobile (1080px, 12fps, WebP q78)...`);
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-i', inputPath,
      '-vf', 'fps=12,scale=1080:-1:flags=lanczos',
      '-c:v', 'libwebp',
      '-quality', '78',
      path.join(mobileOut, '%04d.webp'),
    ],
    { stdio: 'inherit' }
  );

  const dCount = fs.readdirSync(desktopOut).filter((f) => f.endsWith('.webp')).length;
  const mCount = fs.readdirSync(mobileOut).filter((f) => f.endsWith('.webp')).length;
  fs.writeFileSync(
    path.join(SEQ_DIR, film.name, 'manifest.json'),
    JSON.stringify({ desktopCount: dCount, mobileCount: mCount, source: film.file }, null, 2)
  );
  console.log(`[done] ${film.name}: ${dCount} desktop frames, ${mCount} mobile frames.`);
}
