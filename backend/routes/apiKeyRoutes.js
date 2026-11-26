const express = require('express');
const {
  generateApiKey,
  getUserApiKeys,
  revokeApiKey,
} = require('../controllers/apiKeyController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.get('/', getUserApiKeys);
router.post('/', generateApiKey);
router.patch('/:id/revoke', revokeApiKey);

module.exports = router;
