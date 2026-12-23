const mongoose = require('mongoose');

const PAYMENT_TYPES = ['CreditCard', 'LoanEMI'];
const REMINDER_STATUSES = ['Upcoming', 'Paid', 'Overdue'];
const ALLOWED_REMINDER_DAYS = [0, 1, 3, 7];

const paymentReminderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Payment title is required'],
      trim: true,
      maxlength: [120, 'Payment title cannot exceed 120 characters'],
    },
    paymentType: {
      type: String,
      required: [true, 'Payment type is required'],
      enum: {
        values: PAYMENT_TYPES,
        message: 'Payment type must be CreditCard or LoanEMI',
      },
    },
    amount: {
      type: Number,
      required: [true, 'Payment amount is required'],
      validate: {
        validator: (val) => typeof val === 'number' && Number.isFinite(val) && val > 0,
        message: 'Payment amount must be greater than zero',
      },
    },
    dueDate: {
      type: Date,
      required: [true, 'Due date is required'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: '',
    },
    reminderDaysBefore: {
      type: Number,
      default: 3,
      min: [0, 'Reminder days cannot be negative'],
      max: [30, 'Reminder days cannot exceed 30'],
    },
    status: {
      type: String,
      enum: REMINDER_STATUSES,
      default: 'Upcoming',
    },
    paidAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

paymentReminderSchema.index({ userId: 1, dueDate: 1 });

paymentReminderSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

const PaymentReminder = mongoose.model('PaymentReminder', paymentReminderSchema);

module.exports = {
  PaymentReminder,
  PAYMENT_TYPES,
  REMINDER_STATUSES,
  ALLOWED_REMINDER_DAYS,
};

