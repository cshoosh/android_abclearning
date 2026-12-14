import { dictionary, activityLabels, errorLabels } from './translations.js';
import { initializeAdminAuth, signInAdmin, signOutAdmin, connectGoogleAnalytics, googleAnalyticsToken, disconnectGoogleAnalytics } from './auth.js';
import { fetchReport, fetchGoogleAnalytics } from './reports.js';
const $ = id => document.getElementById(id);
let language = ['en', 'ur', 'ko', 'ar'].includes(navigator.language.slice(0, 2)) ? navigator.language.slice(0, 2) : 'en';
let user = null;
let report = null;
let activeRequest;
let revision = 0;
let statusKey = '';
let gaReport = null;
let gaRequest;
let gaRevision = 0;
let gaStatusKey = 'Allow read-only Google Analytics access to view the opted-in Android app reports.';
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
  gaStatus(gaStatusKey);
  if (gaReport) renderGoogleAnalytics();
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
function renderTrend(id, daily, metric, label) {
  const maximum = Math.max(1, ...daily.map(day => day[metric]));
  $(id).replaceChildren(...daily.map(day => {
    const bar = document.createElement('div'); bar.className = 'bar';
    bar.style.height = `${day[metric] / maximum * 100}%`;
    bar.dataset.active = String(day[metric] > 0);
    bar.title = `${date(day.day)} · ${t(label)}: ${number(day[metric])}`;
    return bar;
  }));
  const endpoints = daily.length > 1 ? [daily[0], daily[daily.length - 1]] : daily;
  $(id + '-dates').replaceChildren(...endpoints.map(day => {
    const label = document.createElement('span'); label.textContent = date(day.day); return label;
  }));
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
  renderTrend('trend', report.daily, 'activityOpens', 'Activity opens');
  const noActivity = !report.daily.some(day => day.activityOpens > 0);
  $('trend-empty').hidden = !noActivity;
  $('trend').hidden = noActivity;
  $('trend-dates').hidden = noActivity;
}
function clearData() {
  clearGoogleAnalytics();
  activeRequest?.abort(); revision += 1; report = null;
  $('retry').hidden = true; $('dashboard').hidden = true; $('account').hidden = true; $('account').textContent = '';
  for (const id of ['activities', 'daily', 'error-breakdown', 'trend', 'trend-dates']) $(id).replaceChildren();
  for (const id of ['app-opens', 'activity-opens', 'completions', 'errors', 'dates', 'updated']) $(id).textContent = '';
}
async function refresh() {
  if (!user) return;
  activeRequest?.abort(); const request = new AbortController(); activeRequest = request;
  const version = ++revision; const currentUser = user;
  status('Loading counts…'); $('retry').hidden = true; $('refresh').disabled = true;
  $('range').disabled = true; $('dashboard').setAttribute('aria-busy', 'true');
  const timeout = setTimeout(() => request.abort(), 12_000);
  try {
    const result = await fetchReport(currentUser, $('range').value, request.signal);
    if (version !== revision || currentUser !== user) return;
    report = result; $('dashboard').hidden = false; $('login').hidden = true; $('account').textContent = currentUser.email ?? ''; $('account').hidden = false; renderReport(); status(); void loadGoogleAnalytics();
  } catch (error) {
    if (version !== revision || currentUser !== user) return;
    clearData();
    // Keep retry controls available for recoverable failures, without old counts.
    if (error.status === 401 || error.status === 403) status(error.status === 403 ? 'This account does not have dashboard access.' : 'Sign-in could not finish. Please try again.');
    else status(error.status === 503 ? 'Dashboard setup is unavailable. Please contact the administrator.' : 'Unable to load counts. Check your connection and try again.');
    $('retry').hidden = error.status === 401 || error.status === 403;
    $('login').hidden = !$('retry').hidden;
  } finally {
    clearTimeout(timeout);
    if (activeRequest === request) {
      $('refresh').disabled = false; $('range').disabled = false; $('dashboard').removeAttribute('aria-busy');
    }
  }
}

function gaStatus(key = '') { gaStatusKey = key; $('ga-status').textContent = key ? t(key) : ''; }
function clearGoogleAnalytics() {
  gaRequest?.abort(); gaRevision += 1; gaReport = null;
  $('ga-panel').removeAttribute('aria-busy');
  $('ga-data').hidden = true; $('ga-retry').hidden = true; $('ga-connect').hidden = false;
  for (const id of ['ga-users', 'ga-sessions', 'ga-events', 'ga-engagement', 'ga-dates', 'ga-zone', 'ga-event-rows', 'ga-daily', 'ga-trend', 'ga-trend-dates']) $(id).replaceChildren();
  gaStatus('Allow read-only Google Analytics access to view the opted-in Android app reports.');
}
function renderGoogleAnalytics() {
  const { totals, range } = gaReport;
  $('ga-users').textContent = number(totals.activeUsers);
  $('ga-sessions').textContent = number(totals.sessions);
  $('ga-events').textContent = number(totals.eventCount);
  $('ga-engagement').textContent = new Intl.NumberFormat(language, { maximumFractionDigits: 1 }).format(totals.userEngagementDuration / 60);
  $('ga-zone').textContent = gaReport.timeZone;
  $('ga-dates').textContent = `${date(range.start)} – ${date(range.end)}`;
  $('ga-empty').hidden = totals.eventCount > 0 || totals.activeUsers > 0;
  $('ga-breakdown').hidden = !$('ga-empty').hidden;
  $('ga-limited').hidden = !gaReport.limited;
  $('ga-event-rows').replaceChildren(...gaReport.events.map(event => {
    const row = document.createElement('tr'); row.append(cell(event.name), cell(number(event.eventCount))); return row;
  }));
  if (!gaReport.events.length) {
    const row = document.createElement('tr'); const empty = cell(t('No events recorded for this period.'));
    empty.colSpan = 2; empty.className = 'table-empty'; row.append(empty); $('ga-event-rows').append(row);
  }
  $('ga-daily').replaceChildren(...[...gaReport.daily].reverse().map(day => {
    const row = document.createElement('tr'); row.append(...[date(day.day), number(day.activeUsers), number(day.sessions), number(day.eventCount)].map(value => cell(value))); return row;
  }));
  renderTrend('ga-trend', gaReport.daily, 'eventCount', 'Events');
}
async function loadGoogleAnalytics() {
  if (!user || !report) return;
  const accessToken = googleAnalyticsToken(user.uid);
  if (!accessToken) { clearGoogleAnalytics(); return; }
  gaRequest?.abort(); const request = new AbortController(); gaRequest = request;
  const version = ++gaRevision; const current = user;
  $('ga-connect').hidden = true; $('ga-retry').hidden = true; gaStatus('Loading Google Analytics…');
  $('ga-panel').setAttribute('aria-busy', 'true');
  const timeout = setTimeout(() => request.abort(), 12_000);
  try {
    const data = await fetchGoogleAnalytics(current, $('range').value, accessToken, request.signal);
    if (version !== gaRevision || current !== user) return;
    gaReport = data; renderGoogleAnalytics(); $('ga-data').hidden = false; gaStatus();
  } catch (error) {
    if (version !== gaRevision || current !== user) return;
    clearGoogleAnalytics();
    if (error.reason === 'google_connection_required') {
      disconnectGoogleAnalytics(); gaStatus('Reconnect Google Analytics to refresh read-only access.');
    } else {
      $('ga-retry').hidden = error.status === 401 || error.status === 403;
      gaStatus(error.reason === 'google_analytics_access_required' ? 'Google Analytics access is unavailable. Check property access and the Analytics Data API.' : 'Unable to load Google Analytics. Please try again.');
    }
  } finally { clearTimeout(timeout); if (gaRequest === request) $('ga-panel').removeAttribute('aria-busy'); }
}
$('ga-connect').addEventListener('click', async () => {
  const current = user;
  $('ga-connect').disabled = true; gaStatus('Connecting Google Analytics…');
  try { await connectGoogleAnalytics(); if (current === user) await loadGoogleAnalytics(); }
  catch { if (current === user) gaStatus('Unable to load Google Analytics. Please try again.'); }
  finally { $('ga-connect').disabled = false; }
});
$('ga-retry').addEventListener('click', loadGoogleAnalytics);
$('signin').addEventListener('click', async () => {
  status('Signing in…'); $('signin').disabled = true;
  try { await signInAdmin(); }
  catch (error) { if (error.code !== 'auth/popup-closed-by-user') status('Sign-in could not finish. Please try again.'); else status(); }
  finally { $('signin').disabled = false; }
});
$('logout').addEventListener('click', async () => { clearData(); user = null; $('logout').hidden = true; $('login').hidden = false; status(); await signOutAdmin().catch(() => status('Sign-in could not finish. Please try again.')); });
$('refresh').addEventListener('click', refresh);
$('retry').addEventListener('click', refresh);
$('range').addEventListener('change', () => { void refresh(); });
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
