// Acceptance tests in Given/When/Then form, run by the pipeline against the
// deployed staging environment (BASE_URL points to the port-forwarded service).
const request = require('supertest');

const base = process.env.BASE_URL;
const feature = base ? describe : describe.skip;

feature('Feature: customer creates a support ticket', () => {
  test('Scenario: the portal page is available', async () => {
    // When the customer opens the portal
    const res = await request(base).get('/');
    // Then the portal page is shown
    expect(res.status).toBe(200);
    expect(res.text).toContain('Customer Portal');
  });

  test('Scenario: a valid ticket is created and appears in the list', async () => {
    // Given a customer with a problem
    const title = `Acceptance ticket ${Date.now()}`;
    // When the customer submits a ticket
    const created = await request(base).post('/api/tickets').send({ title, description: 'Created by pipeline' });
    // Then the ticket is accepted and listed
    expect(created.status).toBe(201);
    const list = await request(base).get('/api/tickets');
    expect(list.body.map((t) => t.title)).toContain(title);
  });

  test('Scenario: a ticket without a proper title is rejected', async () => {
    const res = await request(base).post('/api/tickets').send({ title: '' });
    expect(res.status).toBe(400);
  });
});
