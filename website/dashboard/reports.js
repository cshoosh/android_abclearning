// No cookies or bearer tokens in URLs, localStorage, logs or exported reports.
const endpoint = 'https://api.abcfriends.021labs.online/admin/metrics';
export async function fetchReport(user, days, signal) {
  const token = await user.getIdToken();
  const response = await fetch(`${endpoint}?days=${days}`, {
    headers: { Authorization: `Bearer ${token}` },
    credentials: 'omit', cache: 'no-store', redirect: 'error', signal,
  });
  if (!response.ok) {
    const error = new Error('report_failed'); error.status = response.status; throw error;
  }
  return response.json();
}

export async function fetchGoogleAnalytics(user, days, accessToken, signal) {
  const token = await user.getIdToken();
  const response = await fetch(`https://api.abcfriends.021labs.online/admin/google-analytics?days=${days}`, {
    headers: { Authorization: `Bearer ${token}`, 'X-GA-Access-Token': accessToken },
    credentials: 'omit', cache: 'no-store', redirect: 'error', signal,
  });
  if (!response.ok) {
    const error = new Error('analytics_report_failed'); error.status = response.status;
    const body = await response.json().catch(() => ({})); error.reason = body.error; throw error;
  }
  return response.json();
}
