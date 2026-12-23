const express = require('express');
const {
  getRoadmap,
  generateRoadmap,
  completeRecommendation,
  reopenRecommendation,
  getRoadmapProgress,
} = require('../controllers/roadmapController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// All roadmap routes require authentication
router.use(protect);

router.get('/', getRoadmap);
router.post('/generate', generateRoadmap);
router.get('/progress', getRoadmapProgress);
router.patch('/:recommendationId/complete', completeRecommendation);
router.patch('/:recommendationId/pending', reopenRecommendation);

module.exports = router;

