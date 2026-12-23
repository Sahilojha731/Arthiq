const mongoose = require('mongoose');
const { PaymentReminder, PAYMENT_TYPES } = require('../models/PaymentReminder');
const { Notification } = require('../models/Notification');
const {
  evaluateDueDateStatus,
  evaluateUserRemindersAndNotifications,
  createPaidNotification,
} = require('../services/reminderNotificationService');

const validateReminderPayload = (body = {}) => {
  const errors = {};

  const title = typeof body.title === 'string' ? body.title.trim() : '';
  if (!title) {
    errors.title = 'Payment title is required.';
  } else if (title.length > 120) {
    errors.title = 'Payment title cannot exceed 120 characters.';
  }

  if (!PAYMENT_TYPES.includes(body.paymentType)) {
    errors.paymentType = 'Payment type must be CreditCard or LoanEMI.';
  }

  const amount = Number(body.amount);
  if (
    body.amount === '' ||
    body.amount === null ||
    body.amount === undefined ||
    Number.isNaN(amount) ||
    !Number.isFinite(amount) ||
    amount <= 0
  ) {
    errors.amount = 'Payment amount must be greater than zero.';
  }

  const dueDate = new Date(body.dueDate);
  if (!body.dueDate || Number.isNaN(dueDate.getTime())) {
    errors.dueDate = 'Please provide a valid due date.';
  }

  const reminderDays =
    body.reminderDaysBefore === undefined || body.reminderDaysBefore === ''
      ? 3
      : Number(body.reminderDaysBefore);
  if (
    Number.isNaN(reminderDays) ||
    !Number.isInteger(reminderDays) ||
    reminderDays < 0 ||
    reminderDays > 30
  ) {
    errors.reminderDaysBefore = 'Reminder days must be a whole number between 0 and 30.';
  }

  const description = typeof body.description === 'string' ? body.description.trim() : '';
  if (description.length > 500) {
    errors.description = 'Description cannot exceed 500 characters.';
  }

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  return {
    data: {
      title,
      paymentType: body.paymentType,
      amount: Number(amount.toFixed(2)),
      dueDate,
      description,
      reminderDaysBefore: reminderDays,
    },
  };
};

/**
 * @desc    Create a new payment reminder
 * @route   POST /api/reminders
 * @access  Private
 */
const createReminder = async (req, res) => {
  try {
    const { errors, data } = validateReminderPayload(req.body);
    if (errors) {
      return res.status(400).json({
        success: false,
        message: Object.values(errors)[0],
        errors,
      });
    }

    const { shouldMarkOverdue } = evaluateDueDateStatus({
      status: 'Upcoming',
      dueDate: data.dueDate,
    });

    const reminder = await PaymentReminder.create({
      userId: req.userId,
      ...data,
      status: shouldMarkOverdue ? 'Overdue' : 'Upcoming',
      paidAt: null,
    });

    await evaluateUserRemindersAndNotifications(req.userId);

    return res.status(201).json({
      success: true,
      message: 'Payment reminder created successfully.',
      reminder,
    });
  } catch (error) {
    console.error('Create reminder error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to create payment reminder.',
    });
  }
};

/**
 * @desc    Get authenticated user's reminders (with optional status filter)
 * @route   GET /api/reminders
 * @access  Private
 */
const getReminders = async (req, res) => {
  try {
    await evaluateUserRemindersAndNotifications(req.userId);

    const { status } = req.query;
    const filter = { userId: req.userId };

    if (status && status !== 'All' && ['Upcoming', 'Paid', 'Overdue'].includes(status)) {
      filter.status = status;
    }

    const reminders = await PaymentReminder.find(filter).sort({ dueDate: 1, createdAt: -1 });

    return res.status(200).json({
      success: true,
      reminders,
    });
  } catch (error) {
    console.error('Get reminders error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to load payment reminders.',
    });
  }
};

/**
 * @desc    Get reminder summary for authenticated user
 * @route   GET /api/reminders/summary
 * @access  Private
 */
const getReminderSummary = async (req, res) => {
  try {
    await evaluateUserRemindersAndNotifications(req.userId);

    const allReminders = await PaymentReminder.find({ userId: req.userId }).sort({ dueDate: 1 });

    const upcoming = allReminders.filter((r) => r.status === 'Upcoming');
    const overdue = allReminders.filter((r) => r.status === 'Overdue');
    const paid = allReminders.filter((r) => r.status === 'Paid');

    const totalUpcomingAmount = Number(
      upcoming.reduce((sum, r) => sum + (r.amount || 0), 0).toFixed(2)
    );
    const totalOverdueAmount = Number(
      overdue.reduce((sum, r) => sum + (r.amount || 0), 0).toFixed(2)
    );

    return res.status(200).json({
      success: true,
      summary: {
        totalUpcomingPayments: upcoming.length,
        totalUpcomingAmount,
        totalOverduePayments: overdue.length,
        totalOverdueAmount,
        totalPaidReminders: paid.length,
        nextUpcomingPayment: upcoming[0] || null,
      },
    });
  } catch (error) {
    console.error('Get reminder summary error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to load payment reminder summary.',
    });
  }
};

/**
 * @desc    Get a single reminder by ID
 * @route   GET /api/reminders/:id
 * @access  Private
 */
const getReminderById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid reminder ID.' });
    }

    await evaluateUserRemindersAndNotifications(req.userId);

    const reminder = await PaymentReminder.findOne({ _id: id, userId: req.userId });
    if (!reminder) {
      return res.status(404).json({ success: false, message: 'Payment reminder not found.' });
    }

    return res.status(200).json({ success: true, reminder });
  } catch (error) {
    console.error('Get reminder by ID error:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to load payment reminder.' });
  }
};

/**
 * @desc    Update an existing unpaid reminder
 * @route   PUT /api/reminders/:id
 * @access  Private
 */
const updateReminder = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid reminder ID.' });
    }

    const reminder = await PaymentReminder.findOne({ _id: id, userId: req.userId });
    if (!reminder) {
      return res.status(404).json({ success: false, message: 'Payment reminder not found.' });
    }

    if (reminder.status === 'Paid') {
      return res.status(400).json({
        success: false,
        message: 'Paid reminders cannot be edited.',
      });
    }

    const { errors, data } = validateReminderPayload(req.body);
    if (errors) {
      return res.status(400).json({
        success: false,
        message: Object.values(errors)[0],
        errors,
      });
    }

    const { shouldMarkOverdue } = evaluateDueDateStatus({
      status: 'Upcoming',
      dueDate: data.dueDate,
    });

    Object.assign(reminder, data);
    reminder.status = shouldMarkOverdue ? 'Overdue' : 'Upcoming';
    await reminder.save();

    await evaluateUserRemindersAndNotifications(req.userId);

    return res.status(200).json({
      success: true,
      message: 'Payment reminder updated successfully.',
      reminder,
    });
  } catch (error) {
    console.error('Update reminder error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to update payment reminder.',
    });
  }
};

/**
 * @desc    Delete a reminder
 * @route   DELETE /api/reminders/:id
 * @access  Private
 */
const deleteReminder = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid reminder ID.' });
    }

    const reminder = await PaymentReminder.findOneAndDelete({ _id: id, userId: req.userId });
    if (!reminder) {
      return res.status(404).json({ success: false, message: 'Payment reminder not found.' });
    }

    await Notification.deleteMany({ userId: req.userId, reminderId: id });

    return res.status(200).json({
      success: true,
      message: 'Payment reminder deleted successfully.',
    });
  } catch (error) {
    console.error('Delete reminder error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to delete payment reminder.',
    });
  }
};

/**
 * @desc    Mark a reminder as Paid
 * @route   PATCH /api/reminders/:id/paid
 * @access  Private
 */
const markReminderPaid = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid reminder ID.' });
    }

    const reminder = await PaymentReminder.findOne({ _id: id, userId: req.userId });
    if (!reminder) {
      return res.status(404).json({ success: false, message: 'Payment reminder not found.' });
    }

    if (reminder.status === 'Paid') {
      return res.status(400).json({
        success: false,
        message: 'This reminder has already been marked as paid.',
      });
    }

    reminder.status = 'Paid';
    reminder.paidAt = new Date();
    await reminder.save();

    await createPaidNotification(req.userId, reminder);

    return res.status(200).json({
      success: true,
      message: 'Payment marked as paid.',
      reminder,
    });
  } catch (error) {
    console.error('Mark reminder paid error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to mark payment as paid.',
    });
  }
};

module.exports = {
  createReminder,
  getReminders,
  getReminderSummary,
  getReminderById,
  updateReminder,
  deleteReminder,
  markReminderPaid,
};

