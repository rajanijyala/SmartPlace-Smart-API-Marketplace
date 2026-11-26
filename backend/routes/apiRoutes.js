const express = require('express');
const {
  getAllApis,
  getCategories,
  getApiById,
  createApi,
  updateApi,
  deleteApi,
} = require('../controllers/apiController');
const { protect, optionalAuth, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/categories', getCategories);
router.get('/', getAllApis);
router.get('/:id', optionalAuth, getApiById);
router.post('/', protect, adminOnly, createApi);
router.put('/:id', protect, adminOnly, updateApi);
router.delete('/:id', protect, adminOnly, deleteApi);

module.exports = router;
