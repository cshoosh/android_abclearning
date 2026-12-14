import { describe, expect, it, vi } from 'vitest';
import { generateKeyPair, SignJWT, exportJWK } from 'jose';
import { adminClaimsAllowed, verifyDashboardAdmin } from './auth.js';
import { buildReport, reportRange } from './reports.js';
import { dashboardApi } from './index.js';
const env = { FIREBASE_PROJECT_ID: 'test-project', DASHBOARD_ADMIN_UID: 'owner', DASHBOARD_ORIGIN: 'https://abcfriends.021labs.online' };
const claims = { sub: 'owner', dashboard_admin: true, email_verified: true, firebase: { sign_in_provider: 'google.com' }, auth_time: 100 };
const request = (suffix = '?days=7', headers = {}) => new Request('https://api.example/admin/metrics' + suffix, { headers });

describe('dashboard admin authorization', () => {
  it('requires the owner UID, strict custom claim, verified Google identity and valid auth time', () => {
    expect(adminClaimsAllowed(claims, env, 200)).toBe(true);
    for (const patch of [{ sub: 'someone-else' }, { dashboard_admin: false }, { dashboard_admin: 'true' }, { dashboard_admin: undefined }, { email_verified: false }, { firebase: { sign_in_provider: 'password' } }, { auth_time: 201 }, { auth_time: '100' }]) expect(adminClaimsAllowed({ ...claims, ...patch }, env, 200)).toBe(false);
    expect(adminClaimsAllowed(claims, { ...env, DASHBOARD_ADMIN_UID: '' }, 200)).toBe(false);
    expect(adminClaimsAllowed(claims, { ...env, DASHBOARD_AUTH_NOT_BEFORE: '101' }, 200)).toBe(false);
  });
  it('fails closed for missing config, missing auth and fake tokens', async () => {
    expect((await verifyDashboardAdmin(request(), env)).status).toBe(401);
    expect((await verifyDashboardAdmin(request('', { Authorization: 'Bearer fake.token.value' }), env)).status).toBe(401);
    expect((await verifyDashboardAdmin(request(), {})).status).toBe(503);
  });
  it('checks real RSA signatures, Firebase issuer/audience, expiry and issued-at before trusting claims', async () => {
    const { publicKey, privateKey } = await generateKeyPair('RS256');
    const jwk = { ...await exportJWK(publicKey), kid: 'dashboard-test', alg: 'RS256', use: 'sig' };
    const fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify({ keys: [jwk] }), { headers: { 'Content-Type': 'application/json' } }));
    const now = Math.floor(Date.now() / 1000);
    const sign = (patch = {}, options = {}) => new SignJWT({ ...claims, auth_time: now - 1, ...patch }).setProtectedHeader({ alg: 'RS256', kid: 'dashboard-test' }).setIssuer(options.issuer ?? 'https://securetoken.google.com/test-project').setAudience(options.audience ?? 'test-project').setIssuedAt(options.iat ?? now).setExpirationTime(options.exp ?? now + 3600).sign(privateKey);
    const verify = token => verifyDashboardAdmin(request('', { Authorization: `Bearer ${token}` }), env);
    try {
      expect(await verify(await sign())).toEqual({ uid: 'owner' });
      expect((await verify(await sign({ dashboard_admin: false }))).status).toBe(403);
      expect((await verify(await sign({}, { audience: 'other-project' }))).status).toBe(401);
      expect((await verify(await sign({}, { issuer: 'https://accounts.google.com' }))).status).toBe(401);
      expect((await verify(await sign({}, { exp: now - 60 }))).status).toBe(401);
      expect((await verify(await sign({}, { iat: now + 60 }))).status).toBe(401);
      const parts = (await sign()).split('.'); parts[1] = btoa(JSON.stringify(claims));
      expect((await verify(parts.join('.'))).status).toBe(401);
      expect(fetch.mock.calls[0][0].toString()).toBe('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com');
    } finally { fetch.mockRestore(); }
  });
});
describe('bounded reports', () => {
  it('uses inclusive UTC dates and only fixed supported ranges', () => {
    const now = new Date('2026-12-11T23:59:00Z');
    expect(reportRange(new URLSearchParams('days=7'), now)).toEqual({ days: 7, start: '2026-12-05', end: '2026-12-11' });
    expect(reportRange(new URLSearchParams('days=90'), now).start).toBe('2026-09-13');
    for (const query of ['days=9000', 'days=-1', 'days=7 OR 1=1', 'days=7&uid=owner']) expect(reportRange(new URLSearchParams(query), now)).toBeNull();
  });
  it('zero fills unused activities, error categories and dates', () => {
    const report = buildReport([{ day: '2026-12-10', metric: 'app_open', count: 3 }, { day: '2026-12-11', metric: 'open:find_letter', count: 5 }, { day: '2026-12-11', metric: 'complete:find_letter', count: 2 }, { day: '2026-12-11', metric: 'error:native_crash', count: 1 }, { day: '2026-12-11', metric: 'error:js_fatal', count: 1 }, { day: '2026-12-11', metric: 'child_name', count: 1 }], { days: 2, start: '2026-12-10', end: '2026-12-11' });
    expect(report.totals).toEqual({ appOpens: 3, activityOpens: 5, completions: 2, errors: 2 });
    expect(report.activities.find(value => value.id === 'memory')).toEqual({ id: 'memory', opens: 0, completions: 0 });
    expect(report.daily).toHaveLength(2); expect(report.errors.anr).toBe(0); expect(JSON.stringify(report)).not.toContain('child_name');
  });
});
describe('dashboard API boundary', () => {
  const verify = vi.fn().mockResolvedValue({ uid: 'owner' });
  it('checks auth without Origin and executes a bounded parameterized query only for admins', async () => {
    const all = vi.fn().mockResolvedValue({ results: [] }); const bind = vi.fn().mockReturnValue({ all }); const prepare = vi.fn().mockReturnValue({ bind });
    const response = await dashboardApi(request(), { ...env, METRICS_DB: { prepare } }, verify);
    expect(response.status).toBe(200); expect(response.headers.get('cache-control')).toBe('private, no-store');
    expect(prepare).toHaveBeenCalledWith('SELECT day,metric,count FROM daily_metrics WHERE day >= ? AND day <= ? ORDER BY day,metric'); expect(bind).toHaveBeenCalledTimes(1);
    expect((await dashboardApi(request(), { ...env, METRICS_DB: { prepare } }, async () => ({ status: 403, error: 'admin_access_required' }))).status).toBe(403);
    expect(prepare).toHaveBeenCalledTimes(1);
  });
  it('restricts CORS to the configured site and the reporting GET preflight', async () => {
    expect((await dashboardApi(request('', { Origin: 'https://attacker.example' }), env, verify)).status).toBe(403);
    const preflight = new Request('https://api.example/admin/metrics', { method: 'OPTIONS', headers: { Origin: env.DASHBOARD_ORIGIN, 'Access-Control-Request-Method': 'GET', 'Access-Control-Request-Headers': 'authorization' } });
    const response = await dashboardApi(preflight, env, verify); expect(response.status).toBe(204);
    expect(response.headers.get('access-control-allow-origin')).toBe(env.DASHBOARD_ORIGIN); expect(response.headers.has('access-control-allow-credentials')).toBe(false);
  });
  it('sanitizes database failures and rejects unsupported ranges and methods', async () => {
    const database = { prepare: () => { throw Error('secret internal error'); } };
    const response = await dashboardApi(request(), { ...env, METRICS_DB: database }, verify);
    expect(response.status).toBe(503); expect(await response.text()).not.toContain('secret');
    expect((await dashboardApi(request('?days=900'), { ...env, METRICS_DB: database }, verify)).status).toBe(400);
    expect((await dashboardApi(new Request('https://api.example/admin/metrics', { method: 'POST' }), env, verify)).status).toBe(405);
  });
});
