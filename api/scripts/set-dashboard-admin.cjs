const { firebaseSession } = require('./firebase-session.cjs');
(async () => {
  const action = process.argv[2];
  if (!['grant', 'revoke', 'inspect'].includes(action)) throw Error('Use grant, revoke or inspect.');
  const api = await firebaseSession();
  const base = 'https://identitytoolkit.googleapis.com/v1/projects/abc-friends-public';
  const lookup = await api(`${base}/accounts:lookup`, 'POST', { email: ['cshoosh@gmail.com'] });
  const user = lookup.users?.[0];
  if (!user || user.email !== 'cshoosh@gmail.com' || !user.emailVerified || !user.providerUserInfo?.some(provider => provider.providerId === 'google.com')) throw Error('The owner must sign in with Google and verify their identity first.');
  const claims = JSON.parse(user.customAttributes || '{}');
  if (action !== 'inspect') {
    if (action === 'grant') claims.dashboard_admin = true; else delete claims.dashboard_admin;
    await api(`${base}/accounts:update`, 'POST', { localId: user.localId, customAttributes: JSON.stringify(claims) });
  }
  console.log(JSON.stringify({ uid: user.localId, dashboard_admin: claims.dashboard_admin === true, action }));
})().catch(error => { console.error(error.message); process.exitCode = 1; });
