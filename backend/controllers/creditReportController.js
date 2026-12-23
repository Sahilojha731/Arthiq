const path = require('node:path');
const mongoose = require('mongoose');
const multer = require('multer');
const { CreditReportAnalysis } = require('../models/CreditReportAnalysis');
const { extractAndMaskPdfText } = require('../services/pdfExtractionService');
const {
  analyzeCreditReportWithAI,
  generateDisputeLetterDraft,
} = require('../services/creditReportAnalyzerService');

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const isPdfMime =
      file.mimetype === 'application/pdf' || file.mimetype === 'application/x-pdf';
    if (ext !== '.pdf' || !isPdfMime) {
      const err = new Error('Only PDF files (.pdf) are supported.');
      err.status = 400;
      return cb(err);
    }
    return cb(null, true);
  },
});

const uploadSinglePdf = (req, res, next) => {
  upload.single('report')(req, res, (err) => {
    if (!err) {
      return next();
    }
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          success: false,
          message: 'File size exceeds the 10 MB limit. Please upload a smaller PDF.',
        });
      }
      return res.status(400).json({
        success: false,
        message: 'Invalid file upload request.',
      });
    }
    return res.status(err.status || 400).json({
      success: false,
      message: err.message || 'Only PDF files (.pdf) are supported.',
    });
  });
};

/**
 * @desc    Upload, extract, mask, and analyze a credit report PDF with Gemini AI
 * @route   POST /api/credit-report/analyze
 * @access  Private
 */
const analyzeReport = async (req, res) => {
  try {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({
        success: false,
        message: 'Please select a PDF credit report to upload.',
      });
    }

    const { maskedText } = await extractAndMaskPdfText(req.file.buffer);

    // Discard uploaded buffer reference immediately after extraction
    req.file.buffer = null;

    const aiResult = await analyzeCreditReportWithAI(maskedText);

    const analysis = await CreditReportAnalysis.create({
      userId: req.userId,
      ...aiResult,
    });

    return res.status(201).json({
      success: true,
      message: 'Credit report analyzed successfully.',
      analysis,
    });
  } catch (error) {
    const status = error.status || 500;
    if (status >= 500 && !error.isAppError) {
      console.error('Analyze credit report error:', error.message);
    }
    return res.status(status).json({
      success: false,
      message:
        error.isAppError || status < 500
          ? error.message
          : 'Unable to analyze your credit report right now. Please try again.',
    });
  }
};

/**
 * @desc    Get authenticated user's previous credit report analysis summaries
 * @route   GET /api/credit-report/history
 * @access  Private
 */
const getAnalysisHistory = async (req, res) => {
  try {
    const analyses = await CreditReportAnalysis.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .select('_id bureau reportDate reportedScore totalAccounts findings createdAt')
      .lean();

    const history = analyses.map((item) => ({
      _id: item._id,
      bureau: item.bureau,
      reportDate: item.reportDate,
      reportedScore: item.reportedScore,
      totalAccounts: item.totalAccounts,
      findingsCount: Array.isArray(item.findings) ? item.findings.length : 0,
      createdAt: item.createdAt,
    }));

    return res.status(200).json({
      success: true,
      history,
    });
  } catch (error) {
    console.error('Get credit report history error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to load analysis history.',
    });
  }
};

/**
 * @desc    Get a specific credit report analysis belonging to the authenticated user
 * @route   GET /api/credit-report/:id
 * @access  Private
 */
const getAnalysisById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid analysis ID.' });
    }

    const analysis = await CreditReportAnalysis.findOne({ _id: id, userId: req.userId });
    if (!analysis) {
      return res.status(404).json({
        success: false,
        message: 'Credit report analysis not found.',
      });
    }

    return res.status(200).json({
      success: true,
      analysis,
    });
  } catch (error) {
    console.error('Get credit report analysis error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to load credit report analysis.',
    });
  }
};

/**
 * @desc    Delete a credit report analysis belonging to the authenticated user
 * @route   DELETE /api/credit-report/:id
 * @access  Private
 */
const deleteAnalysis = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid analysis ID.' });
    }

    const deleted = await CreditReportAnalysis.findOneAndDelete({ _id: id, userId: req.userId });
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Credit report analysis not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Credit report analysis deleted successfully.',
    });
  } catch (error) {
    console.error('Delete credit report analysis error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to delete credit report analysis.',
    });
  }
};

/**
 * @desc    Generate an AI dispute letter draft for a specific finding
 * @route   POST /api/credit-report/:id/dispute-letter
 * @access  Private
 */
const createDisputeLetter = async (req, res) => {
  try {
    const { id } = req.params;
    const { findingId } = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid analysis ID.' });
    }
    if (!findingId || !mongoose.Types.ObjectId.isValid(findingId)) {
      return res.status(400).json({ success: false, message: 'Valid findingId is required.' });
    }

    const analysis = await CreditReportAnalysis.findOne({ _id: id, userId: req.userId });
    if (!analysis) {
      return res.status(404).json({
        success: false,
        message: 'Credit report analysis not found.',
      });
    }

    const finding = analysis.findings.id(findingId);
    if (!finding) {
      return res.status(404).json({
        success: false,
        message: 'Finding not found in this credit report analysis.',
      });
    }

    const draft = await generateDisputeLetterDraft({ analysis, finding });

    return res.status(200).json({
      success: true,
      draft,
    });
  } catch (error) {
    const status = error.status || 500;
    if (status >= 500 && !error.isAppError) {
      console.error('Generate dispute letter error:', error.message);
    }
    return res.status(status).json({
      success: false,
      message:
        error.isAppError || status < 500
          ? error.message
          : 'Unable to generate dispute letter draft right now.',
    });
  }
};

module.exports = {
  uploadSinglePdf,
  analyzeReport,
  getAnalysisHistory,
  getAnalysisById,
  deleteAnalysis,
  createDisputeLetter,
};

