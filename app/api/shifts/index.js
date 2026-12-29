import { query, handler, send, HOURLY_RATE_SQL, OPEN_AND_UPCOMING } from '../_db.js';

const SORTS = {
  soonest: 's."isUrgent" DESC, s."startsAt" ASC',
  pay: 'hourly_rate DESC NULLS LAST',
  newest: 's."createdAt" DESC',
};

export default handler(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const category = url.searchParams.get('category');
  const area = url.searchParams.get('area');
  const q = url.searchParams.get('q');
  const urgentOnly = url.searchParams.get('urgent') === 'true';
  const sort = SORTS[url.searchParams.get('sort')] ?? SORTS.soonest;
  const limit = Math.min(Number(url.searchParams.get('limit')) || 24, 60);

  const where = [OPEN_AND_UPCOMING];
  const params = [];

  if (category) {
    params.push(category);
    where.push(`c.slug = $${params.length}`);
  }
  if (area) {
    params.push(area);
    where.push(`s.area = $${params.length}`);
  }
  if (urgentOnly) where.push('s."isUrgent" = true');
  if (q) {
    // Parameterised, so a value like "%" or a regex is just text, never code.
    params.push(`%${q}%`);
    where.push(`(s.title ILIKE $${params.length} OR b.name ILIKE $${params.length})`);
  }
  params.push(limit);

  const rows = await query(
    `SELECT s.id, s.title, s.area, s.city,
            s."payAmount"::float8 AS "payAmount", s."payUnit", s.currency,
            s."hoursPerWeek", s."startsAt", s."endsAt", s."isUrgent",
            b.name AS business, c.name AS category, c.slug AS "categorySlug",
            round((${HOURLY_RATE_SQL})::numeric, 0)::float8 AS hourly_rate
       FROM shifts s
       JOIN businesses b ON b.id = s."businessId"
       JOIN categories c ON c.id = s."categoryId"
      WHERE ${where.join(' AND ')}
      ORDER BY ${sort}
      LIMIT $${params.length}`,
    params,
  );

  send(res, 200, { shifts: rows });
});
