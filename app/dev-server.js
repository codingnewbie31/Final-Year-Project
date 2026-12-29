// Local stand-in for Vercel's serverless runtime.
//
// On Vercel each file in api/ becomes its own function and the routing is
// automatic. Locally we mount the very same handler files on an Express app,
// so what is tested here is what is deployed. Vite proxies /api to this port.

import express from 'express';
import 'dotenv/config';

const PORT = process.env.API_PORT || 3001;
const app = express();

const [summary, shiftsList, shiftById, rollDemo] = await Promise.all([
  import('./api/summary.js'),
  import('./api/shifts/index.js'),
  import('./api/shifts/[id].js'),
  import('./api/cron/roll-demo-data.js'),
]);

app.get('/api/summary', (req, res) => summary.default(req, res));
app.get('/api/shifts', (req, res) => shiftsList.default(req, res));
app.get('/api/shifts/:id', (req, res) => {
  req.query = { ...req.query, id: req.params.id };
  return shiftById.default(req, res);
});

app.get('/api/cron/roll-demo-data', (req, res) => rollDemo.default(req, res));

app.use('/api', (_req, res) => {
  res.statusCode = 404;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({ error: 'No such endpoint.' }));
});

app.listen(PORT, () => console.log(`api  ready on http://localhost:${PORT}`));
