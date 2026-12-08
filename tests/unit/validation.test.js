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

  test('rejects a description that is too long', () => {
    expect(validateTicket({ title: 'Valid title', description: 'x'.repeat(2001) })).toHaveLength(1);
  });
});
