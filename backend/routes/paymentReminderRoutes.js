const express = require('express');
const {
  createReminder,
  getReminders,
  getReminderSummary,
  getReminderById,
  updateReminder,
  deleteReminder,
  markReminderPaid,
} = require('../controllers/paymentReminderController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.post('/', createReminder);
router.get('/', getReminders);
router.get('/summary', getReminderSummary);
router.get('/:id', getReminderById);
router.put('/:id', updateReminder);
router.delete('/:id', deleteReminder);
router.patch('/:id/paid', markReminderPaid);

module.exports = router;

