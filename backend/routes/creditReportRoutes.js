const express = require('express');
const {
  uploadSinglePdf,
  analyzeReport,
  getAnalysisHistory,
  getAnalysisById,
  deleteAnalysis,
  createDisputeLetter,
} = require('../controllers/creditReportController');
const { protect } = require('../middleware/authMiddleware');
const { aiRateLimiter } = require('../middleware/rateLimitMiddleware');

const router = express.Router();

router.use(protect);

router.post('/analyze', aiRateLimiter, uploadSinglePdf, analyzeReport);
router.get('/history', getAnalysisHistory);
router.get('/:id', getAnalysisById);
router.delete('/:id', deleteAnalysis);
router.post('/:id/dispute-letter', aiRateLimiter, createDisputeLetter);

module.exports = router;

