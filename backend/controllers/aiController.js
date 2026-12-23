const { CreditProfile } = require('../models/CreditProfile');
const { Roadmap } = require('../models/Roadmap');
const { PaymentReminder } = require('../models/PaymentReminder');
const {
  evaluateUserRemindersAndNotifications,
} = require('../services/reminderNotificationService');
const {
  buildUserFinancialContext,
  generateAIChatResponse,
} = require('../services/aiAssistantService');

const MAX_MESSAGE_LENGTH = 1000;
const MAX_HISTORY_ITEMS = 10;
const MAX_HISTORY_ITEM_LENGTH = 1500;

/**
 * Validate incoming message and recent conversation history.
 */
const validateChatPayload = (body = {}) => {
  const message = typeof body.message === 'string' ? body.message.trim() : '';

  if (!message) {
    return { error: 'Please enter a message before sending.' };
  }
  if (message.length > MAX_MESSAGE_LENGTH) {
    return { error: `Message cannot exceed ${MAX_MESSAGE_LENGTH} characters.` };
  }

  const sanitizedHistory = [];
  if (Array.isArray(body.history)) {
    const recent = body.history.slice(-MAX_HISTORY_ITEMS);
    for (const item of recent) {
      if (
        item &&
        (item.role === 'user' || item.role === 'assistant') &&
        typeof item.content === 'string' &&
        item.content.trim()
      ) {
        sanitizedHistory.push({
          role: item.role,
          content: item.content.trim().slice(0, MAX_HISTORY_ITEM_LENGTH),
        });
      }
    }
  }

  return { message, history: sanitizedHistory };
};

/**
 * @desc    Chat with CreditLift AI using authenticated user's MongoDB context
 * @route   POST /api/ai/chat
 * @access  Private
 */
const chatWithAI = async (req, res) => {
  try {
    const { error, message, history } = validateChatPayload(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error,
      });
    }

    // Fetch verified data for req.userId only (never trust client-supplied userId or profile)
    await evaluateUserRemindersAndNotifications(req.userId);

    const [profile, roadmap, reminders] = await Promise.all([
      CreditProfile.findOne({ userId: req.userId }),
      Roadmap.findOne({ userId: req.userId }),
      PaymentReminder.find({ userId: req.userId }).sort({ dueDate: 1 }),
    ]);

    let reminderSummary = null;
    if (reminders.length > 0) {
      const upcoming = reminders.filter((r) => r.status === 'Upcoming');
      const overdue = reminders.filter((r) => r.status === 'Overdue');
      reminderSummary = {
        totalUpcomingPayments: upcoming.length,
        totalUpcomingAmountINR: Number(
          upcoming.reduce((s, r) => s + (r.amount || 0), 0).toFixed(2)
        ),
        totalOverduePayments: overdue.length,
        totalOverdueAmountINR: Number(
          overdue.reduce((s, r) => s + (r.amount || 0), 0).toFixed(2)
        ),
        nextUpcomingPayment: upcoming[0]
          ? {
              title: upcoming[0].title,
              paymentType: upcoming[0].paymentType,
              amountINR: upcoming[0].amount,
              dueDate: new Date(upcoming[0].dueDate).toISOString().split('T')[0],
            }
          : null,
      };
    }

    const contextData = buildUserFinancialContext({
      profile,
      roadmap,
      reminderSummary,
    });

    const reply = await generateAIChatResponse({
      message,
      history,
      contextData,
    });

    return res.status(200).json({
      success: true,
      reply,
      hasProfile: Boolean(profile?.assessmentCompleted),
    });
  } catch (err) {
    const status = err.status || 500;
    return res.status(status).json({
      success: false,
      message:
        status < 500 || err.status
          ? err.message
          : 'Unable to process your AI request right now. Please try again.',
    });
  }
};

module.exports = { chatWithAI };

