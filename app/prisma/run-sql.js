// Runs checks.sql or queries.sql and prints what the database says.
//   node prisma/run-sql.js checks     each rule-breaking insert should be refused
//   node prisma/run-sql.js queries    prints the rows
//
// It exists so nobody needs psql installed (Windows does not ship with it).
// Everything runs inside one transaction that is always rolled back, so it
// never leaves anything behind, even when pointed at the live database.
import 'dotenv/config';
import { readFileSync } from 'node:fs';
import pg from 'pg';

const name = process.argv[2];
if (!['checks', 'queries'].includes(name)) {
  console.error('Usage: node prisma/run-sql.js checks|queries');
  process.exit(1);
}

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('DATABASE_URL is not set. Copy .env.example to .env and fill it in.');
  process.exit(1);
}

// Split the file at its \echo headings: [heading, sql, heading, sql, ...]
const file = readFileSync(new URL(`./${name}.sql`, import.meta.url), 'utf8');
const parts = file
  .replace(/^\\set .*$/gm, '')
  .split(/^\\echo '(.*)'\s*$/m)
  .slice(1);

const client = new pg.Client({
  connectionString,
  ssl: connectionString.includes('localhost') ? false : { rejectUnauthorized: true },
});

let refused = 0;
let accepted = 0;

try {
  await client.connect();
  await client.query('BEGIN');

  for (let i = 0; i < parts.length; i += 2) {
    const heading = parts[i].replaceAll("''", "'");
    const sql = parts[i + 1].trim();
    if (!sql) continue;
    console.log(`\n${heading}`);

    await client.query('SAVEPOINT step');
    try {
      const { command, rows } = await client.query(sql);
      if (command === 'SELECT') {
        console.table(rows);
      } else {
        accepted += 1;
        console.log('  ACCEPTED, which should not happen');
      }
    } catch (err) {
      await client.query('ROLLBACK TO SAVEPOINT step');
      if (name === 'queries') throw err;
      refused += 1;
      console.log(`  refused: ${err.message}`);
    }
  }

  if (name === 'checks') {
    console.log(`\n${refused} refused, ${accepted} accepted.`);
    if (accepted > 0) process.exitCode = 1;
  }
} catch (err) {
  console.error(`\nStopped: ${err.message}`);
  process.exitCode = 1;
} finally {
  await client.query('ROLLBACK').catch(() => {});
  await client.end().catch(() => {});
}
