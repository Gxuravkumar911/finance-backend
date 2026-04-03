const { Router } = require('express');
const recordService = require('../services/recordService');
const { authenticate, authorize } = require('../middleware/auth');
const { createRecordRules, updateRecordRules, listRecordRules } = require('../validators/records');
const validate = require('../middleware/validate');

const router = Router();

router.use(authenticate);

router.get('/', listRecordRules, validate, (req, res) => {
  const filters = {
    page: parseInt(req.query.page) || 1,
    limit: parseInt(req.query.limit) || 20,
    type: req.query.type,
    category: req.query.category,
    from: req.query.from,
    to: req.query.to,
    search: req.query.search,
  };
  res.json(recordService.listRecords(filters));
});

router.get('/:id', (req, res) => {
  const record = recordService.getRecordById(parseInt(req.params.id));
  if (!record) return res.status(404).json({ error: 'Record not found' });
  res.json(record);
});

// only admins can create/update/delete
router.post('/', authorize('admin'), createRecordRules, validate, (req, res) => {
  const record = recordService.createRecord(req.user.id, req.body);
  res.status(201).json(record);
});

router.put('/:id', authorize('admin'), updateRecordRules, validate, (req, res) => {
  const result = recordService.updateRecord(parseInt(req.params.id), req.body);
  if (result.error) return res.status(result.status).json({ error: result.error });
  res.json(result.data);
});

router.delete('/:id', authorize('admin'), (req, res) => {
  const result = recordService.deleteRecord(parseInt(req.params.id));
  if (result.error) return res.status(result.status).json({ error: result.error });
  res.json(result.data);
});

module.exports = router;
