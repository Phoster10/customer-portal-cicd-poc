// In-memory replacement for the PostgreSQL repository, used by unit tests.
function createMemoryRepo({ failPing = false } = {}) {
  const tickets = [];
  return {
    async ping() {
      if (failPing) throw new Error('database unavailable');
    },
    async list() {
      return [...tickets].reverse();
    },
    async get(id) {
      return tickets.find((t) => t.id === id) || null;
    },
    async create({ title, description }) {
      const ticket = { id: tickets.length + 1, title, description, status: 'open', created_at: new Date().toISOString() };
      tickets.push(ticket);
      return ticket;
    },
  };
}

module.exports = { createMemoryRepo };
