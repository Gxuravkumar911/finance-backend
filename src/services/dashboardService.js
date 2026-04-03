const { db } = require('../config/database');

function getSummary() {
  const totals = db.prepare(`
    SELECT
      COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) AS total_income,
      COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS total_expenses,
      COUNT(*) AS total_records
    FROM financial_records WHERE is_deleted = 0
  `).get();

  return {
    total_income: totals.total_income,
    total_expenses: totals.total_expenses,
    net_balance: totals.total_income - totals.total_expenses,
    total_records: totals.total_records,
  };
}

function getCategoryTotals() {
  return db.prepare(`
    SELECT category, type,
      SUM(amount) AS total,
      COUNT(*) AS count
    FROM financial_records
    WHERE is_deleted = 0
    GROUP BY category, type
    ORDER BY total DESC
  `).all();
}

function getMonthlyTrends(months = 12) {
  return db.prepare(`
    SELECT
      strftime('%Y-%m', date) AS month,
      SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) AS income,
      SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) AS expenses,
      SUM(CASE WHEN type = 'income' THEN amount ELSE -amount END) AS net
    FROM financial_records
    WHERE is_deleted = 0
      AND date >= date('now', '-' || ? || ' months')
    GROUP BY month
    ORDER BY month DESC
  `).all(months);
}

function getRecentActivity(limit = 10) {
  return db.prepare(`
    SELECT * FROM financial_records
    WHERE is_deleted = 0
    ORDER BY created_at DESC
    LIMIT ?
  `).all(limit);
}

function getWeeklyTrends(weeks = 8) {
  return db.prepare(`
    SELECT
      strftime('%Y-W%W', date) AS week,
      SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) AS income,
      SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) AS expenses,
      SUM(CASE WHEN type = 'income' THEN amount ELSE -amount END) AS net
    FROM financial_records
    WHERE is_deleted = 0
      AND date >= date('now', '-' || ? || ' days')
    GROUP BY week
    ORDER BY week DESC
  `).all(weeks * 7);
}

module.exports = { getSummary, getCategoryTotals, getMonthlyTrends, getRecentActivity, getWeeklyTrends };
