import { copyFile, cp, mkdir, readdir } from 'node:fs/promises';

await mkdir('dist', { recursive: true });
await Promise.all([
  copyFile('website/index.html', 'dist/index.html'),
  copyFile('website/site.css', 'dist/site.css'),
  copyFile('assets/branding/lion-abc-transparent.png', 'dist/lion-abc.png'),
]);
await cp('story-packs', 'dist/story-packs', { recursive: true });
const pageFiles = await readdir('website/pages');
await Promise.all(pageFiles.map((file) => copyFile(`website/pages/${file}`, `dist/${file}`)));
console.log('Prepared the ABC Friends welcome page in dist/.');
