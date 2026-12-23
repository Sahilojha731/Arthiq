const mongoose = require('mongoose');

const ROADMAP_CATEGORIES = [
  'Credit Utilization',
  'Payment History',
  'Debt Management',
  'Credit History',
  'Credit Awareness',
];

const RECOMMENDATION_PRIORITIES = ['High', 'Medium', 'Low'];
const RECOMMENDATION_STATUSES = ['Pending', 'Completed'];

const recommendationSchema = new mongoose.Schema({
  ruleKey: {
    type: String,
    required: true,
    trim: true,
  },
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
    trim: true,
  },
  category: {
    type: String,
    required: true,
    enum: ROADMAP_CATEGORIES,
  },
  priority: {
    type: String,
    required: true,
    enum: RECOMMENDATION_PRIORITIES,
  },
  status: {
    type: String,
    required: true,
    enum: RECOMMENDATION_STATUSES,
    default: 'Pending',
  },
  actionSteps: {
    type: [String],
    default: [],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  completedAt: {
    type: Date,
    default: null,
  },
});

const roadmapSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    recommendations: {
      type: [recommendationSchema],
      default: [],
    },
    overallProgress: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    generatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

roadmapSchema.methods.recalculateProgress = function () {
  const total = this.recommendations.length;
  if (total === 0) {
    this.overallProgress = 0;
    return 0;
  }
  const completed = this.recommendations.filter((rec) => rec.status === 'Completed').length;
  this.overallProgress = Math.round((completed / total) * 100);
  return this.overallProgress;
};

roadmapSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

const Roadmap = mongoose.model('Roadmap', roadmapSchema);

module.exports = {
  Roadmap,
  ROADMAP_CATEGORIES,
  RECOMMENDATION_PRIORITIES,
  RECOMMENDATION_STATUSES,
};

