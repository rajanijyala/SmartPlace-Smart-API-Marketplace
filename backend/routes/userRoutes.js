const express = require('express');
const {
  getProfile,
  updateProfile,
  toggleSavedApi,
  getPreferences,
  updatePreferences,
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.post('/saved-apis/:apiId', toggleSavedApi);
router.get('/preferences', getPreferences);
router.put('/preferences', updatePreferences);

module.exports = router;
