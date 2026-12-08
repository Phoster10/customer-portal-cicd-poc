const { Pool } = require('pg');
const { createApp } = require('./app');
const { createTicketRepo } = require('./ticketRepo');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const app = createApp({
  repo: createTicketRepo(pool),
  version: process.env.APP_VERSION || 'dev',
});

const port = Number(process.env.PORT || 3000);
const server = app.listen(port, () => console.log(`portal listening on port ${port}`));

// Graceful shutdown so rolling updates do not drop requests.
process.on('SIGTERM', () => {
  server.close(() => pool.end().then(() => process.exit(0)));
});
