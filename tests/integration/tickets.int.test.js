// Runs against a real PostgreSQL database that Flyway has migrated.
// In CI the database is a disposable service container (see the workflow).
const { Pool } = require('pg');
const request = require('supertest');
const { createApp } = require('../../src/app');
const { createTicketRepo } = require('../../src/ticketRepo');

const url = process.env.DATABASE_URL;
if (!url && process.env.CI) throw new Error('DATABASE_URL is required for integration tests in CI');
const suite = url ? describe : describe.skip;

suite('tickets API with PostgreSQL (integration)', () => {
  let pool;
  let app;

  beforeAll(() => {
    pool = new Pool({ connectionString: url });
    app = createApp({ repo: createTicketRepo(pool) });
  });
  beforeEach(() => pool.query('TRUNCATE tickets RESTART IDENTITY'));
  afterAll(() => pool.end());

  test('database is reachable and migrated', async () => {
    expect((await request(app).get('/ready')).status).toBe(200);
  });

  test('ticket is stored and read back with database defaults', async () => {
    const created = await request(app).post('/api/tickets').send({ title: 'Cannot download invoice' });
    expect(created.status).toBe(201);
    const read = await request(app).get(`/api/tickets/${created.body.id}`);
    expect(read.body).toMatchObject({ title: 'Cannot download invoice', description: '', status: 'open' });
    expect(new Date(read.body.created_at).toString()).not.toBe('Invalid Date');
  });

  test('priority defaults to normal and can be set', async () => {
    const normal = await request(app).post('/api/tickets').send({ title: 'Default priority' });
    const high = await request(app).post('/api/tickets').send({ title: 'Urgent outage', priority: 'high' });
    expect(normal.body.priority).toBe('normal');
    expect(high.body.priority).toBe('high');
  });

  test('list returns newest ticket first', async () => {
    await request(app).post('/api/tickets').send({ title: 'Older ticket' });
    await request(app).post('/api/tickets').send({ title: 'Newer ticket' });
    const res = await request(app).get('/api/tickets');
    expect(res.body.map((t) => t.title)).toEqual(['Newer ticket', 'Older ticket']);
  });

  test('unknown id returns 404', async () => {
    expect((await request(app).get('/api/tickets/12345')).status).toBe(404);
  });
});
