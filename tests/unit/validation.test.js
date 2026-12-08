const { validateTicket } = require('../../src/validation');

describe('validateTicket', () => {
  test('accepts a valid ticket', () => {
    expect(validateTicket({ title: 'Login fails', description: 'Error 500' })).toEqual([]);
  });

  test('description is optional', () => {
    expect(validateTicket({ title: 'Invoice missing' })).toEqual([]);
  });

  test.each([undefined, null, 'text', []])('rejects a non-object body (%p)', (body) => {
    expect(validateTicket(body)).toEqual(['body must be a JSON object']);
  });

  test.each(['', 'ab', '   ', 'x'.repeat(121), 42])('rejects an invalid title (%p)', (title) => {
    expect(validateTicket({ title })).toContain('title must be 3-120 characters');
  });

  test.each(['low', 'normal', 'high'])('accepts priority %s', (priority) => {
    expect(validateTicket({ title: 'Valid title', priority })).toEqual([]);
  });

  test('rejects an unknown priority', () => {
    expect(validateTicket({ title: 'Valid title', priority: 'urgent' })).toEqual(['priority must be one of low, normal, high']);
  });

  test('rejects a description that is too long', () => {
    expect(validateTicket({ title: 'Valid title', description: 'x'.repeat(2001) })).toHaveLength(1);
  });
});
