import { query, handler, send, HOURLY_RATE_SQL } from '../_db.js';

export default handler(async (req, res) => {
  const id = req.query?.id ?? new URL(req.url, 'http://localhost').pathname.split('/').pop();
  if (!id) return send(res, 400, { error: 'No shift was asked for.' });

  const [shift] = await query(
    `SELECT s.id, s.title, s.description, s.requirements, s.area, s.city,
            s."payAmount"::float8 AS "payAmount", s."payUnit", s.currency,
            s."hoursPerWeek", s."startsAt", s."endsAt", s."isUrgent", s.status,
            b.name AS business, b.description AS "businessAbout",
            c.name AS category, c.slug AS "categorySlug",
            round((${HOURLY_RATE_SQL})::numeric, 0)::float8 AS hourly_rate
       FROM shifts s
       JOIN businesses b ON b.id = s."businessId"
       JOIN categories c ON c.id = s."categoryId"
      WHERE s.id = $1`,
    [id],
  );

  if (!shift) return send(res, 404, { error: 'That shift is no longer listed.' });

  const skills = await query(
    `SELECT sk.name FROM shift_skills ss
       JOIN skills sk ON sk.id = ss."skillId"
      WHERE ss."shiftId" = $1
      ORDER BY sk.name`,
    [id],
  );

  // What similar work pays nearby. This is the number behind the fair-pay line:
  // same category, same area, every pay unit converted to an hourly rate first.
  // The shift itself is left out, so it is only ever compared with the others.
  const [benchmark] = await query(
    `WITH peers AS (
       SELECT ${HOURLY_RATE_SQL} AS rate
         FROM shifts s
        WHERE s.id <> $1
          AND s."categoryId" = (SELECT "categoryId" FROM shifts WHERE id = $1)
          AND s.area = (SELECT area FROM shifts WHERE id = $1)
          AND s.status IN ('OPEN', 'FILLED')
     )
     SELECT round(min(rate))::float8  AS low,
            round(percentile_cont(0.5) WITHIN GROUP (ORDER BY rate)::numeric)::float8 AS median,
            round(max(rate))::float8  AS high,
            count(*)::int             AS compared_with
       FROM peers`,
    [id],
  );

  const verdict =
    !benchmark || benchmark.compared_with < 1 || benchmark.median == null
      ? null
      : shift.hourly_rate >= benchmark.median
        ? 'at or above the usual rate'
        : 'below the usual rate';

  send(res, 200, { shift, skills: skills.map((s) => s.name), benchmark, verdict });
});
