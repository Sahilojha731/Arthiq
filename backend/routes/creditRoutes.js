const express = require('express');
const {
  createAssessment,
  getProfile,
  updateProfile,
  getAnalysis,
} = require('../controllers/creditController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// All credit routes require a valid authenticated user
router.use(protect);

router.post('/assessment', createAssessment);
router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.get('/analysis', getAnalysis);

module.exports = router;

