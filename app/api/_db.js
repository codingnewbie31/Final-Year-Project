import pg from 'pg';

// Neon hands out two addresses. The pooled one (DATABASE_URL) shares a small
// number of real connections between many callers, which is what a serverless
// function needs. The direct one (DIRECT_URL) is only for migrations.
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL is not set. Copy .env.example to .env and fill it in.');
}

// One pool per warm function instance. Vercel reuses the module between
// invocations, so this is created once rather than per request.
const pool =
  globalThis.__haazirPool ??
  new pg.Pool({
    connectionString,
    max: 2,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 10_000,
    ssl: connectionString.includes('localhost') ? false : { rejectUnauthorized: true },
  });

if (process.env.NODE_ENV !== 'production') globalThis.__haazirPool = pool;

/** Run a parameterised query. Values are never concatenated into the SQL. */
export async function query(text, params = []) {
  const result = await pool.query(text, params);
  return result.rows;
}

/**
 * Every pay unit expressed as rupees per hour, so a daily wage and an hourly
 * one can be compared honestly. Weekly and monthly rates use the shift's own
 * hoursPerWeek when it has one, and a 40-hour week when it does not.
 * 4.345 is the average number of weeks in a month.
 */
export const HOURLY_RATE_SQL = `
  CASE s."payUnit"
    WHEN 'HOURLY'    THEN s."payAmount"
    WHEN 'DAILY'     THEN s."payAmount" / 8
    WHEN 'WEEKLY'    THEN s."payAmount" / COALESCE(s."hoursPerWeek", 40)
    WHEN 'MONTHLY'   THEN s."payAmount" / (COALESCE(s."hoursPerWeek", 40) * 4.345)
    WHEN 'PER_SHIFT' THEN s."payAmount"
      / GREATEST(EXTRACT(EPOCH FROM (s."endsAt" - s."startsAt")) / 3600, 1)
  END`;

/** Only shifts a seeker could actually take: open, and not already started. */
export const OPEN_AND_UPCOMING = `s.status = 'OPEN' AND s."startsAt" > now()`;

/** Wrap a handler so one failure cannot take the whole function down silently. */
export function handler(fn) {
  return async (req, res) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    try {
      await fn(req, res);
    } catch (error) {
      // The client is told something went wrong; the detail stays in the log.
      console.error(`[api] ${req.method} ${req.url}`, error);
      if (!res.headersSent) res.statusCode = 500;
      res.end(JSON.stringify({ error: 'Something went wrong. Please try again.' }));
    }
  };
}

export function send(res, status, body) {
  res.statusCode = status;
  // Public, read-only data. A short cache keeps the free database asleep more
  // of the time without the numbers going stale.
  if (status === 200) res.setHeader('Cache-Control', 'public, max-age=30, s-maxage=60');
  res.end(JSON.stringify(body));
}
