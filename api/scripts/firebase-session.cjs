// Operator tooling only. Never import into the Worker or dashboard bundle.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
exports.firebaseSession = async () => {
  const binary = execFileSync('which', ['firebase'], { encoding: 'utf8' }).trim();
  const auth = require(path.resolve(path.dirname(fs.realpathSync(binary)), '../auth.js'));
  const account = auth.findAccountByEmail('cshoosh@gmail.com');
  if (!account) throw Error('Sign in to Firebase CLI as cshoosh@gmail.com first.');
  const token = await auth.getAccessToken(account.tokens.refresh_token, ['https://www.googleapis.com/auth/cloud-platform', 'https://www.googleapis.com/auth/firebase']);
  const api = async (url, method = 'GET', body) => {
    const response = await fetch(url, { method, headers: { Authorization: `Bearer ${token.access_token}`, ...(body ? { 'Content-Type': 'application/json' } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
    if (!response.ok) throw Error(`Firebase operation failed (${response.status})`);
    return response.status === 204 ? {} : response.json();
  };
  api.upload = async (url, body) => {
    const response = await fetch(url, { method: 'POST', headers: { Authorization: `Bearer ${token.access_token}`, 'Content-Type': 'application/octet-stream' }, body });
    if (!response.ok) {
      const detail = await response.json().catch(() => ({}));
      throw Error(`Hosting upload failed (${response.status}): ${detail.error?.message ?? 'upload rejected'}`);
    }
  };
  return api;
};
