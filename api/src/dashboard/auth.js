import { createRemoteJWKSet, jwtVerify } from 'jose';

// Trusted issuer keys only; never follow a key URL supplied by the caller/JWT.
const googleKeys = createRemoteJWKSet(new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'), { timeoutDuration: 5000 });

export function adminClaimsAllowed(payload, env, now = Math.floor(Date.now() / 1000)) {
  return Boolean(env.DASHBOARD_ADMIN_UID
    && payload.sub === env.DASHBOARD_ADMIN_UID
    && typeof payload.sub === 'string' && payload.sub.length <= 128
    && payload.dashboard_admin === true
    && payload.email_verified === true
    && payload.firebase?.sign_in_provider === 'google.com'
    && Number.isInteger(payload.auth_time) && payload.auth_time <= now
    && payload.auth_time >= Number(env.DASHBOARD_AUTH_NOT_BEFORE || 0));
}

export async function verifyDashboardAdmin(request, env) {
  if (!env.FIREBASE_PROJECT_ID || !env.DASHBOARD_ADMIN_UID) return { status: 503, error: 'dashboard_unavailable' };
  const authorization = request.headers.get('authorization') ?? '';
  if (!/^Bearer [A-Za-z0-9._-]+$/.test(authorization) || authorization.length > 8192) return { status: 401, error: 'sign_in_required' };
  try {
    const { payload } = await jwtVerify(authorization.slice(7), googleKeys, {
      algorithms: ['RS256'], issuer: `https://securetoken.google.com/${env.FIREBASE_PROJECT_ID}`,
      audience: env.FIREBASE_PROJECT_ID, requiredClaims: ['exp', 'iat', 'sub', 'auth_time'], maxTokenAge: '65m', clockTolerance: 5,
    });
    if (!adminClaimsAllowed(payload, env)) return { status: 403, error: 'admin_access_required' };
    return { uid: payload.sub };
  } catch { return { status: 401, error: 'sign_in_required' }; }
}
