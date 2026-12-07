export const LIMITS = Object.freeze({ maxAmount: 1_000_000_000, maxAnnualRate: 100, maxMonths: 600 });

/** Parse form strings explicitly: empty fields must not silently become zero. */
export function validateLoanInput({ amount, annualRate, tenure, tenureUnit }) {
  const errors = {};
  const money = String(amount ?? '').trim();
  const rate = String(annualRate ?? '').trim();
  const duration = String(tenure ?? '').trim();
  const principal = Number(money);
  const interest = Number(rate);
  const length = Number(duration);

  if (!money) errors.amount = 'Enter a loan amount.';
  else if (!/^\d+(\.\d{1,2})?$/.test(money) || !Number.isFinite(principal) || principal <= 0 || principal > LIMITS.maxAmount) {
    errors.amount = 'Enter an amount above ₹0 and up to ₹100 crore, with at most 2 decimal places.';
  }

  if (!rate) errors.annualRate = 'Enter an annual interest rate. Use 0 for an interest-free loan.';
  else if (!/^\d+(\.\d+)?$/.test(rate) || !Number.isFinite(interest) || interest < 0 || interest > LIMITS.maxAnnualRate) {
    errors.annualRate = 'Enter an annual interest rate from 0% to 100%.';
  }

  if (!['years', 'months'].includes(tenureUnit)) errors.tenureUnit = 'Choose years or months.';
  if (!duration) errors.tenure = 'Enter a loan tenure.';
  else if (!/^\d+$/.test(duration) || !Number.isSafeInteger(length) || length <= 0) {
    errors.tenure = 'Enter a positive whole number. For a partial year, choose months.';
  } else if (length * (tenureUnit === 'years' ? 12 : 1) > LIMITS.maxMonths) {
    errors.tenure = 'Tenure must not exceed 50 years (600 months).';
  }

  return {
    errors,
    values: Object.keys(errors).length ? null : {
      principal,
      annualRate: interest,
      months: length * (tenureUnit === 'years' ? 12 : 1),
    },
  };
}

/** Fixed-rate, reducing-balance loan; payments occur at the end of each month. */
export function calculateEmi({ principal, annualRate, months }) {
  if (!Number.isFinite(principal) || principal <= 0 || principal > LIMITS.maxAmount ||
      !Number.isFinite(annualRate) || annualRate < 0 || annualRate > LIMITS.maxAnnualRate ||
      !Number.isInteger(months) || months < 1 || months > LIMITS.maxMonths) {
    throw new RangeError('Invalid loan parameters.');
  }
  const monthlyRate = annualRate / 1200;
  // expm1/log1p avoid cancellation for very small rates. Zero interest has a direct limit.
  const emi = monthlyRate === 0 ? principal / months :
    principal * monthlyRate / -Math.expm1(-months * Math.log1p(monthlyRate));
  const totalPayment = emi * months;
  const totalInterest = Math.max(0, totalPayment - principal);
  return { principal, annualRate, months, emi, totalPayment, totalInterest };
}
