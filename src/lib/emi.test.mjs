import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateEmi, validateLoanInput } from './emi.mjs';

const valid = { amount: '100000', annualRate: '12', tenure: '12', tenureUnit: 'months' };
const close = (actual, expected, tolerance = 0.00001) => assert.ok(Math.abs(actual - expected) < tolerance, `${actual} differs from ${expected}`);

test('matches an independently tabulated 12-month loan', () => {
  const r = calculateEmi({ principal: 100000, annualRate: 12, months: 12 });
  close(r.emi, 8884.878867834);
  close(r.totalInterest, 6618.546414008);
});

test('zero interest divides principal evenly, with no interest', () => {
  const r = calculateEmi({ principal: 12000, annualRate: 0, months: 12 });
  assert.equal(r.emi, 1000);
  assert.equal(r.totalInterest, 0);
  assert.equal(r.totalPayment, 12000);
});

test('one-month payment equals principal plus one month of interest', () => {
  close(calculateEmi({ principal: 10000, annualRate: 12, months: 1 }).emi, 10100);
});

test('amortizing the balance with computed payments leaves no residual debt', () => {
  for (const annualRate of [0, 0.0000001, 8.5, 15, 100]) {
    const r = calculateEmi({ principal: 750000, annualRate, months: 120 });
    let balance = r.principal;
    for (let month = 0; month < r.months; month++) balance = balance * (1 + annualRate / 1200) - r.emi;
    close(balance, 0, 0.01);
    close(r.totalPayment - r.totalInterest, r.principal, 0.01);
  }
});

test('very small interest rates remain finite and approach the zero-rate payment', () => {
  const r = calculateEmi({ principal: 100000, annualRate: 1e-12, months: 360 });
  assert.ok(Number.isFinite(r.emi));
  close(r.emi, 100000 / 360);
});

test('longer tenure lowers EMI but raises total interest', () => {
  const short = calculateEmi({ principal: 500000, annualRate: 10, months: 12 });
  const long = calculateEmi({ principal: 500000, annualRate: 10, months: 36 });
  assert.ok(long.emi < short.emi);
  assert.ok(long.totalInterest > short.totalInterest);
});

test('years and equivalent months produce the same normalized inputs', () => {
  const years = validateLoanInput({ ...valid, tenure: '2', tenureUnit: 'years' });
  const months = validateLoanInput({ ...valid, tenure: '24' });
  assert.deepEqual(years.values, months.values);
});

test('empty fields are required, including a blank interest rate', () => {
  const r = validateLoanInput({ amount: '', annualRate: '', tenure: '', tenureUnit: 'months' });
  assert.deepEqual(Object.keys(r.errors), ['amount', 'annualRate', 'tenure']);
  assert.equal(r.values, null);
});

test('zero rate is valid; zero amount and zero tenure are not', () => {
  assert.deepEqual(validateLoanInput({ ...valid, annualRate: '0' }).errors, {});
  assert.ok(validateLoanInput({ ...valid, amount: '0' }).errors.amount);
  assert.ok(validateLoanInput({ ...valid, tenure: '0' }).errors.tenure);
});

test('rejects negatives, non-numbers, exponent notation and excess amount precision', () => {
  for (const amount of ['-1', 'NaN', 'Infinity', '1e6', '123.456']) {
    assert.ok(validateLoanInput({ ...valid, amount }).errors.amount);
  }
  for (const annualRate of ['-1', 'Infinity', 'abc', '101']) {
    assert.ok(validateLoanInput({ ...valid, annualRate }).errors.annualRate);
  }
});

test('validates whole tenure, unit and maximum supported values', () => {
  assert.ok(validateLoanInput({ ...valid, tenure: '1.5' }).errors.tenure);
  assert.ok(validateLoanInput({ ...valid, tenure: '601' }).errors.tenure);
  assert.ok(validateLoanInput({ ...valid, tenure: '51', tenureUnit: 'years' }).errors.tenure);
  assert.ok(validateLoanInput({ ...valid, tenureUnit: 'weeks' }).errors.tenureUnit);
  assert.ok(validateLoanInput({ ...valid, amount: '1000000001' }).errors.amount);
  assert.deepEqual(validateLoanInput({ ...valid, amount: '1000000000', annualRate: '100', tenure: '600' }).errors, {});
});

test('calculation function rejects invalid values independently of the form', () => {
  const good = { principal: 100000, annualRate: 10, months: 12 };
  for (const patch of [{ principal: -1 }, { principal: Infinity }, { annualRate: NaN }, { annualRate: -2 }, { months: 0 }, { months: 1.2 }, { months: 601 }]) {
    assert.throws(() => calculateEmi({ ...good, ...patch }), RangeError);
  }
});
