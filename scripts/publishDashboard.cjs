// Patch only /dashboard files onto the current live Hosting version.
// Existing site assets are reused by hash; no unrelated local build is released.
const fs = require('node:fs');
const path = require('node:path');
const { gzipSync } = require('node:zlib');
const { createHash } = require('node:crypto');
const { firebaseSession } = require('../api/scripts/firebase-session.cjs');
(async () => {
  const api = await firebaseSession();
  const base = 'https://firebasehosting.googleapis.com/v1beta1';
  const site = 'sites/abc-friends-public';
  const releases = await api(`${base}/${site}/releases?pageSize=1`);
  const previous = releases.releases?.[0]?.version;
  if (!previous?.name) throw Error('No live release to preserve.');
  const files = {};
  let page = '';
  do {
    const data = await api(`${base}/${previous.name}/files?pageSize=1000${page ? '&pageToken=' + encodeURIComponent(page) : ''}`);
    for (const file of data.files || []) {
      if (!file.path || !file.hash) throw Error('Missing current asset metadata.');
      files[file.path] = file.hash;
    }
    page = data.nextPageToken ?? '';
  } while (page);
  const count = Object.keys(files).length;
  const uploads = new Map();
  const dashboard = path.resolve(__dirname, '../public/dashboard');
  const changed = [];
  for (const file of fs.readdirSync(dashboard)) {
    if (!['index.html', 'dashboard.js', 'dashboard.css', 'auth.js', 'reports.js', 'translations.js'].includes(file)) throw Error('Unexpected dashboard asset.');
    const compressed = gzipSync(fs.readFileSync(path.join(dashboard, file)), { level: 9 });
    const hash = createHash('sha256').update(compressed).digest('hex');
    files['/dashboard/' + file] = hash; uploads.set(hash, compressed); changed.push('/dashboard/' + file);
  }
  const config = { ...previous.config };
  const headers = Object.fromEntries(require('./dashboardHeaders.cjs').map(header => [header.key, header.value]));
  config.headers = [...(config.headers || []).filter(entry => !['/dashboard', '/dashboard/**'].includes(entry.glob)), ...['/dashboard', '/dashboard/**'].map(glob => ({ glob, headers }))];
  const version = await api(`${base}/${site}/versions`, 'POST', { config });
  for (let index = 0; index < Object.keys(files).length; index += 1000) {
    const batch = Object.fromEntries(Object.entries(files).slice(index, index + 1000));
    const populated = await api(`${base}/${version.name}:populateFiles`, 'POST', { files: batch });
    for (const hash of populated.uploadRequiredHashes || []) {
      if (!uploads.has(hash)) throw Error('An existing asset needs upload; refusing to alter the live site.');
      await api.upload(`${populated.uploadUrl}/${hash}`, uploads.get(hash));
    }
  }
  await api(`${base}/${version.name}?updateMask=status`, 'PATCH', { status: 'FINALIZED' });
  // Guard against overwriting a concurrent release from another task/person.
  const latest = await api(`${base}/${site}/releases?pageSize=1`);
  if (latest.releases?.[0]?.version?.name !== previous.name) throw Error('The live site changed; rerun against the latest release.');
  if (!process.argv.includes('--publish')) {
    console.log(JSON.stringify({ status: 'prepared', previous: previous.name, version: version.name, preservedAssets: count, changed }));
    return;
  }
  const release = await api(`${base}/${site}/releases?versionName=${encodeURIComponent(version.name)}`, 'POST', { message: 'Add owner-only aggregate usage dashboard' });
  console.log(JSON.stringify({ status: 'published', release: release.name, previous: previous.name, version: version.name, preservedAssets: count, changed }));
})().catch(error => { console.error(error.message); process.exitCode = 1; });
