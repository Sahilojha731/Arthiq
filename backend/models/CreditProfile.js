const mongoose = require('mongoose');

const SCORE_SOURCES = ['CIBIL', 'Experian', 'Equifax', 'CRIF High Mark', 'Other', 'Not sure'];
const LOAN_TYPES = ['Personal', 'Home', 'Education', 'Vehicle', 'Other', 'None'];
const PAYMENT_BEHAVIOURS = ['Always', 'Sometimes', 'Rarely', 'Not Applicable'];
const HISTORY_DURATIONS = [
  'Less than 6 months',
  '6–12 months',
  '1–3 years',
  '3–5 years',
  'More than 5 years',
];

const creditProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    currentScore: {
      type: Number,
      required: [true, 'Current credit score is required'],
      min: [300, 'Credit score must be at least 300'],
      max: [900, 'Credit score cannot exceed 900'],
    },
    scoreSource: {
      type: String,
      required: [true, 'Credit score source is required'],
      enum: {
        values: SCORE_SOURCES,
        message: 'Invalid credit score source',
      },
    },
    lastCheckedDate: {
      type: Date,
      required: [true, 'Last checked date is required'],
    },
    hasCreditCard: {
      type: Boolean,
      required: true,
      default: false,
    },
    creditLimit: {
      type: Number,
      min: [0, 'Credit limit cannot be negative'],
      default: 0,
    },
    outstandingBalance: {
      type: Number,
      min: [0, 'Outstanding balance cannot be negative'],
      default: 0,
    },
    hasActiveLoan: {
      type: Boolean,
      required: true,
      default: false,
    },
    loanType: {
      type: String,
      enum: {
        values: LOAN_TYPES,
        message: 'Invalid loan type',
      },
      default: 'None',
    },
    outstandingLoanAmount: {
      type: Number,
      min: [0, 'Outstanding loan amount cannot be negative'],
      default: 0,
    },
    monthlyEMI: {
      type: Number,
      min: [0, 'Monthly EMI cannot be negative'],
      default: 0,
    },
    missedPayments: {
      type: Boolean,
      required: true,
      default: false,
    },
    missedPaymentsCount: {
      type: Number,
      min: [0, 'Missed payments count cannot be negative'],
      default: 0,
    },
    creditCardPaymentBehaviour: {
      type: String,
      required: true,
      enum: {
        values: PAYMENT_BEHAVIOURS,
        message: 'Invalid credit card payment behaviour option',
      },
      default: 'Not Applicable',
    },
    monthlyIncome: {
      type: Number,
      required: [true, 'Monthly take-home income is required'],
      min: [0, 'Monthly income cannot be negative'],
    },
    creditHistoryDuration: {
      type: String,
      required: [true, 'Credit history duration is required'],
      enum: {
        values: HISTORY_DURATIONS,
        message: 'Invalid credit history duration',
      },
    },
    assessmentCompleted: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

creditProfileSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

const CreditProfile = mongoose.model('CreditProfile', creditProfileSchema);

module.exports = {
  CreditProfile,
  SCORE_SOURCES,
  LOAN_TYPES,
  PAYMENT_BEHAVIOURS,
  HISTORY_DURATIONS,
};

