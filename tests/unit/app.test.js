const request = require('supertest');
const { createApp } = require('../../src/app');
const { createMemoryRepo } = require('../helpers/memoryRepo');

describe('portal API (unit, in-memory repository)', () => {
  let app;
  beforeEach(() => {
    app = createApp({ repo: createMemoryRepo(), version: 'test-sha' });
  });

  test('GET /health reports the deployed version', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok', version: 'test-sha' });
  });

  test('GET /ready returns 503 when the database is unavailable', async () => {
    const broken = createApp({ repo: createMemoryRepo({ failPing: true }) });
    expect((await request(broken).get('/ready')).status).toBe(503);
    expect((await request(app).get('/ready')).status).toBe(200);
  });

  test('POST /api/tickets creates a ticket', async () => {
    const res = await request(app).post('/api/tickets').send({ title: '  Password reset  ' });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ id: 1, title: 'Password reset', status: 'open' });
  });

  test('POST /api/tickets rejects invalid input', async () => {
    const res = await request(app).post('/api/tickets').send({ title: 'x' });
    expect(res.status).toBe(400);
    expect(res.body.errors).toHaveLength(1);
  });

  test('POST /api/tickets rejects malformed JSON', async () => {
    const res = await request(app).post('/api/tickets').set('Content-Type', 'application/json').send('{"title":');
    expect(res.status).toBe(400);
  });

  test('GET /api/tickets lists newest first', async () => {
    await request(app).post('/api/tickets').send({ title: 'First issue' });
    await request(app).post('/api/tickets').send({ title: 'Second issue' });
    const res = await request(app).get('/api/tickets');
    expect(res.body.map((t) => t.title)).toEqual(['Second issue', 'First issue']);
  });

  test('GET /api/tickets/:id handles found, missing and invalid ids', async () => {
    await request(app).post('/api/tickets').send({ title: 'Some issue' });
    expect((await request(app).get('/api/tickets/1')).status).toBe(200);
    expect((await request(app).get('/api/tickets/99')).status).toBe(404);
    expect((await request(app).get('/api/tickets/abc')).status).toBe(400);
  });

  test('repository errors return 500 without leaking details', async () => {
    const failing = createApp({ repo: { list: async () => { throw new Error('boom'); } } });
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const res = await request(failing).get('/api/tickets');
    spy.mockRestore();
    expect(res.status).toBe(500);
    expect(res.body).toEqual({ errors: ['internal error'] });
  });
});
