-- Store instants, not wall-clock readings.
--
-- The first migration used `timestamp(3)` (without a time zone), which is
-- Prisma's default. A value like "2026-12-29 12:12" then carries no zone, so
-- every reader has to guess one. Prisma's own client assumes UTC, but the
-- plain pg driver the API uses assumes the server's local zone, and the two
-- disagreed by five hours: shifts that had not started yet were shown as
-- already past, and the urgent countdown never appeared.
--
-- `timestamptz` stores a single moment in time. Every client then reads the
-- same instant and renders it in the reader's own zone, which is what a user
-- in Peshawar and a server in Singapore both need.
--
-- The existing values were written as UTC wall-clock readings, so they are
-- reinterpreted with `AT TIME ZONE 'UTC'`, which preserves the instant.

ALTER TABLE "users"
  ALTER COLUMN "createdAt" TYPE TIMESTAMPTZ(3) USING "createdAt" AT TIME ZONE 'UTC',
  ALTER COLUMN "updatedAt" TYPE TIMESTAMPTZ(3) USING "updatedAt" AT TIME ZONE 'UTC';

ALTER TABLE "seeker_profiles"
  ALTER COLUMN "createdAt" TYPE TIMESTAMPTZ(3) USING "createdAt" AT TIME ZONE 'UTC',
  ALTER COLUMN "updatedAt" TYPE TIMESTAMPTZ(3) USING "updatedAt" AT TIME ZONE 'UTC';

ALTER TABLE "businesses"
  ALTER COLUMN "createdAt" TYPE TIMESTAMPTZ(3) USING "createdAt" AT TIME ZONE 'UTC',
  ALTER COLUMN "updatedAt" TYPE TIMESTAMPTZ(3) USING "updatedAt" AT TIME ZONE 'UTC';

ALTER TABLE "shifts"
  ALTER COLUMN "startsAt"  TYPE TIMESTAMPTZ(3) USING "startsAt"  AT TIME ZONE 'UTC',
  ALTER COLUMN "endsAt"    TYPE TIMESTAMPTZ(3) USING "endsAt"    AT TIME ZONE 'UTC',
  ALTER COLUMN "createdAt" TYPE TIMESTAMPTZ(3) USING "createdAt" AT TIME ZONE 'UTC',
  ALTER COLUMN "updatedAt" TYPE TIMESTAMPTZ(3) USING "updatedAt" AT TIME ZONE 'UTC';

ALTER TABLE "applications"
  ALTER COLUMN "decidedAt" TYPE TIMESTAMPTZ(3) USING "decidedAt" AT TIME ZONE 'UTC',
  ALTER COLUMN "createdAt" TYPE TIMESTAMPTZ(3) USING "createdAt" AT TIME ZONE 'UTC',
  ALTER COLUMN "updatedAt" TYPE TIMESTAMPTZ(3) USING "updatedAt" AT TIME ZONE 'UTC';

ALTER TABLE "saved_shifts"
  ALTER COLUMN "createdAt" TYPE TIMESTAMPTZ(3) USING "createdAt" AT TIME ZONE 'UTC';

ALTER TABLE "refresh_tokens"
  ALTER COLUMN "expiresAt" TYPE TIMESTAMPTZ(3) USING "expiresAt" AT TIME ZONE 'UTC',
  ALTER COLUMN "revokedAt" TYPE TIMESTAMPTZ(3) USING "revokedAt" AT TIME ZONE 'UTC',
  ALTER COLUMN "createdAt" TYPE TIMESTAMPTZ(3) USING "createdAt" AT TIME ZONE 'UTC';

-- The shift time-order rule is re-checked against the new type.
ALTER TABLE "shifts" DROP CONSTRAINT IF EXISTS "shifts_time_order";
ALTER TABLE "shifts" ADD CONSTRAINT "shifts_time_order" CHECK ("endsAt" > "startsAt");
