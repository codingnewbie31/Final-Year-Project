# Haazir

Part-time shift work in Peshawar, with the pay shown upfront.

**[Open the live site](https://final-year-project-m1uy.vercel.app)** (sample data, work in progress)

React · Vite · PostgreSQL (Neon) · Prisma · Vercel serverless functions

This repository holds two versions of the same final year project. The tag
[`v1.0`](https://github.com/codingnewbie31/Final-Year-Project/tree/v1.0) is the MERN application
submitted to the university, graded A. The `v2` branch is a rebuild: PostgreSQL in place of MongoDB,
the rules moved out of JavaScript and into the database, a new design, and an AI matching layer
planned next.

---

## The problem

Part-time and daily work in Pakistan is arranged by word of mouth and shop windows. Three things
go wrong, and all three come up in the original thesis research:

- **The pay is hidden.** Workers find out the rate after they have travelled to the shop, or after
  they have started. A daily-wage worker often cannot compare one offer against another.
- **Applying is face to face.** Students in particular avoid walking in and being told no.
- **Businesses needing someone today** have no way to reach nearby people quickly.

## What v2 does about it

**A shift cannot exist without its pay.** Not as a form validation that a developer might forget,
and not as a promise in the documentation. The column is `NOT NULL` and carries a `CHECK` constraint,
so PostgreSQL itself refuses the row:

```sql
INSERT INTO shifts (..., "payAmount", "payUnit", ...)
VALUES (..., 0, 'HOURLY', ...);

ERROR:  new row for relation "shifts" violates check constraint "shifts_pay_positive"
```

Five rules are enforced this way. `app/prisma/checks.sql` tries to break each one and shows the
database refusing:

| Rule | How |
|---|---|
| A shift must pay something | `NOT NULL` plus `CHECK ("payAmount" > 0)` |
| A shift must end after it starts | `CHECK ("endsAt" > "startsAt")` |
| One application per person per shift | unique index on `(shiftId, applicantId)` |
| Every account can be signed into | `CHECK (password OR googleId)` |
| A decided application records when | `CHECK` tying status to `decidedAt` |

**Pay is comparable.** A shift can be paid by the hour, the day, the week, the month or the shift.
A single query converts every one of those to an hourly rate, then compares a shift against others
in the same category and area, so the listing can honestly say whether it pays at or above the
usual rate nearby. Weekly and monthly rates use the shift's own `hoursPerWeek`, because
Rs 20,000 a month means something very different at 10 hours a week than at 50.

## v1 compared with v2

| | v1 (`v1.0`) | v2 (`v2` branch) |
|---|---|---|
| Database | MongoDB, 5 collections | PostgreSQL, 12 tables with foreign keys |
| Pay | optional field | required column, `> 0` enforced by the database |
| Duplicate applications | nothing stopped them | unique index refuses them |
| Employer statistics | a counter column that could drift | counted live with `GROUP BY` |
| Skills | free text on each document | shared `skills` table, ready for matching |
| Sessions | one 60-day JWT in `localStorage` | short access token plus a revocable refresh token *(planned)* |
| Security middleware | registered **after** the routes, so it never ran | ordered correctly *(planned)* |
| Times | naive timestamps | `timestamptz`, so every client reads the same instant |

## Architecture

```
Browser ──► Vercel ──┬──► static React build (Vite)
                     └──► /api/*  serverless functions ──► Neon PostgreSQL (Singapore)
                                      │
                                      └── parameterised SQL over pg
Prisma ───────────────────────────────────► owns the schema and the migrations
```

Prisma defines the schema and runs the migrations. The read API uses parameterised SQL directly,
because the queries that matter here (percentiles, the pay-unit conversion, the fair-pay benchmark)
are clearer written out than expressed through an ORM, and they were designed and tested as SQL in
`app/prisma/queries.sql`. Writes will move to the Prisma client when accounts are added.

## Running it

```bash
cd app
cp .env.example .env      # fill in from the Neon console
npm install
npx prisma migrate deploy # create the tables
npm run db:seed           # realistic Peshawar sample data
npm run dev               # api on :3001, site on :5173
```

Useful checks:

```bash
npm run db:checks         # tries to break each rule; all six attempts should be refused
npm run db:queries        # five example queries, printed as tables
```

Both run inside a transaction that is rolled back, so they leave nothing behind.

## What is built

- [x] PostgreSQL schema, migrations, seed data, and the rules above
- [x] Read API: shift list with filters, shift detail, fair-pay benchmark, site summary
- [x] Landing page, browse with filters, shift detail
- [ ] Accounts: register, sign in, revocable sessions
- [ ] Applying, saved shifts, seeker and employer dashboards
- [ ] Posting a shift
- [ ] AI: CV parsing, semantic matching, and an evaluation against keyword search

## Layout

```
app/          the v2 application: React front end, serverless API, Prisma schema
Backend/      v1, kept for comparison until v2 replaces it
Frontend/     v1, same
```

---

A final year project by [Danyal Fayaz](https://github.com/codingnewbie31).
v1 was built by a team of three, which I led. v2 is my own rebuild.
