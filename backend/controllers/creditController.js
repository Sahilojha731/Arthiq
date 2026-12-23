const {
  CreditProfile,
  SCORE_SOURCES,
  LOAN_TYPES,
  PAYMENT_BEHAVIOURS,
  HISTORY_DURATIONS,
} = require('../models/CreditProfile');
const { analyzeCreditProfile } = require('../services/creditAnalysisService');

const parseNonNegativeNumber = (value, fieldLabel) => {
  const num = Number(value);
  if (value === '' || value === null || value === undefined || Number.isNaN(num) || !Number.isFinite(num)) {
    return { error: `${fieldLabel} must be a valid number.` };
  }
  if (num < 0) {
    return { error: `${fieldLabel} cannot be negative.` };
  }
  return { value: num };
};

/**
 * Validate and normalize credit assessment fields from request body.
 * Never accepts userId from request body.
 */
const validateCreditPayload = (body = {}) => {
  const errors = {};

  const score = Number(body.currentScore);
  if (
    body.currentScore === '' ||
    body.currentScore === null ||
    body.currentScore === undefined ||
    Number.isNaN(score) ||
    !Number.isInteger(score) ||
    score < 300 ||
    score > 900
  ) {
    errors.currentScore = 'Current credit score must be a whole number between 300 and 900.';
  }

  if (!SCORE_SOURCES.includes(body.scoreSource)) {
    errors.scoreSource = 'Please select a valid credit score source.';
  }

  const parsedDate = new Date(body.lastCheckedDate);
  if (!body.lastCheckedDate || Number.isNaN(parsedDate.getTime())) {
    errors.lastCheckedDate = 'Please provide a valid last checked date.';
  }

  const hasCreditCard = Boolean(body.hasCreditCard);
  let creditLimit = 0;
  let outstandingBalance = 0;

  if (hasCreditCard) {
    const limitRes = parseNonNegativeNumber(body.creditLimit, 'Total credit card limit');
    if (limitRes.error) {
      errors.creditLimit = limitRes.error;
    } else if (limitRes.value <= 0) {
      errors.creditLimit = 'Total credit card limit must be greater than 0.';
    } else {
      creditLimit = limitRes.value;
    }

    const balanceRes = parseNonNegativeNumber(
      body.outstandingBalance,
      'Outstanding credit card balance'
    );
    if (balanceRes.error) {
      errors.outstandingBalance = balanceRes.error;
    } else {
      outstandingBalance = balanceRes.value;
    }

    if (!errors.creditLimit && !errors.outstandingBalance && outstandingBalance > creditLimit) {
      errors.outstandingBalance =
        'Outstanding credit card balance cannot exceed total credit card limit.';
    }
  }

  const hasActiveLoan = Boolean(body.hasActiveLoan);
  let loanType = 'None';
  let outstandingLoanAmount = 0;
  let monthlyEMI = 0;

  if (hasActiveLoan) {
    const allowedActiveLoanTypes = LOAN_TYPES.filter((t) => t !== 'None');
    if (!allowedActiveLoanTypes.includes(body.loanType)) {
      errors.loanType = 'Please select a valid loan type.';
    } else {
      loanType = body.loanType;
    }

    const loanAmtRes = parseNonNegativeNumber(
      body.outstandingLoanAmount,
      'Total outstanding loan amount'
    );
    if (loanAmtRes.error) {
      errors.outstandingLoanAmount = loanAmtRes.error;
    } else {
      outstandingLoanAmount = loanAmtRes.value;
    }

    const emiRes = parseNonNegativeNumber(body.monthlyEMI, 'Monthly EMI amount');
    if (emiRes.error) {
      errors.monthlyEMI = emiRes.error;
    } else {
      monthlyEMI = emiRes.value;
    }
  }

  const missedPayments = Boolean(body.missedPayments);
  let missedPaymentsCount = 0;

  if (missedPayments) {
    const count = Number(body.missedPaymentsCount);
    if (
      body.missedPaymentsCount === '' ||
      body.missedPaymentsCount === null ||
      body.missedPaymentsCount === undefined ||
      Number.isNaN(count) ||
      !Number.isInteger(count) ||
      count < 1
    ) {
      errors.missedPaymentsCount = 'Number of missed payments must be at least 1.';
    } else {
      missedPaymentsCount = count;
    }
  }

  if (!PAYMENT_BEHAVIOURS.includes(body.creditCardPaymentBehaviour)) {
    errors.creditCardPaymentBehaviour = 'Please select a valid credit card payment behaviour.';
  }

  const incomeRes = parseNonNegativeNumber(body.monthlyIncome, 'Monthly take-home income');
  let monthlyIncome = 0;
  if (incomeRes.error) {
    errors.monthlyIncome = incomeRes.error;
  } else {
    monthlyIncome = incomeRes.value;
  }

  if (!HISTORY_DURATIONS.includes(body.creditHistoryDuration)) {
    errors.creditHistoryDuration = 'Please select a valid credit history duration.';
  }

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  return {
    data: {
      currentScore: score,
      scoreSource: body.scoreSource,
      lastCheckedDate: parsedDate,
      hasCreditCard,
      creditLimit,
      outstandingBalance,
      hasActiveLoan,
      loanType,
      outstandingLoanAmount,
      monthlyEMI,
      missedPayments,
      missedPaymentsCount,
      creditCardPaymentBehaviour: body.creditCardPaymentBehaviour,
      monthlyIncome,
      creditHistoryDuration: body.creditHistoryDuration,
      assessmentCompleted: true,
    },
  };
};

/**
 * @desc    Create a new credit profile for the authenticated user
 * @route   POST /api/credit/assessment
 * @access  Private
 */
const createAssessment = async (req, res) => {
  try {
    const existing = await CreditProfile.findOne({ userId: req.userId });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'A credit profile already exists for your account. Please update it instead.',
      });
    }

    const { errors, data } = validateCreditPayload(req.body);
    if (errors) {
      const firstError = Object.values(errors)[0];
      return res.status(400).json({
        success: false,
        message: firstError,
        errors,
      });
    }

    const profile = await CreditProfile.create({
      userId: req.userId,
      ...data,
    });

    const analysis = analyzeCreditProfile(profile);

    return res.status(201).json({
      success: true,
      message: 'Credit health assessment saved successfully.',
      profile,
      analysis,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'A credit profile already exists for your account.',
      });
    }
    console.error('Create credit assessment error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to save your credit assessment. Please try again.',
    });
  }
};

/**
 * @desc    Get the authenticated user's credit profile
 * @route   GET /api/credit/profile
 * @access  Private
 */
const getProfile = async (req, res) => {
  try {
    const profile = await CreditProfile.findOne({ userId: req.userId });

    if (!profile) {
      return res.status(200).json({
        success: true,
        exists: false,
        profile: null,
        message: 'Credit profile has not been completed yet.',
      });
    }

    return res.status(200).json({
      success: true,
      exists: true,
      profile,
    });
  } catch (error) {
    console.error('Get credit profile error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to load your credit profile.',
    });
  }
};

/**
 * @desc    Update the authenticated user's existing credit profile
 * @route   PUT /api/credit/profile
 * @access  Private
 */
const updateProfile = async (req, res) => {
  try {
    const profile = await CreditProfile.findOne({ userId: req.userId });
    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Credit profile not found. Please complete the assessment first.',
      });
    }

    const { errors, data } = validateCreditPayload(req.body);
    if (errors) {
      const firstError = Object.values(errors)[0];
      return res.status(400).json({
        success: false,
        message: firstError,
        errors,
      });
    }

    Object.assign(profile, data);
    await profile.save();

    const analysis = analyzeCreditProfile(profile);

    return res.status(200).json({
      success: true,
      message: 'Credit profile updated successfully.',
      profile,
      analysis,
    });
  } catch (error) {
    console.error('Update credit profile error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to update your credit profile. Please try again.',
    });
  }
};

/**
 * @desc    Get transparent credit health analysis for the authenticated user
 * @route   GET /api/credit/analysis
 * @access  Private
 */
const getAnalysis = async (req, res) => {
  try {
    const profile = await CreditProfile.findOne({ userId: req.userId });
    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Credit profile not found. Complete your assessment to view analysis.',
      });
    }

    const analysis = analyzeCreditProfile(profile);

    return res.status(200).json({
      success: true,
      analysis,
    });
  } catch (error) {
    console.error('Get credit analysis error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to calculate credit health analysis.',
    });
  }
};

module.exports = {
  createAssessment,
  getProfile,
  updateProfile,
  getAnalysis,
};

