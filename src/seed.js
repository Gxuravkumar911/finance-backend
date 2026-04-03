require('dotenv').config();
const bcrypt = require('bcryptjs');
const { db, initialize } = require('./config/database');

initialize();

console.log('seeding db...');

// wipe and reseed everything in one transaction
const seed = db.transaction(() => {
  db.exec('DELETE FROM financial_records');
  db.exec('DELETE FROM users');
  // reset autoincrement so user_ids are predictable
  db.exec("DELETE FROM sqlite_sequence WHERE name IN ('users', 'financial_records')");

  const hash = bcrypt.hashSync('password123', 10);
  const insertUser = db.prepare('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)');

  insertUser.run('Gaurav Kumar', 'admin@example.com', hash, 'admin');
  insertUser.run('Priya Sharma', 'priya@example.com', hash, 'analyst');
  insertUser.run('Rohan M', 'rohan@example.com', hash, 'viewer');

  const insertRecord = db.prepare(
    'INSERT INTO financial_records (user_id, amount, type, category, date, description) VALUES (?, ?, ?, ?, ?, ?)'
  );

  const records = [
    [1, 48500, 'income', 'salary', '2026-03-01', 'march sal - credited late'],
    [1, 48500, 'income', 'salary', '2026-02-01', null],
    [1, 48500, 'income', 'salary', '2026-01-01', null],
    [1, 12750, 'expense', 'rent', '2026-03-02', 'rent + maintenance'],
    [1, 12750, 'expense', 'rent', '2026-02-01', 'rent'],
    [1, 12750, 'expense', 'rent', '2026-01-03', 'rent - paid late'],
    [1, 1847, 'expense', 'utilities', '2026-03-07', 'electricity + wifi'],
    [1, 2340, 'expense', 'groceries', '2026-03-10', 'bigbasket order'],
    [1, 780, 'expense', 'groceries', '2026-03-18', 'zepto - snacks and stuff'],
    [1, 450, 'expense', 'transport', '2026-03-15', 'metro recharge'],
    [2, 15000, 'income', 'freelance', '2026-03-12', 'logo design - client payment'],
    [1, 1100, 'expense', 'entertainment', '2026-03-20', 'coldplay tix lol'],
    [2, 350, 'expense', 'healthcare', '2026-02-15', 'dentist'],
    [1, 2200, 'income', 'investment', '2026-02-20', 'mutual fund dividend'],
    [1, 4999, 'expense', 'education', '2026-01-15', 'udemy courses'],
    [2, 499, 'expense', 'other', '2026-03-25', 'idk what this was - amazon'],
    [1, 199, 'expense', 'entertainment', '2026-03-08', 'spotify annual'],
    [1, 3200, 'expense', 'groceries', '2026-02-22', 'monthly grocery run'],
  ];

  for (const row of records) insertRecord.run(...row);
  console.log(`seeded 3 users + ${records.length} records`);
});

seed();
console.log('done');
