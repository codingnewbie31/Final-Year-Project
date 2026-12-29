export async function get(path) {
  const res = await fetch(path);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || 'Could not load that just now.');
  return body;
}

const UNIT = {
  HOURLY: 'an hour',
  DAILY: 'a day',
  PER_SHIFT: 'a shift',
  WEEKLY: 'a week',
  MONTHLY: 'a month',
};

export const money = (n, currency = 'PKR') =>
  `${currency === 'PKR' ? 'Rs' : currency} ${Number(n).toLocaleString('en-PK')}`;

export const payUnit = (unit) => UNIT[unit] ?? '';

/** "Sat 6:00 PM to 11:00 PM", or with the date when it is not today. */
export function whenLabel(startsAt, endsAt) {
  const s = new Date(startsAt);
  const e = new Date(endsAt);
  const time = (d) => d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  const today = new Date().toDateString() === s.toDateString();
  const day = today ? 'Today' : s.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  return `${day}, ${time(s)} to ${time(e)}`;
}

/**
 * The badge on an urgent shift. A live countdown only while the shift is
 * genuinely close, because "starts in 25h" does not read as urgent; further
 * out it just says so. Returns null once the shift has started.
 */
export function urgentLabel(startsAt) {
  const mins = Math.floor((new Date(startsAt) - Date.now()) / 60000);
  if (mins <= 0) return null;
  if (mins < 60) return `Starts in ${mins}m`;
  if (mins < 12 * 60) return `Starts in ${Math.floor(mins / 60)}h ${String(mins % 60).padStart(2, '0')}m`;
  return 'Urgent';
}
