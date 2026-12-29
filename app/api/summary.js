import { query, handler, send, HOURLY_RATE_SQL, OPEN_AND_UPCOMING } from './_db.js';

export default handler(async (_req, res) => {
  const [totals] = await query(
    `SELECT count(*)::int AS open_shifts,
            count(DISTINCT s.area)::int AS areas,
            round(min(${HOURLY_RATE_SQL}))::float8 AS pay_low,
            round(max(${HOURLY_RATE_SQL}))::float8 AS pay_high,
            count(*) FILTER (WHERE s."isUrgent")::int AS urgent
       FROM shifts s
      WHERE ${OPEN_AND_UPCOMING}`,
  );

  const categories = await query(
    `SELECT c.name, c.slug, count(s.id)::int AS open_shifts
       FROM categories c
       LEFT JOIN shifts s ON s."categoryId" = c.id AND ${OPEN_AND_UPCOMING}
      GROUP BY c.name, c.slug
      ORDER BY open_shifts DESC, c.name`,
  );

  const areas = await query(
    `SELECT s.area, count(*)::int AS open_shifts
       FROM shifts s
      WHERE ${OPEN_AND_UPCOMING}
      GROUP BY s.area
      ORDER BY open_shifts DESC, s.area`,
  );

  send(res, 200, { totals, categories, areas });
});
