const { Router } = require('express');
const dashboardService = require('../services/dashboardService');
const { authenticate, authorize } = require('../middleware/auth');

const router = Router();

router.use(authenticate, authorize('analyst', 'admin'));

router.get('/summary', (req, res) => {
  res.json(dashboardService.getSummary());
});

router.get('/categories', (req, res) => {
  res.json(dashboardService.getCategoryTotals());
});

router.get('/trends/monthly', (req, res) => {
  const months = parseInt(req.query.months) || 12;
  res.json(dashboardService.getMonthlyTrends(months));
});

router.get('/trends/weekly', (req, res) => {
  const weeks = parseInt(req.query.weeks) || 8;
  res.json(dashboardService.getWeeklyTrends(weeks));
});

router.get('/recent', (req, res) => {
  const limit = Math.min(parseInt(req.query.limit) || 10, 50);
  res.json(dashboardService.getRecentActivity(limit));
});

module.exports = router;
