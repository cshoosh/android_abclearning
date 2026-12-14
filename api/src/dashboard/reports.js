import metricKeys from '../../../services/metrics/keys.json';

export function reportRange(searchParams, now = new Date()) {
  // UTC ingestion dates, inclusive; restrict SQL work to the active 90-day window.
  const days = searchParams.get('days') ?? '7';
  if (!['1', '7', '30', '90'].includes(days) || [...searchParams.keys()].some(key => key !== 'days')) return null;
  const end = new Date(now.toISOString().slice(0, 10));
  const start = new Date(end); start.setUTCDate(start.getUTCDate() - Number(days) + 1);
  return { days: Number(days), start: start.toISOString().slice(0, 10), end: end.toISOString().slice(0, 10) };
}

export function buildReport(rows, range, now = new Date()) {
  const activityIds = [...new Set(metricKeys.filter(key => key.startsWith('open:')).map(key => key.slice(5)))];
  const activities = Object.fromEntries(activityIds.map(id => [id, { id, opens: 0, completions: 0 }]));
  const errors = Object.fromEntries(metricKeys.filter(key => key.startsWith('error:')).map(key => [key.slice(6), 0]));
  const daily = {};
  for (let offset = 0; offset < range.days; offset++) {
    const date = new Date(range.start); date.setUTCDate(date.getUTCDate() + offset);
    const day = date.toISOString().slice(0, 10);
    daily[day] = { day, appOpens: 0, activityOpens: 0, completions: 0, errors: 0 };
  }
  for (const row of rows) {
    const day = daily[row.day];
    if (!day || !metricKeys.includes(row.metric) || !Number.isSafeInteger(row.count) || row.count < 0) continue;
    const [kind, id] = row.metric.split(':');
    if (kind === 'app_open') day.appOpens += row.count;
    else if (kind === 'open') { activities[id].opens += row.count; day.activityOpens += row.count; }
    else if (kind === 'complete') { activities[id].completions += row.count; day.completions += row.count; }
    else if (kind === 'error') { errors[id] += row.count; day.errors += row.count; }
  }
  const days = Object.values(daily);
  return {
    range, generatedAt: now.toISOString(),
    totals: days.reduce((totals, day) => ({ appOpens: totals.appOpens + day.appOpens, activityOpens: totals.activityOpens + day.activityOpens, completions: totals.completions + day.completions, errors: totals.errors + day.errors }), { appOpens: 0, activityOpens: 0, completions: 0, errors: 0 }),
    activities: Object.values(activities).sort((a, b) => b.opens - a.opens || b.completions - a.completions || a.id.localeCompare(b.id)),
    errors, daily: days,
  };
}

export async function readReport(db, range) {
  const { results } = await db.prepare('SELECT day,metric,count FROM daily_metrics WHERE day >= ? AND day <= ? ORDER BY day,metric').bind(range.start, range.end).all();
  return buildReport(results, range);
}
