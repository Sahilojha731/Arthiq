/**
 * Transparent, rule-based credit improvement recommendation engine.
 * Generates educational, actionable tasks from the user's saved CreditProfile.
 * Never fabricates bureau scores or recommends taking loans/cards to boost scores.
 */
const generateRecommendations = (profile) => {
  const recommendations = [];

  // A. Credit Utilization (only when user has an active credit card and limit > 0)
  if (profile.hasCreditCard && profile.creditLimit > 0) {
    const rawUtilization = (profile.outstandingBalance / profile.creditLimit) * 100;
    const utilization = Number(rawUtilization.toFixed(1));

    if (utilization < 30) {
      recommendations.push({
        ruleKey: 'utilization_healthy',
        title: 'Maintain Healthy Credit Utilization',
        description: `Your credit utilization is ${utilization}%. Maintaining balances below 30% of your available credit limit supports a healthy credit profile.`,
        category: 'Credit Utilization',
        priority: 'Low',
        actionSteps: [
          'Keep monthly credit card spending below 30% of your total limit.',
          'Set up balance alerts so you notice spikes before your statement date.',
        ],
      });
    } else if (utilization <= 50) {
      recommendations.push({
        ruleKey: 'utilization_moderate',
        title: 'Gradually Reduce Credit Card Utilization',
        description: `Your credit utilization is ${utilization}%. Try gradually reducing your outstanding balance to below 30% of your available limit.`,
        category: 'Credit Utilization',
        priority: 'Medium',
        actionSteps: [
          'Pay down a little extra above your minimum due each month.',
          'Consider making a mid-cycle payment before your statement closes to lower reported balances.',
        ],
      });
    } else {
      recommendations.push({
        ruleKey: 'utilization_high',
        title: 'Prioritize Lowering High Credit Utilization',
        description: `Your credit utilization is ${utilization}%. High utilization can weigh on your credit health—prioritize bringing your outstanding balance below 30% of your limit.`,
        category: 'Credit Utilization',
        priority: 'High',
        actionSteps: [
          'Pause non-essential card purchases until your utilization drops below 30%.',
          'Direct surplus monthly cash toward the highest-utilization card balance first.',
          'Pay more than once a month to reduce your statement-closing balance.',
        ],
      });
    }
  }

  // B. Missed Payments
  if (profile.missedPayments) {
    recommendations.push({
      ruleKey: 'payment_missed',
      title: 'Eliminate Future Missed Payments',
      description:
        'You have reported missed payments. Prioritize paying all upcoming EMIs and credit card bills on time.',
      category: 'Payment History',
      priority: 'High',
      actionSteps: [
        'Enable auto-debit (at least for the minimum or EMI amount) on all active accounts.',
        'Set calendar reminders 3–5 days before every billing due date.',
        'Clear any overdue amounts as soon as possible to prevent further delinquency.',
      ],
    });
  } else {
    recommendations.push({
      ruleKey: 'payment_consistent',
      title: 'Keep Up Your On-Time Payment Record',
      description:
        'Your payment history looks positive based on your responses. Continue making payments before their due dates.',
      category: 'Payment History',
      priority: 'Low',
      actionSteps: [
        'Keep auto-pay or due-date reminders active across all EMIs and cards.',
        'Confirm payments clear at least 2 business days before the due date.',
      ],
    });
  }

  // C. Credit Card Payment Behaviour
  if (profile.creditCardPaymentBehaviour === 'Always') {
    recommendations.push({
      ruleKey: 'card_behaviour_always',
      title: 'Continue Paying Statement Balances in Full',
      description:
        'Paying your credit card bill in full every cycle avoids interest charges and reinforces strong repayment habits.',
      category: 'Payment History',
      priority: 'Low',
      actionSteps: [
        'Continue paying 100% of your monthly statement balance before the due date.',
        'Review monthly statements to ensure spending stays within your budget.',
      ],
    });
  } else if (profile.creditCardPaymentBehaviour === 'Sometimes') {
    recommendations.push({
      ruleKey: 'card_behaviour_sometimes',
      title: 'Aim to Pay Full Statement Balances Monthly',
      description:
        'You sometimes pay your credit card bill in full. Paying the full statement balance whenever financially possible helps avoid revolving interest and reduces balances faster.',
      category: 'Payment History',
      priority: 'Medium',
      actionSteps: [
        'Track weekly card spending against your monthly take-home budget.',
        'Pay more than the minimum due whenever full payment is not immediately possible.',
      ],
    });
  } else if (profile.creditCardPaymentBehaviour === 'Rarely') {
    recommendations.push({
      ruleKey: 'card_behaviour_rarely',
      title: 'Improve Credit Card Repayment Habits',
      description:
        'Paying only the minimum or rarely paying in full leads to compounding interest and persistent balances. Prioritize structured monthly payoff steps.',
      category: 'Payment History',
      priority: 'High',
      actionSteps: [
        'Switch recurring expenses to a debit card or UPI while paying down existing card debt.',
        'Set a fixed monthly repayment target above the minimum due.',
        'Avoid carrying new balances onto the card until existing dues are under control.',
      ],
    });
  }

  // D. Debt-to-Income Ratio (only when monthlyIncome > 0)
  if (profile.monthlyIncome > 0) {
    const activeEmi = profile.hasActiveLoan ? Number(profile.monthlyEMI || 0) : 0;
    const dti = Number(((activeEmi / profile.monthlyIncome) * 100).toFixed(1));

    if (dti < 20) {
      recommendations.push({
        ruleKey: 'dti_healthy',
        title: 'Maintain a Healthy EMI-to-Income Ratio',
        description: `Your estimated EMI-to-income ratio is ${dti}%, indicating a healthy EMI burden based on the supplied information.`,
        category: 'Debt Management',
        priority: 'Low',
        actionSteps: [
          'Keep your fixed monthly debt commitments comfortably below 20–30% of take-home pay.',
          'Build or maintain an emergency fund covering 3–6 months of EMIs.',
        ],
      });
    } else if (dti <= 40) {
      recommendations.push({
        ruleKey: 'dti_moderate',
        title: 'Monitor Your Monthly Debt Obligations',
        description: `Your estimated EMI-to-income ratio is ${dti}%. Monitor existing obligations closely and avoid adding unnecessary monthly commitments.`,
        category: 'Debt Management',
        priority: 'Medium',
        actionSteps: [
          'List all active EMIs and due dates in one monthly budget view.',
          'Avoid taking on new installment plans until existing loans are paid down.',
        ],
      });
    } else {
      recommendations.push({
        ruleKey: 'dti_high',
        title: 'Review High Monthly Debt-to-Income Burden',
        description: `Your estimated EMI-to-income ratio is ${dti}%. Review your monthly obligations and avoid unnecessary additional debt.`,
        category: 'Debt Management',
        priority: 'High',
        actionSteps: [
          'Audit non-essential monthly expenses to free up cash flow for loan repayments.',
          'Avoid applying for new loans or credit lines while your EMI ratio is above 40%.',
          'Explore whether prepaying high-interest debt is feasible with surplus funds.',
        ],
      });
    }
  }

  // E. Credit History (never recommend taking a loan or opening a card just to boost score)
  const shortHistoryDurations = ['Less than 6 months', '6–12 months'];
  if (shortHistoryDurations.includes(profile.creditHistoryDuration)) {
    recommendations.push({
      ruleKey: 'history_short',
      title: 'Build Credit Maturity Steadily Over Time',
      description:
        'Your credit history is still relatively young. Maintain your existing responsible credit accounts consistently over time rather than opening unnecessary new accounts.',
      category: 'Credit History',
      priority: profile.creditHistoryDuration === 'Less than 6 months' ? 'Medium' : 'Low',
      actionSteps: [
        'Keep your existing accounts active and in good standing with on-time payments.',
        'Avoid applying for multiple new credit products in a short period.',
      ],
    });
  } else {
    recommendations.push({
      ruleKey: 'history_established',
      title: 'Preserve Your Long-Standing Credit Accounts',
      description:
        'You have an established credit history. Avoid unnecessarily closing older accounts in good standing, as account age supports credit stability.',
      category: 'Credit History',
      priority: 'Low',
      actionSteps: [
        'Keep your oldest fee-free accounts open and monitored for unauthorized activity.',
        'Review annual fees on older cards before deciding whether to retain or downgrade them.',
      ],
    });
  }

  // F. Credit Report Review (always included)
  recommendations.push({
    ruleKey: 'credit_report_review',
    title: 'Review Your Credit Report Periodically',
    description:
      'Review your credit report periodically and report any inaccurate account information or payment records to the relevant credit bureau.',
    category: 'Credit Awareness',
    priority: 'Low',
    actionSteps: [
      'Check your credit report at least once every quarter for unfamiliar accounts or errors.',
      'Verify that closed loans and settled balances are accurately reflected.',
      'Raise a formal dispute with the credit bureau if you spot any incorrect late-payment entries.',
    ],
  });

  return recommendations;
};

module.exports = { generateRecommendations };

