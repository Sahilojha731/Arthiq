const { evaluateAllActiveReminders } = require('../services/reminderNotificationService');

let schedulerTimer = null;

/**
 * Start a lightweight periodic job to evaluate overdue reminders and generate
 * in-app notifications. Interval defaults to 1 hour (configurable via REMINDER_JOB_INTERVAL_MS).
 */
const startReminderScheduler = () => {
  const intervalMs = Number(process.env.REMINDER_JOB_INTERVAL_MS) || 60 * 60 * 1000;

  if (schedulerTimer) {
    return schedulerTimer;
  }

  // Run once shortly after startup, then periodically
  const initialTimeout = setTimeout(() => {
    evaluateAllActiveReminders().catch((err) => {
      console.error('Initial reminder scheduler run failed:', err.message);
    });
  }, 5000);
  if (initialTimeout.unref) initialTimeout.unref();

  schedulerTimer = setInterval(() => {
    evaluateAllActiveReminders().catch((err) => {
      console.error('Periodic reminder scheduler run failed:', err.message);
    });
  }, intervalMs);

  if (schedulerTimer.unref) {
    schedulerTimer.unref();
  }

  return schedulerTimer;
};

module.exports = { startReminderScheduler };

