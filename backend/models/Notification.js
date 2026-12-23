const mongoose = require('mongoose');

const NOTIFICATION_TYPES = ['upcoming', 'due_today', 'overdue', 'paid'];

const notificationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  reminderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PaymentReminder',
    default: null,
  },
  title: {
    type: String,
    required: true,
    trim: true,
  },
  message: {
    type: String,
    required: true,
    trim: true,
  },
  type: {
    type: String,
    required: true,
    enum: NOTIFICATION_TYPES,
  },
  isRead: {
    type: Boolean,
    default: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Prevent duplicate notifications for the same reminder and notification event type
notificationSchema.index(
  { userId: 1, reminderId: 1, type: 1 },
  {
    unique: true,
    partialFilterExpression: { reminderId: { $type: 'objectId' } },
  }
);

notificationSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

const Notification = mongoose.model('Notification', notificationSchema);

module.exports = {
  Notification,
  NOTIFICATION_TYPES,
};

