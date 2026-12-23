const express = require('express');
const { chatWithAI } = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');
const { aiRateLimiter } = require('../middleware/rateLimitMiddleware');

const router = express.Router();

router.use(protect);
router.post('/chat', aiRateLimiter, chatWithAI);

module.exports = router;

