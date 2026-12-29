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

// Shift work happens in one place, so its times are shown as the clock reads
// there, wherever the visitor is. Every city in Pakistan shares this zone. When
// Haazir lists shifts in another country, the zone should come from the shift.
const JOB_ZONE = { id: 'Asia/Karachi', name: 'PKT' };

/** "Today, 6 PM to 11:30 PM", naming the zone only for visitors whose clock differs. */
export function whenLabel(startsAt, endsAt, zone = JOB_ZONE) {
  const s = new Date(startsAt);
  const e = new Date(endsAt);
  const time = (d, timeZone) =>
    d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone })
      .replace(':00', '')
      .replace(/\s/, '\u00a0');
  const date = (d) =>
    d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: zone.id });
  const day = date(new Date()) === date(s) ? 'Today' : date(s);
  const elsewhere = time(s, zone.id) !== time(s);
  return `${day}, ${time(s, zone.id)} to ${time(e, zone.id)}${elsewhere ? ` ${zone.name}` : ''}`;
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
