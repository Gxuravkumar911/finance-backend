const { db } = require('../config/database');

function createRecord(userId, data) {
  const result = db.prepare(
    'INSERT INTO financial_records (user_id, amount, type, category, date, description) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(userId, data.amount, data.type, data.category, data.date, data.description || null);

  return db.prepare('SELECT * FROM financial_records WHERE id = ?').get(result.lastInsertRowid);
}

function listRecords(filters = {}) {
  const { page = 1, limit = 20, type, category, from, to, search } = filters;
  const conditions = ['is_deleted = 0'];
  const params = [];

  if (type) { conditions.push('type = ?'); params.push(type); }
  if (category) { conditions.push('category = ?'); params.push(category); }
  if (from) { conditions.push('date >= ?'); params.push(from); }
  if (to) { conditions.push('date <= ?'); params.push(to); }
  if (search) { conditions.push('description LIKE ?'); params.push(`%${search}%`); }

  const where = conditions.join(' AND ');
  const offset = (page - 1) * limit;

  const records = db.prepare(
    `SELECT * FROM financial_records WHERE ${where} ORDER BY date DESC LIMIT ? OFFSET ?`
  ).all(...params, limit, offset);

  const { total } = db.prepare(
    `SELECT COUNT(*) as total FROM financial_records WHERE ${where}`
  ).all(...params)[0];

  return { records, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

function getRecordById(id) {
  return db.prepare('SELECT * FROM financial_records WHERE id = ? AND is_deleted = 0').get(id);
}

function updateRecord(id, data) {
  const record = getRecordById(id);
  if (!record) return { error: 'Record not found', status: 404 };

  const fields = [];
  const values = [];
  for (const [key, value] of Object.entries(data)) {
    if (['amount', 'type', 'category', 'date', 'description'].includes(key) && value !== undefined) {
      fields.push(`${key} = ?`);
      values.push(value);
    }
  }
  if (fields.length === 0) return { error: 'Nothing to update', status: 400 };

  fields.push("updated_at = datetime('now')");
  values.push(id);
  db.prepare(`UPDATE financial_records SET ${fields.join(', ')} WHERE id = ?`).run(...values);

  return { data: getRecordById(id) };
  // TODO: maybe add audit log for record changes
}

function deleteRecord(id) {
  const record = getRecordById(id);
  if (!record) return { error: 'Record not found', status: 404 };

  db.prepare("UPDATE financial_records SET is_deleted = 1, updated_at = datetime('now') WHERE id = ?").run(id);
  return { data: { message: 'Deleted successfully' } };
}

module.exports = { createRecord, listRecords, getRecordById, updateRecord, deleteRecord };
