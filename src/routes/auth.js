const { Router } = require('express');
const rateLimit = require('express-rate-limit');
const authService = require('../services/authService');
const { registerRules, loginRules } = require('../validators/auth');
const validate = require('../middleware/validate');

const router = Router();

// prevent brute force on login/register
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { error: 'Too many attempts, try again later' },
});
router.use(authLimiter);

router.post('/register', registerRules, validate, (req, res) => {
  const result = authService.register(req.body);
  if (result.error) return res.status(result.status).json({ error: result.error });
  res.status(201).json(result.data);
});

router.post('/login', loginRules, validate, (req, res) => {
  const result = authService.login(req.body);
  if (result.error) return res.status(result.status).json({ error: result.error });
  res.json(result.data);
});

module.exports = router;
