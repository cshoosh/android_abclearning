import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const offsets = { lion: 5.18, elephant: 0.36, monkey: 0.34, frog: 0.68, bear: 0.4, zebra: 0.2 };
const output = resolve(root, 'assets/sounds/band');
mkdirSync(output, { recursive: true });

for (const [name, offset] of Object.entries(offsets)) {
  execFileSync('ffmpeg', [
    '-y', '-hide_banner', '-loglevel', 'error', '-ss', String(offset),
    '-i', resolve(root, `assets/sounds/${name}.mp3`), '-t', '0.42',
    '-af', 'acompressor=threshold=-24dB:ratio=3:attack=5:release=60,loudnorm=I=-14:TP=-1:LRA=6,afade=t=out:st=0.32:d=0.10',
    '-ac', '1', '-ar', '22050', '-b:a', '48k', resolve(output, `${name}.mp3`),
  ]);
}

const drums = [
  ['kick', 'aevalsrc=0.82*sin(2*PI*(55*t+1.8*(1-exp(-22*t)))):s=22050:d=0.26', 'afade=t=out:st=0.14:d=0.12,alimiter=limit=0.88'],
  ['snare', 'anoisesrc=color=pink:amplitude=0.85:duration=0.19:sample_rate=22050', 'highpass=f=700,lowpass=f=9500,afade=t=out:st=0.02:d=0.17,alimiter=limit=0.80'],
  ['hat', 'anoisesrc=color=white:amplitude=0.72:duration=0.07:sample_rate=22050', 'highpass=f=7500,afade=t=out:st=0.005:d=0.06,alimiter=limit=0.68'],
];

for (const [name, source, filters] of drums) {
  execFileSync('ffmpeg', [
    '-y', '-hide_banner', '-loglevel', 'error', '-f', 'lavfi', '-i', source,
    '-af', filters, '-ac', '1', '-ar', '22050', '-b:a', '48k', resolve(output, `${name}.mp3`),
  ]);
}
