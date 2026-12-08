const path = require('path');
const express = require('express');
const { validateTicket } = require('./validation');

function createApp({ repo, version = 'dev' }) {
  const app = express();
  app.use(express.json({ limit: '10kb' }));

  // Liveness: the process is running.
  app.get('/health', (req, res) => res.json({ status: 'ok', version }));

  // Readiness: the database is reachable and migrated.
  app.get('/ready', async (req, res) => {
    try {
      await repo.ping();
      res.json({ status: 'ready' });
    } catch {
      res.status(503).json({ status: 'not ready' });
    }
  });

  app.get('/api/tickets', async (req, res, next) => {
    try {
      res.json(await repo.list());
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/tickets/:id', async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ errors: ['id must be a positive integer'] });
      }
      const ticket = await repo.get(id);
      if (!ticket) return res.status(404).json({ errors: ['ticket not found'] });
      res.json(ticket);
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/tickets', async (req, res, next) => {
    try {
      const errors = validateTicket(req.body);
      if (errors.length) return res.status(400).json({ errors });
      const ticket = await repo.create({
        title: req.body.title.trim(),
        description: req.body.description || '',
        priority: req.body.priority || 'normal',
      });
      res.status(201).json(ticket);
    } catch (err) {
      next(err);
    }
  });

  // Compiled front end (copied to dist/public by the build).
  app.use(express.static(path.join(__dirname, 'public')));

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
      return res.status(400).json({ errors: ['invalid JSON'] });
    }
    console.error(err);
    res.status(500).json({ errors: ['internal error'] });
  });

  return app;
}

module.exports = { createApp };
