import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const CINEMATIC_DIR = path.resolve('cinematic');
const SEQ_DIR = path.resolve('public', 'seq');
const MOBILE_ONLY = process.argv.includes('--mobile-only');

// Portrait 9:16 (1080x1920) mobile filters per film:
// - hero: crop 960x1080 around right-of-center face (x=860), scale to 1080x1215, place at top of 1080x1920 #0A0908 canvas
// - splash: full-bleed 9:16 center crop (608x1080 -> 1080x1920)
// - finale: crop 960x1080 around center bust (x=480), scale to 1080x1215, place at top of 1080x1920 #0A0908 canvas
const FILMS = [
  {
    file: 'hero.mp4',
    name: 'hero',
    mobileFilter:
      'fps=12,crop=960:1080:860:0,scale=1080:1215:flags=lanczos,pad=1080:1920:0:40:color=#0A0908',
  },
  {
    file: 'splash.mp4',
    name: 'splash',
    mobileFilter: 'fps=12,crop=608:1080:656:0,scale=1080:1920:flags=lanczos',
  },
  {
    file: 'finale.mp4',
    name: 'finale',
    mobileFilter:
      'fps=12,crop=960:1080:480:0,scale=1080:1215:flags=lanczos,pad=1080:1920:0:24:color=#0A0908',
  },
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

  if (!MOBILE_ONLY) {
    fs.rmSync(desktopOut, { recursive: true, force: true });
    fs.mkdirSync(desktopOut, { recursive: true });
    console.log(`[extract] ${film.file} -> desktop (1920x1080, 24fps, WebP q80)...`);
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
  }

  fs.rmSync(mobileOut, { recursive: true, force: true });
  fs.mkdirSync(mobileOut, { recursive: true });

  console.log(`[extract] ${film.file} -> mobile portrait (1080x1920, 12fps, WebP q78)...`);
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-i', inputPath,
      '-vf', film.mobileFilter,
      '-c:v', 'libwebp',
      '-quality', '78',
      path.join(mobileOut, '%04d.webp'),
    ],
    { stdio: 'inherit' }
  );

  const dCount = fs.existsSync(desktopOut)
    ? fs.readdirSync(desktopOut).filter((f) => f.endsWith('.webp')).length
    : 0;
  const mCount = fs.readdirSync(mobileOut).filter((f) => f.endsWith('.webp')).length;
  fs.writeFileSync(
    path.join(SEQ_DIR, film.name, 'manifest.json'),
    JSON.stringify(
      {
        desktopCount: dCount,
        mobileCount: mCount,
        mobileOrientation: 'portrait',
        source: film.file,
      },
      null,
      2
    )
  );
  console.log(`[done] ${film.name}: ${dCount} desktop frames, ${mCount} portrait mobile frames.`);
}
