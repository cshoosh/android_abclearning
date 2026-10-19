import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const source = process.argv[2] ?? '/tmp/abc-preview/source.mp4';
const output = resolve(root, 'assets/play-store/abc-friends-gameplay-preview.mp4');
const work = join(tmpdir(), 'abc-friends-preview-edit');
mkdirSync(work, { recursive: true });
const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const ffmpeg = 'ffmpeg';
const playBadge = readFileSync(join(root, 'public/google-play-badge.png')).toString('base64');

const palette = {
  navy: '#183B5B', blue: '#E7F7FD', yellow: '#FFD84D', mint: '#C8F2D5', purple: '#D5C7FF',
};

function svg({ title, subtitle = '', closing = false, opening = false }) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#E5F8FF"/><stop offset="1" stop-color="#F5F0FF"/></linearGradient>
    <filter id="shadow" x="-20%" y="-10%" width="140%" height="130%"><feDropShadow dx="0" dy="16" stdDeviation="20" flood-color="#183B5B" flood-opacity=".16"/></filter>
  </defs>
  <rect width="1080" height="1920" fill="url(#bg)"/>
  <circle cx="1010" cy="170" r="210" fill="#FFF0A8" opacity=".8"/>
  <circle cx="65" cy="1795" r="190" fill="${palette.mint}" opacity=".8"/>
  <circle cx="1035" cy="1730" r="175" fill="${palette.purple}" opacity=".65"/>
  ${closing ? `<text x="540" y="505" text-anchor="middle" font-family="Arial,sans-serif" font-size="33" font-weight="700" letter-spacing="5" fill="#59778D">A LITTLE LEARNING ADVENTURE</text>
    <text x="540" y="670" text-anchor="middle" font-family="Arial,sans-serif" font-size="92" font-weight="900" fill="${palette.navy}">ABC Friends</text>
    <text x="540" y="770" text-anchor="middle" font-family="Arial,sans-serif" font-size="40" font-weight="700" fill="#59778D">Tap • Trace • Listen • Play</text>
    <rect x="230" y="900" width="620" height="300" rx="42" fill="#FFFFFF" filter="url(#shadow)"/>
    <text x="540" y="970" text-anchor="middle" font-family="Arial,sans-serif" font-size="33" font-weight="800" fill="${palette.navy}">Little learners, big discoveries.</text>
    <text x="540" y="1025" text-anchor="middle" font-family="Arial,sans-serif" font-size="28" font-weight="600" fill="#59778D">Find ABC Friends on Google Play</text>
    <image href="data:image/png;base64,${playBadge}" x="380" y="1048" width="320" height="124" preserveAspectRatio="xMidYMid meet"/>
    <text x="540" y="1490" text-anchor="middle" font-family="Arial,sans-serif" font-size="26" font-weight="700" fill="#59778D">Made for curious little learners</text>` : opening ? `<text x="540" y="610" text-anchor="middle" font-family="Arial,sans-serif" font-size="31" font-weight="800" letter-spacing="5" fill="#59778D">A LITTLE LEARNING ADVENTURE</text>
    <text x="540" y="765" text-anchor="middle" font-family="Arial,sans-serif" font-size="98" font-weight="900" fill="${palette.navy}">ABC Friends</text>
    <rect x="205" y="890" width="670" height="110" rx="55" fill="#FFD84D" filter="url(#shadow)"/>
    <text x="540" y="960" text-anchor="middle" font-family="Arial,sans-serif" font-size="36" font-weight="800" fill="${palette.navy}">Big letters. Happy discoveries.</text>
    <text x="540" y="1440" text-anchor="middle" font-family="Arial,sans-serif" font-size="26" font-weight="700" fill="#59778D">Tap • Trace • Listen • Play</text>` : `<text x="540" y="55" text-anchor="middle" font-family="Arial,sans-serif" font-size="25" font-weight="800" letter-spacing="4" fill="#59778D">ABC FRIENDS</text>
    <text x="540" y="124" text-anchor="middle" font-family="Arial,sans-serif" font-size="42" font-weight="900" fill="${palette.navy}">${title}</text>
    <rect x="95" y="198" width="890" height="1700" rx="62" fill="#FFFFFF" filter="url(#shadow)"/>
    <rect x="130" y="218" width="820" height="1660" rx="48" fill="#EFF8FC"/>
    <text x="540" y="1902" text-anchor="middle" font-family="Arial,sans-serif" font-size="22" font-weight="700" fill="#59778D">${subtitle}</text>`}
</svg>`;
}

function makePlate(name, content) {
  const svgPath = join(work, `${name}.svg`);
  const pngPath = join(work, `${name}.png`);
  writeFileSync(svgPath, content);
  execFileSync(chrome, ['--headless', '--disable-gpu', `--screenshot=${pngPath}`, '--window-size=1080,1920', `file://${svgPath}`], { stdio: 'ignore' });
  return pngPath;
}

function renderStill(name, duration, plate) {
  const path = join(work, `${name}.mp4`);
  execFileSync(ffmpeg, ['-y', '-loop', '1', '-i', plate, '-t', String(duration), '-vf', "zoompan=z='min(1.045,1+on*0.0007)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps=30,format=yuv420p", '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', path], { stdio: 'ignore' });
  return path;
}

function renderGame(name, start, duration, title, subtitle) {
  const plate = makePlate(name, svg({ title, subtitle }));
  const path = join(work, `${name}.mp4`);
  const filter = `[0:v]setpts=PTS-STARTPTS,crop=1080:2170:0:110,scale=820:1648:flags=lanczos,fps=30,setsar=1[screen];[1:v][screen]overlay=130:224:shortest=1,format=yuv420p[v]`;
  execFileSync(ffmpeg, ['-y', '-ss', String(start), '-i', source, '-loop', '1', '-i', plate, '-t', String(duration), '-filter_complex', filter, '-map', '[v]', '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', path], { stdio: 'ignore' });
  return path;
}

const clips = [
  renderStill('opening', 1.8, makePlate('opening-card', svg({ opening: true }))),
  renderGame('home', 2.4, 2.6, 'A–Z learning starts with play', 'Letters • Sounds • Little games'),
  renderGame('letters', 8.1, 2.7, 'Letters meet everyday words', 'See it • Say it • Hear it'),
  renderGame('tracing', 15, 4.2, 'Trace a letter with your finger', 'Every little stroke earns a star'),
  renderGame('animals', 24, 3.2, 'Meet your animal friends', 'Tap to hear a new sound'),
  renderStill('closing', 1.9, makePlate('closing-card', svg({ closing: true }))),
];

const args = ['-y'];
for (const clip of clips) args.push('-i', clip);
args.push('-i', resolve(root, 'assets/music/abc-friends-gentle-loop.mp3'));
const offsets = [1.5, 3.8, 6.2, 10.1, 13.0];
const graph = [
  '[0:v]settb=AVTB,fps=30,setpts=PTS-STARTPTS[v0]',
  '[1:v]settb=AVTB,fps=30,setpts=PTS-STARTPTS[v1in]',
  '[2:v]settb=AVTB,fps=30,setpts=PTS-STARTPTS[v2in]',
  '[3:v]settb=AVTB,fps=30,setpts=PTS-STARTPTS[v3in]',
  '[4:v]settb=AVTB,fps=30,setpts=PTS-STARTPTS[v4in]',
  '[5:v]settb=AVTB,fps=30,setpts=PTS-STARTPTS[v5in]',
  '[v0][v1in]xfade=transition=fade:duration=0.3:offset=1.5[x1]',
  `[x1][v2in]xfade=transition=fade:duration=0.3:offset=${offsets[1]}[x2]`,
  `[x2][v3in]xfade=transition=fade:duration=0.3:offset=${offsets[2]}[x3]`,
  `[x3][v4in]xfade=transition=fade:duration=0.3:offset=${offsets[3]}[x4]`,
  `[x4][v5in]xfade=transition=fade:duration=0.3:offset=${offsets[4]},format=yuv420p[v]`,
  '[6:a]atrim=0:14.9,afade=t=in:st=0:d=0.45,afade=t=out:st=13.9:d=1,volume=0.68[a]',
].join(';');
args.push('-filter_complex', graph, '-map', '[v]', '-map', '[a]', '-t', '14.9', '-r', '30', '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-profile:v', 'high', '-level', '4.1', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-metadata', 'title=ABC Friends — A Little Learning Adventure', '-metadata', 'artist=ABC Friends', output);
execFileSync(ffmpeg, args, { stdio: 'inherit' });
console.log(output);
