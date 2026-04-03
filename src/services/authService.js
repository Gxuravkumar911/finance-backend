const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { db } = require('../config/database');

function register({ name, email, password, role = 'viewer' }) {
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    return { error: 'An account with this email already exists', status: 409 };
  }

  const hash = bcrypt.hashSync(password, 10);
  const result = db.prepare(
    'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)'
  ).run(name, email, hash, role);

  const user = db.prepare('SELECT id, name, email, role, is_active, created_at FROM users WHERE id = ?').get(result.lastInsertRowid);
  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '24h' });

  return { data: { user, token } };
}

function login({ email, password }) {
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user) {
    return { error: 'Invalid credentials', status: 401 };
  }
  if (!user.is_active) {
    return { error: 'This account is disabled, contact admin', status: 403 };
  }
  if (!bcrypt.compareSync(password, user.password)) {
    return { error: 'Invalid credentials', status: 401 };
  }

  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '24h' });
  const { password: _, ...safeUser } = user;
  return { data: { user: safeUser, token } };
}

module.exports = { register, login };
