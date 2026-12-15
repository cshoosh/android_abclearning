const fs = require('fs') as { readFileSync(path: string, encoding: string): string };
const path = require('path') as { resolve(...paths: string[]): string; join(...paths: string[]): string };
declare const __dirname: string;
import { translateText, languageMetadata } from '.';
import copy from '../website/dashboard/copy.json';
const root = path.resolve(__dirname, '..');
const keys = [...new Set([...copy.messages, ...Object.values(copy.activities), ...Object.values(copy.errors)])];
it('localizes all dashboard messages, activities and error labels', () => {
  for (const locale of ['ur', 'ko', 'ar'] as const) for (const key of keys) expect(translateText(key, locale)).not.toBe(key);
});
it('independently scans the static HTML and rendering wrapper for unregistered copy', () => {
  const html = fs.readFileSync(path.join(root, 'website/dashboard/index.html'), 'utf8');
  for (const match of html.matchAll(/data-(?:i18n|placeholder)="([^"]+)"/g)) expect(keys).toContain(match[1]);
  const allowed = new Set<string>(['ABC Friends', 'ABC Friends · Usage dashboard', 'abc', 'G', ...Object.values(languageMetadata).map(value => value.nativeLabel)]);
  for (const match of html.matchAll(/>([^<>]+)</g)) {
    const text = match[1].trim();
    if (/[a-zA-Z\u0600-\u06ff가-힣]/.test(text) && !allowed.has(text)) expect(keys).toContain(text);
  }
  const js = fs.readFileSync(path.join(root, 'website/dashboard/dashboard.js'), 'utf8');
  for (const match of js.matchAll(/\b(?:t|status|gaStatus)\('([^']+)'\)/g)) expect(keys).toContain(match[1]);
  for (const match of js.matchAll(/renderTrend\('[^']+', [^,]+, '[^']+', '([^']+)'\)/g)) expect(keys).toContain(match[1]);
});
it('publishes exactly the checked files without inline executable code', () => {
  for (const file of ['index.html', 'dashboard.css', 'dashboard.js', 'auth.js', 'reports.js']) expect(fs.readFileSync(path.join(root, 'public/dashboard', file), 'utf8')).toBe(fs.readFileSync(path.join(root, 'website/dashboard', file), 'utf8'));
  expect(fs.readFileSync(path.join(root, 'public/dashboard/index.html'), 'utf8')).not.toMatch(/<script(?![^>]*src=)[^>]*>/);
});

it('includes each new learning activity in the dashboard label catalog', () => {
  expect(copy.activities).toMatchObject({ sound_detective: 'Sound Detective', sort_pattern: 'Sort & Pattern', more_less_same: 'More, Less, Same' });
});
