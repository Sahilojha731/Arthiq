const { PaymentReminder } = require('../models/PaymentReminder');
const { Notification } = require('../models/Notification');

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Convert a Date into UTC midnight timestamp (ms) so calendar date
 * comparisons are consistent across server and client timezones.
 */
const toUtcDayTimestamp = (date) => {
  const d = new Date(date);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
};

const formatInrShort = (amount) =>
  `₹${Number(amount).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

const formatUtcDate = (date) =>
  new Date(date).toLocaleDateString('en-IN', {
    timeZone: 'UTC',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

/**
 * Evaluate a single reminder's due date against today's UTC date.
 * Returns { shouldMarkOverdue, diffDays }.
 */
const evaluateDueDateStatus = (reminder, referenceDate = new Date()) => {
  if (reminder.status === 'Paid') {
    return { shouldMarkOverdue: false, diffDays: null };
  }
  const todayUtc = toUtcDayTimestamp(referenceDate);
  const dueUtc = toUtcDayTimestamp(reminder.dueDate);
  const diffDays = Math.round((dueUtc - todayUtc) / MS_PER_DAY);

  // Overdue only if strictly earlier than today (never if due today)
  const shouldMarkOverdue = reminder.status === 'Upcoming' && diffDays < 0;
  return { shouldMarkOverdue, diffDays };
};

/**
 * Atomically create a notification if one does not already exist for (userId, reminderId, type).
 */
const upsertNotification = async ({ userId, reminderId, type, title, message }) => {
  try {
    await Notification.updateOne(
      { userId, reminderId, type },
      {
        $setOnInsert: {
          userId,
          reminderId,
          type,
          title,
          message,
          isRead: false,
          createdAt: new Date(),
        },
      },
      { upsert: true }
    );
  } catch (error) {
    // Ignore duplicate key race conditions
    if (error.code !== 11000) {
      throw error;
    }
  }
};

/**
 * Evaluate overdue status and generate due/upcoming/overdue in-app notifications
 * for a specific user's unpaid reminders.
 */
const evaluateUserRemindersAndNotifications = async (userId, referenceDate = new Date()) => {
  const unpaidReminders = await PaymentReminder.find({
    userId,
    status: { $in: ['Upcoming', 'Overdue'] },
  });

  const overdueIds = [];

  for (const reminder of unpaidReminders) {
    const { shouldMarkOverdue, diffDays } = evaluateDueDateStatus(reminder, referenceDate);

    if (shouldMarkOverdue) {
      overdueIds.push(reminder._id);
      reminder.status = 'Overdue';
    }

    const formattedAmt = formatInrShort(reminder.amount);
    const formattedDate = formatUtcDate(reminder.dueDate);

    if (diffDays < 0) {
      await upsertNotification({
        userId,
        reminderId: reminder._id,
        type: 'overdue',
        title: 'Overdue Payment',
        message: `${reminder.title} (${formattedAmt}) was due on ${formattedDate} and is now overdue.`,
      });
    } else if (diffDays === 0) {
      await upsertNotification({
        userId,
        reminderId: reminder._id,
        type: 'due_today',
        title: 'Payment Due Today',
        message: `${reminder.title} (${formattedAmt}) is due today (${formattedDate}).`,
      });
    } else if (diffDays > 0 && diffDays <= (reminder.reminderDaysBefore ?? 3)) {
      await upsertNotification({
        userId,
        reminderId: reminder._id,
        type: 'upcoming',
        title: 'Upcoming Payment Reminder',
        message: `${reminder.title} (${formattedAmt}) is due in ${diffDays} day${diffDays === 1 ? '' : 's'} on ${formattedDate}.`,
      });
    }
  }

  if (overdueIds.length > 0) {
    await PaymentReminder.updateMany(
      { _id: { $in: overdueIds }, status: 'Upcoming' },
      { $set: { status: 'Overdue' } }
    );
  }
};

/**
 * Create an in-app notification when a reminder is marked as Paid.
 */
const createPaidNotification = async (userId, reminder) => {
  const formattedAmt = formatInrShort(reminder.amount);
  await upsertNotification({
    userId,
    reminderId: reminder._id,
    type: 'paid',
    title: 'Payment Marked as Paid',
    message: `${reminder.title} (${formattedAmt}) has been marked as paid.`,
  });
};

/**
 * Evaluate all users' unpaid reminders (invoked by background scheduler).
 */
const evaluateAllActiveReminders = async () => {
  const userIds = await PaymentReminder.distinct('userId', {
    status: { $in: ['Upcoming', 'Overdue'] },
  });

  for (const userId of userIds) {
    await evaluateUserRemindersAndNotifications(userId);
  }
};

module.exports = {
  toUtcDayTimestamp,
  evaluateDueDateStatus,
  evaluateUserRemindersAndNotifications,
  createPaidNotification,
  evaluateAllActiveReminders,
};

