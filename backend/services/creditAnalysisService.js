/**
 * Transparently calculate credit health indicators from user-reported profile data.
 * Does not fabricate credit scores or claim to reproduce official bureau algorithms.
 */
const analyzeCreditProfile = (profile) => {
  // 1. Credit Utilization: (outstandingBalance / creditLimit) * 100
  let creditUtilization;
  if (!profile.hasCreditCard || !profile.creditLimit || profile.creditLimit <= 0) {
    creditUtilization = {
      percentage: null,
      status: 'Not Applicable',
      category: 'na',
      description: 'No active credit card or credit limit reported.',
    };
  } else {
    const pct = Number(((profile.outstandingBalance / profile.creditLimit) * 100).toFixed(1));
    if (pct < 30) {
      creditUtilization = {
        percentage: pct,
        status: 'Low utilization',
        category: 'low',
        description: 'Below 30% of your total credit limit.',
      };
    } else if (pct <= 50) {
      creditUtilization = {
        percentage: pct,
        status: 'Moderate utilization',
        category: 'moderate',
        description: 'Between 30% and 50% of your total credit limit.',
      };
    } else {
      creditUtilization = {
        percentage: pct,
        status: 'High utilization',
        category: 'high',
        description: 'Above 50% of your total credit limit.',
      };
    }
  }

  // 2. Debt-to-Income Ratio: (monthlyEMI / monthlyIncome) * 100
  let debtToIncome;
  if (!profile.monthlyIncome || profile.monthlyIncome <= 0) {
    debtToIncome = {
      percentage: null,
      status: 'Not Applicable',
      category: 'na',
      description: 'Monthly take-home income is zero or unavailable.',
    };
  } else {
    const activeEmi = profile.hasActiveLoan ? Number(profile.monthlyEMI || 0) : 0;
    const pct = Number(((activeEmi / profile.monthlyIncome) * 100).toFixed(1));
    if (activeEmi === 0) {
      debtToIncome = {
        percentage: 0,
        status: 'No active EMI',
        category: 'low',
        description: 'No monthly loan EMI obligations reported.',
      };
    } else if (pct <= 25) {
      debtToIncome = {
        percentage: pct,
        status: 'Manageable DTI',
        category: 'low',
        description: `${pct}% of monthly take-home income goes toward EMIs.`,
      };
    } else if (pct <= 45) {
      debtToIncome = {
        percentage: pct,
        status: 'Moderate DTI',
        category: 'moderate',
        description: `${pct}% of monthly take-home income goes toward EMIs.`,
      };
    } else {
      debtToIncome = {
        percentage: pct,
        status: 'High DTI',
        category: 'high',
        description: `${pct}% of monthly take-home income goes toward EMIs.`,
      };
    }
  }

  // 3. Payment Behaviour
  let paymentBehaviour;
  if (profile.missedPayments) {
    const count = profile.missedPaymentsCount || 1;
    paymentBehaviour = {
      status: 'Missed payments reported',
      category: 'high',
      description: `${count} missed payment${count > 1 ? 's' : ''} in the last 12 months. Card repayment: ${profile.creditCardPaymentBehaviour}.`,
    };
  } else if (
    profile.creditCardPaymentBehaviour === 'Always' ||
    profile.creditCardPaymentBehaviour === 'Not Applicable'
  ) {
    paymentBehaviour = {
      status: 'Consistent on-time payments',
      category: 'low',
      description:
        profile.creditCardPaymentBehaviour === 'Always'
          ? 'No missed payments in 12 months and credit card bills paid in full.'
          : 'No missed EMI or credit card payments reported in the last 12 months.',
    };
  } else if (profile.creditCardPaymentBehaviour === 'Sometimes') {
    paymentBehaviour = {
      status: 'No missed payments (partial card payoffs)',
      category: 'moderate',
      description: 'No missed payments in 12 months, though card bills are only sometimes paid in full.',
    };
  } else {
    paymentBehaviour = {
      status: 'No missed payments (rarely paid in full)',
      category: 'moderate',
      description: 'No missed payments in 12 months, but credit card bills are rarely paid in full.',
    };
  }

  return {
    creditUtilization,
    debtToIncome,
    paymentBehaviour,
    disclaimer:
      'These indicators are calculated transparently from your user-reported figures and do not reproduce an official bureau score.',
  };
};

module.exports = { analyzeCreditProfile };

