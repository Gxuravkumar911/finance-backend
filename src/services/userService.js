const { db } = require('../config/database');

function listUsers({ page = 1, limit = 20 }) {
  const offset = (page - 1) * limit;
  const users = db.prepare(
    'SELECT id, name, email, role, is_active, created_at, updated_at FROM users ORDER BY created_at DESC LIMIT ? OFFSET ?'
  ).all(limit, offset);
  const { total } = db.prepare('SELECT COUNT(*) as total FROM users').get();
  return { users, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

function getUserById(id) {
  return db.prepare('SELECT id, name, email, role, is_active, created_at, updated_at FROM users WHERE id = ?').get(id);
}

function updateUser(id, updates) {
  const user = db.prepare('SELECT id FROM users WHERE id = ?').get(id);
  if (!user) return { error: 'User not found', status: 404 };

  const fields = [];
  const values = [];
  for (const [key, value] of Object.entries(updates)) {
    if (['name', 'role', 'is_active'].includes(key) && value !== undefined) {
      fields.push(`${key} = ?`);
      values.push(key === 'is_active' ? (value ? 1 : 0) : value);
    }
  }
  if (fields.length === 0) return { error: 'Nothing to update', status: 400 };

  fields.push("updated_at = datetime('now')");
  values.push(id);
  db.prepare(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`).run(...values);

  return { data: getUserById(id) };
}

module.exports = { listUsers, getUserById, updateUser };
