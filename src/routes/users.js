const { Router } = require('express');
const userService = require('../services/userService');
const { authenticate, authorize } = require('../middleware/auth');
const { updateUserRules } = require('../validators/users');
const validate = require('../middleware/validate');

const router = Router();

router.use(authenticate);

router.get('/me', (req, res) => {
  res.json(req.user);
});

// admin-only below
router.get('/', authorize('admin'), (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  res.json(userService.listUsers({ page, limit }));
});

router.get('/:id', authorize('admin'), (req, res) => {
  const user = userService.getUserById(parseInt(req.params.id));
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(user);
});

router.patch('/:id', authorize('admin'), updateUserRules, validate, (req, res) => {
  const result = userService.updateUser(parseInt(req.params.id), req.body);
  if (result.error) return res.status(result.status).json({ error: result.error });
  res.json(result.data);
});

module.exports = router;
