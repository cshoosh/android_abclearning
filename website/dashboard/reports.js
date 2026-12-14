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
