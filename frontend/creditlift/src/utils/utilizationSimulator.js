/**
 * Format a numeric value in Indian Rupees (₹) using the Indian numbering system.
 */
export function formatINR(value) {
  const num = Number(value);
  if (Number.isNaN(num) || !Number.isFinite(num)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(num);
}

/**
 * Classify utilization percentage into Low (<30%), Moderate (30–50%), or High (>50%).
 */
export function classifyUtilization(percentage) {
  if (percentage < 30) {
    return { label: 'Low utilization', category: 'low' };
  }
  if (percentage <= 50) {
    return { label: 'Moderate utilization', category: 'moderate' };
  }
  return { label: 'High utilization', category: 'high' };
}

/**
 * Validate hypothetical repayment input and compute current & simulated credit utilization metrics.
 */
export function calculateUtilizationSimulation({
  creditLimit,
  outstandingBalance,
  repaymentInput,
}) {
  const limit = Number(creditLimit);
  const balance = Math.max(0, Number(outstandingBalance) || 0);

  if (!limit || limit <= 0 || Number.isNaN(limit)) {
    return {
      canSimulate: false,
      isValid: false,
      error: 'A valid credit limit greater than ₹0 is required.',
    };
  }

  const currentUtilization =
    balance === 0 ? 0 : Number(((balance / limit) * 100).toFixed(2));
  const currentClass = classifyUtilization(currentUtilization);

  // Maximum whole-rupee balance strictly below 30%
  const maxBalanceBelow30 = Math.max(0, Math.ceil(limit * 0.3) - 1);
  const targetRepayment = Math.max(0, Number((balance - maxBalanceBelow30).toFixed(2)));
  const isAlreadyBelow30 = currentUtilization < 30;

  let error = '';
  let repayment = 0;

  if (repaymentInput !== '' && repaymentInput !== null && repaymentInput !== undefined) {
    const parsed = Number(repaymentInput);
    if (Number.isNaN(parsed) || !Number.isFinite(parsed)) {
      error = 'Please enter a valid numeric repayment amount.';
    } else if (parsed < 0) {
      error = 'Repayment amount cannot be negative.';
    } else if (parsed > balance) {
      error = 'Repayment amount cannot exceed your current outstanding balance.';
    } else {
      repayment = parsed;
    }
  }

  const isValid = error === '';
  const effectiveRepayment = isValid ? repayment : 0;
  const remainingBalance = Number(Math.max(0, balance - effectiveRepayment).toFixed(2));
  const simulatedUtilization =
    remainingBalance === 0 ? 0 : Number(((remainingBalance / limit) * 100).toFixed(2));
  const simulatedClass = classifyUtilization(simulatedUtilization);
  const reductionPoints = Number((currentUtilization - simulatedUtilization).toFixed(2));
  const additionalNeededForTarget = Math.max(
    0,
    Number((targetRepayment - effectiveRepayment).toFixed(2))
  );

  return {
    canSimulate: true,
    isValid,
    error,
    creditLimit: limit,
    outstandingBalance: balance,
    currentUtilization,
    currentClass,
    repaymentAmount: effectiveRepayment,
    remainingBalance,
    simulatedUtilization,
    simulatedClass,
    reductionPoints,
    maxBalanceBelow30,
    targetRepayment,
    isAlreadyBelow30,
    additionalNeededForTarget,
  };
}

