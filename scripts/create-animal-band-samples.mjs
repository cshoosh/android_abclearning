import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const names = ['lion', 'elephant', 'monkey', 'frog', 'bear', 'zebra'];
const output = resolve(root, 'assets/sounds/band');
mkdirSync(output, { recursive: true });

for (const name of names) {
  execFileSync('ffmpeg', [
    '-y', '-hide_banner', '-loglevel', 'error', '-ss', '0.05',
    '-i', resolve(root, `assets/sounds/${name}.mp3`), '-t', '0.42',
    '-af', 'loudnorm=I=-20:TP=-2:LRA=7,afade=t=out:st=0.32:d=0.10',
    '-ac', '1', '-ar', '22050', '-b:a', '48k', resolve(output, `${name}.mp3`),
  ]);
}
