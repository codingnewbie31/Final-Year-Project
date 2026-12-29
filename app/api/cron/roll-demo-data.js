import { query, handler, send } from '../_db.js';

/**
 * Keeps the demo alive.
 *
 * The seed data is written relative to the moment it was loaded, so after a
 * few days every shift has already started and the site looks empty. This runs
 * once a day and moves any open shift that is now in the past forward by whole
 * weeks, which keeps its weekday and its time of day intact: the Saturday
 * evening café shift stays a Saturday evening café shift.
 *
 * Closed and filled shifts are left alone, because they are the history an
 * employer would expect to still see.
 *
 * This exists only because the site runs on seed data. Once real businesses
 * post real shifts, delete it.
 */
export default handler(async (req, res) => {
  const secret = process.env.CRON_SECRET;
  const auth = req.headers?.authorization;
  if (secret && auth !== `Bearer ${secret}`) {
    return send(res, 401, { error: 'Not allowed.' });
  }

  const moved = await query(
    `WITH stale AS (
       SELECT id,
              make_interval(weeks => GREATEST(
                1,
                ceil(EXTRACT(EPOCH FROM (now() - "startsAt")) / 604800)::int
              )) AS move_by
         FROM shifts
        WHERE status = 'OPEN' AND "startsAt" < now()
     )
     UPDATE shifts s
        SET "startsAt"  = s."startsAt" + stale.move_by,
            "endsAt"    = s."endsAt"   + stale.move_by,
            "updatedAt" = now()
       FROM stale
      WHERE stale.id = s.id
      RETURNING s.id`,
  );

  send(res, 200, { moved: moved.length });
});
