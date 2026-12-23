const mongoose = require('mongoose');

const SEVERITY_VALUES = ['High', 'Medium', 'Low', 'Informational'];
const CONFIDENCE_VALUES = ['High', 'Medium', 'Low'];

const findingSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  category: {
    type: String,
    required: true,
    trim: true,
  },
  severity: {
    type: String,
    required: true,
    enum: SEVERITY_VALUES,
  },
  confidence: {
    type: String,
    required: true,
    enum: CONFIDENCE_VALUES,
  },
  description: {
    type: String,
    required: true,
    trim: true,
  },
  evidence: {
    type: String,
    default: '',
    trim: true,
  },
  whyItMatters: {
    type: String,
    required: true,
    trim: true,
  },
  recommendedAction: {
    type: String,
    required: true,
    trim: true,
  },
});

const creditReportAnalysisSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    bureau: {
      type: String,
      default: 'Not specified',
      trim: true,
    },
    reportDate: {
      type: String,
      default: null,
      trim: true,
    },
    reportedScore: {
      type: Number,
      default: null,
    },
    totalAccounts: {
      type: Number,
      default: 0,
      min: 0,
    },
    overallSummary: {
      type: String,
      required: true,
      trim: true,
    },
    findings: {
      type: [findingSchema],
      default: [],
    },
    positiveObservations: {
      type: [String],
      default: [],
    },
    limitations: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

creditReportAnalysisSchema.index({ userId: 1, createdAt: -1 });

creditReportAnalysisSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

const CreditReportAnalysis = mongoose.model('CreditReportAnalysis', creditReportAnalysisSchema);

module.exports = {
  CreditReportAnalysis,
  SEVERITY_VALUES,
  CONFIDENCE_VALUES,
};

