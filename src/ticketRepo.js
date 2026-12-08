const COLUMNS = 'id, title, description, status, priority, created_at';

function createTicketRepo(pool) {
  return {
    async ping() {
      await pool.query('SELECT 1 FROM tickets LIMIT 1');
    },
    async list() {
      const { rows } = await pool.query(`SELECT ${COLUMNS} FROM tickets ORDER BY id DESC LIMIT 100`);
      return rows;
    },
    async get(id) {
      const { rows } = await pool.query(`SELECT ${COLUMNS} FROM tickets WHERE id = $1`, [id]);
      return rows[0] || null;
    },
    async create({ title, description, priority = 'normal' }) {
      const { rows } = await pool.query(
        `INSERT INTO tickets (title, description, priority) VALUES ($1, $2, $3) RETURNING ${COLUMNS}`,
        [title, description, priority]
      );
      return rows[0];
    },
  };
}

module.exports = { createTicketRepo };
