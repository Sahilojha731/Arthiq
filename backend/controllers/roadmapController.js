const mongoose = require('mongoose');
const { CreditProfile } = require('../models/CreditProfile');
const { Roadmap } = require('../models/Roadmap');
const { generateRecommendations } = require('../services/recommendationEngine');

const computeProgressSummary = (roadmap) => {
  const totalRecommendations = roadmap?.recommendations?.length || 0;
  const completedRecommendations =
    roadmap?.recommendations?.filter((rec) => rec.status === 'Completed').length || 0;
  const pendingRecommendations = totalRecommendations - completedRecommendations;
  const completionPercentage =
    totalRecommendations === 0
      ? 0
      : Math.round((completedRecommendations / totalRecommendations) * 100);

  return {
    totalRecommendations,
    completedRecommendations,
    pendingRecommendations,
    completionPercentage,
  };
};

/**
 * Merge newly generated recommendations with existing ones:
 * - Avoids duplicate pending tasks.
 * - Preserves completed status and completedAt for matching ruleKeys.
 */
const mergeRecommendations = (existingRecs = [], generatedRecs = []) => {
  const existingByRuleKey = new Map();
  for (const rec of existingRecs) {
    if (rec.ruleKey && !existingByRuleKey.has(rec.ruleKey)) {
      existingByRuleKey.set(rec.ruleKey, rec);
    }
  }

  return generatedRecs.map((fresh) => {
    const prev = existingByRuleKey.get(fresh.ruleKey);
    if (prev && prev.status === 'Completed') {
      return {
        ...fresh,
        status: 'Completed',
        createdAt: prev.createdAt || new Date(),
        completedAt: prev.completedAt || new Date(),
      };
    }
    return {
      ...fresh,
      status: 'Pending',
      createdAt: prev?.createdAt || new Date(),
      completedAt: null,
    };
  });
};

/**
 * @desc    Get authenticated user's roadmap (auto-generates once if CreditProfile exists)
 * @route   GET /api/roadmap
 * @access  Private
 */
const getRoadmap = async (req, res) => {
  try {
    const profile = await CreditProfile.findOne({ userId: req.userId });
    if (!profile || !profile.assessmentCompleted) {
      return res.status(200).json({
        success: true,
        hasProfile: false,
        roadmap: null,
        progress: null,
        message: 'Complete your credit assessment to receive a personalized roadmap.',
      });
    }

    let roadmap = await Roadmap.findOne({ userId: req.userId });

    if (!roadmap) {
      const generated = generateRecommendations(profile);
      roadmap = new Roadmap({
        userId: req.userId,
        recommendations: mergeRecommendations([], generated),
        generatedAt: new Date(),
      });
      roadmap.recalculateProgress();
      await roadmap.save();
    }

    return res.status(200).json({
      success: true,
      hasProfile: true,
      roadmap,
      progress: computeProgressSummary(roadmap),
    });
  } catch (error) {
    console.error('Get roadmap error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to load your credit improvement roadmap.',
    });
  }
};

/**
 * @desc    Generate or refresh roadmap from the latest CreditProfile
 * @route   POST /api/roadmap/generate
 * @access  Private
 */
const generateRoadmap = async (req, res) => {
  try {
    const profile = await CreditProfile.findOne({ userId: req.userId });
    if (!profile || !profile.assessmentCompleted) {
      return res.status(400).json({
        success: false,
        message: 'Please complete your credit assessment before generating a roadmap.',
      });
    }

    const freshRecommendations = generateRecommendations(profile);
    let roadmap = await Roadmap.findOne({ userId: req.userId });

    if (roadmap) {
      roadmap.recommendations = mergeRecommendations(roadmap.recommendations, freshRecommendations);
      roadmap.generatedAt = new Date();
    } else {
      roadmap = new Roadmap({
        userId: req.userId,
        recommendations: mergeRecommendations([], freshRecommendations),
        generatedAt: new Date(),
      });
    }

    roadmap.recalculateProgress();
    await roadmap.save();

    return res.status(200).json({
      success: true,
      message: 'Your personalized roadmap has been updated.',
      roadmap,
      progress: computeProgressSummary(roadmap),
    });
  } catch (error) {
    console.error('Generate roadmap error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to generate your credit improvement roadmap.',
    });
  }
};

/**
 * @desc    Mark a recommendation as Completed
 * @route   PATCH /api/roadmap/:recommendationId/complete
 * @access  Private
 */
const completeRecommendation = async (req, res) => {
  try {
    const { recommendationId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(recommendationId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid recommendation ID.',
      });
    }

    const roadmap = await Roadmap.findOne({ userId: req.userId });
    if (!roadmap) {
      return res.status(404).json({
        success: false,
        message: 'Roadmap not found.',
      });
    }

    const rec = roadmap.recommendations.id(recommendationId);
    if (!rec) {
      return res.status(404).json({
        success: false,
        message: 'Recommendation not found in your roadmap.',
      });
    }

    rec.status = 'Completed';
    rec.completedAt = new Date();
    roadmap.recalculateProgress();
    await roadmap.save();

    return res.status(200).json({
      success: true,
      message: 'Recommendation marked as completed.',
      roadmap,
      progress: computeProgressSummary(roadmap),
    });
  } catch (error) {
    console.error('Complete recommendation error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to update recommendation status.',
    });
  }
};

/**
 * @desc    Move a completed recommendation back to Pending
 * @route   PATCH /api/roadmap/:recommendationId/pending
 * @access  Private
 */
const reopenRecommendation = async (req, res) => {
  try {
    const { recommendationId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(recommendationId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid recommendation ID.',
      });
    }

    const roadmap = await Roadmap.findOne({ userId: req.userId });
    if (!roadmap) {
      return res.status(404).json({
        success: false,
        message: 'Roadmap not found.',
      });
    }

    const rec = roadmap.recommendations.id(recommendationId);
    if (!rec) {
      return res.status(404).json({
        success: false,
        message: 'Recommendation not found in your roadmap.',
      });
    }

    rec.status = 'Pending';
    rec.completedAt = null;
    roadmap.recalculateProgress();
    await roadmap.save();

    return res.status(200).json({
      success: true,
      message: 'Recommendation moved back to pending.',
      roadmap,
      progress: computeProgressSummary(roadmap),
    });
  } catch (error) {
    console.error('Reopen recommendation error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to update recommendation status.',
    });
  }
};

/**
 * @desc    Get roadmap progress summary for the authenticated user
 * @route   GET /api/roadmap/progress
 * @access  Private
 */
const getRoadmapProgress = async (req, res) => {
  try {
    const roadmap = await Roadmap.findOne({ userId: req.userId });
    if (!roadmap) {
      return res.status(200).json({
        success: true,
        exists: false,
        progress: {
          totalRecommendations: 0,
          completedRecommendations: 0,
          pendingRecommendations: 0,
          completionPercentage: 0,
        },
      });
    }

    return res.status(200).json({
      success: true,
      exists: true,
      progress: computeProgressSummary(roadmap),
    });
  } catch (error) {
    console.error('Get roadmap progress error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to load roadmap progress.',
    });
  }
};

module.exports = {
  getRoadmap,
  generateRoadmap,
  completeRecommendation,
  reopenRecommendation,
  getRoadmapProgress,
};

