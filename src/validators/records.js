const { body, query } = require('express-validator');

const CATEGORIES = [
  'salary', 'freelance', 'investment', 'rent', 'utilities',
  'groceries', 'transport', 'entertainment', 'healthcare', 'education', 'other'
];

const createRecordRules = [
  body('amount').isFloat({ gt: 0 }).withMessage('Amount must be a positive number'),
  body('type').isIn(['income', 'expense']).withMessage('Type must be income or expense'),
  body('category').isIn(CATEGORIES).withMessage(`Category must be one of: ${CATEGORIES.join(', ')}`),
  body('date').isISO8601().withMessage('Date must be a valid ISO 8601 date'),
  body('description').optional().trim().isLength({ max: 500 }).withMessage('Description max 500 characters'),
];

const updateRecordRules = [
  body('amount').optional().isFloat({ gt: 0 }).withMessage('Amount must be a positive number'),
  body('type').optional().isIn(['income', 'expense']).withMessage('Type must be income or expense'),
  body('category').optional().isIn(CATEGORIES).withMessage(`Category must be one of: ${CATEGORIES.join(', ')}`),
  body('date').optional().isISO8601().withMessage('Date must be a valid ISO 8601 date'),
  body('description').optional().trim().isLength({ max: 500 }).withMessage('Description max 500 characters'),
];

const listRecordRules = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  query('type').optional().isIn(['income', 'expense']),
  query('category').optional().isIn(CATEGORIES),
  query('from').optional().isISO8601(),
  query('to').optional().isISO8601(),
  query('search').optional().trim(),
];

module.exports = { createRecordRules, updateRecordRules, listRecordRules, CATEGORIES };
