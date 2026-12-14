import { dictionary, activityLabels, errorLabels } from './translations.js';
import { initializeAdminAuth, signInAdmin, signOutAdmin } from './auth.js';
import { fetchReport } from './reports.js';
const $ = id => document.getElementById(id);
let language = ['en', 'ur', 'ko', 'ar'].includes(navigator.language.slice(0, 2)) ? navigator.language.slice(0, 2) : 'en';
let user = null;
let report = null;
let activeRequest;
let revision = 0;
let statusKey = '';
const t = key => dictionary[language][key] ?? key;
const number = count => new Intl.NumberFormat(language).format(count);
const date = day => new Intl.DateTimeFormat(language, { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(day));
function status(key = '') { statusKey = key; $('status').textContent = key ? t(key) : ''; }
function localize() {
  document.documentElement.lang = language;
  document.documentElement.dir = ['ur', 'ar'].includes(language) ? 'rtl' : 'ltr';
  document.title = `ABC Friends · ${t('Usage dashboard')}`;
  document.querySelectorAll('[data-i18n]').forEach(element => { element.textContent = t(element.dataset.i18n); });
  document.querySelectorAll('[data-placeholder]').forEach(element => { element.placeholder = t(element.dataset.placeholder); });
  $('language').value = language;
  status(statusKey);
  if (report) renderReport();
}
function cell(value, heading = false) { const element = document.createElement(heading ? 'th' : 'td'); element.textContent = value; if (heading) element.scope = 'row'; return element; }
function renderActivities() {
  const query = $('filter').value.trim().toLocaleLowerCase(language);
  const maximum = Math.max(1, ...report.activities.map(activity => activity.opens));
  const rows = report.activities.filter(activity => `${t(activityLabels[activity.id])} ${activity.id}`.toLocaleLowerCase(language).includes(query)).map(activity => {
    const row = document.createElement('tr'); const name = cell(t(activityLabels[activity.id]));
    const usage = document.createElement('span'); usage.className = 'usage'; usage.setAttribute('aria-hidden', 'true');
    const bar = document.createElement('i'); bar.style.width = `${activity.opens / maximum * 100}%`; usage.append(bar); name.append(usage);
    row.append(name, cell(number(activity.opens)), cell(number(activity.completions))); return row;
  });
  $('activities').replaceChildren(...rows); $('no-match').hidden = rows.length > 0;
}
function renderReport() {
  const { totals, range } = report;
  $('app-opens').textContent = number(totals.appOpens);
  $('activity-opens').textContent = number(totals.activityOpens);
  $('completions').textContent = number(totals.completions);
  $('errors').textContent = number(totals.errors);
  $('empty').hidden = Object.values(totals).some(value => value > 0);
  $('dates').textContent = `${date(range.start)} – ${date(range.end)}`;
  $('updated').dateTime = report.generatedAt;
  $('updated').textContent = new Intl.DateTimeFormat(language, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'UTC' }).format(new Date(report.generatedAt));
  renderActivities();
  $('error-breakdown').replaceChildren(...Object.entries(errorLabels).map(([key, label]) => {
    const row = document.createElement('div'); const title = document.createElement('dt'); const value = document.createElement('dd');
    title.textContent = t(label); value.textContent = number(report.errors[key]); row.append(title, value); return row;
  }));
  $('daily').replaceChildren(...[...report.daily].reverse().map(day => {
    const row = document.createElement('tr'); row.append(...[date(day.day), number(day.appOpens), number(day.activityOpens), number(day.completions), number(day.errors)].map(value => cell(value))); return row;
  }));
  const maximum = Math.max(1, ...report.daily.map(day => day.activityOpens));
  $('trend').replaceChildren(...report.daily.map(day => {
    const bar = document.createElement('div'); bar.className = 'bar'; bar.style.height = `${day.activityOpens / maximum * 100}%`;
    bar.title = `${date(day.day)} · ${t('Activity opens')}: ${number(day.activityOpens)}`; return bar;
  }));
}
function clearData() {
  activeRequest?.abort(); revision += 1; report = null;
  $('retry').hidden = true; $('dashboard').hidden = true; $('account').hidden = true; $('account').textContent = '';
  for (const id of ['activities', 'daily', 'error-breakdown', 'trend']) $(id).replaceChildren();
  for (const id of ['app-opens', 'activity-opens', 'completions', 'errors', 'dates', 'updated']) $(id).textContent = '';
}
async function refresh() {
  if (!user) return;
  activeRequest?.abort(); const request = new AbortController(); activeRequest = request;
  const version = ++revision; const currentUser = user;
  status('Loading counts…'); $('retry').hidden = true; $('refresh').disabled = true;
  const timeout = setTimeout(() => request.abort(), 12_000);
  try {
    const result = await fetchReport(currentUser, $('range').value, request.signal);
    if (version !== revision || currentUser !== user) return;
    report = result; $('dashboard').hidden = false; $('login').hidden = true; $('account').textContent = currentUser.email ?? ''; $('account').hidden = false; renderReport(); status();
  } catch (error) {
    if (version !== revision || currentUser !== user) return;
    clearData();
    // Keep retry controls available for recoverable failures, without old counts.
    if (error.status === 401 || error.status === 403) status(error.status === 403 ? 'This account does not have dashboard access.' : 'Sign-in could not finish. Please try again.');
    else status(error.status === 503 ? 'Dashboard setup is unavailable. Please contact the administrator.' : 'Unable to load counts. Check your connection and try again.');
    $('retry').hidden = error.status === 401 || error.status === 403;
    $('login').hidden = !$('retry').hidden;
  } finally { clearTimeout(timeout); if (activeRequest === request) $('refresh').disabled = false; }
}
$('signin').addEventListener('click', async () => {
  status('Signing in…'); $('signin').disabled = true;
  try { await signInAdmin(); }
  catch (error) { if (error.code !== 'auth/popup-closed-by-user') status('Sign-in could not finish. Please try again.'); else status(); }
  finally { $('signin').disabled = false; }
});
$('logout').addEventListener('click', async () => { clearData(); user = null; $('logout').hidden = true; $('login').hidden = false; status(); await signOutAdmin().catch(() => status('Sign-in could not finish. Please try again.')); });
$('refresh').addEventListener('click', refresh);
$('retry').addEventListener('click', refresh);
$('range').addEventListener('change', () => { clearData(); void refresh(); });
$('filter').addEventListener('input', () => { if (report) renderActivities(); });
$('language').addEventListener('change', () => { language = $('language').value; localize(); });
localize();
$('signin').disabled = true;
initializeAdminAuth(async signedIn => {
  clearData(); user = signedIn; $('signin').disabled = false; $('logout').hidden = !user; $('login').hidden = Boolean(user);
  if (!user) { status(); return; }
  const current = user; const version = revision;
  try {
    const token = await current.getIdTokenResult(true);
    if (user !== current || revision !== version) return;
    if (token.claims.dashboard_admin !== true) { $('login').hidden = false; status('This account does not have dashboard access.'); return; }
    $('account').textContent = current.email ?? ''; $('account').hidden = false;
    await refresh();
  } catch { if (user === current) status('Sign-in could not finish. Please try again.'); }
}).catch(() => status('Dashboard setup is unavailable. Please contact the administrator.'));
