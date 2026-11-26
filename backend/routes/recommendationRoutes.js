const express = require('express');
const { getRecommendations, getSimilar } = require('../controllers/recommendationController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, getRecommendations);
router.get('/similar/:apiId', optionalAuth, getSimilar);

module.exports = router;
