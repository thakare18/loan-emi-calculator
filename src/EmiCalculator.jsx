import { useId, useRef, useState } from 'react';
import { calculateEmi, validateLoanInput } from './lib/emi.mjs';

const DEFAULTS = { amount: '500000', annualRate: '10.5', tenure: '3', tenureUnit: 'years' };
const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2,
});
const initialResult = () => calculateEmi(validateLoanInput(DEFAULTS).values);

/** Reusable component: import EmiCalculator and styles.css into any React page. */
export default function EmiCalculator() {
  const id = useId();
  const formRef = useRef(null);
  const [input, setInput] = useState({ ...DEFAULTS });
  const [errors, setErrors] = useState({});
  const [result, setResult] = useState(initialResult);
  const [hasSubmitted, setHasSubmitted] = useState(false);

  function update(field, value) {
    const next = { ...input, [field]: value };
    setInput(next);
    setResult(null); // Never show a result belonging to old inputs.
    if (hasSubmitted) setErrors(validateLoanInput(next).errors);
  }

  function submit(event) {
    event.preventDefault();
    setHasSubmitted(true);
    const validation = validateLoanInput(input);
    setErrors(validation.errors);
    if (validation.values) setResult(calculateEmi(validation.values));
    else {
      setResult(null);
      const first = Object.keys(validation.errors)[0];
      formRef.current?.elements.namedItem(first)?.focus();
    }
  }

  function reset() {
    setInput({ ...DEFAULTS });
    setErrors({});
    setHasSubmitted(false);
    setResult(initialResult());
  }

  const fieldProps = (name) => ({
    id: `${id}-${name}`, name, value: input[name],
    onChange: (e) => update(name, e.target.value),
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `${id}-${name}-error` : `${id}-${name}-hint`,
  });
  const error = (name) => errors[name] && (
    <p className="field-error" id={`${id}-${name}-error`}>{errors[name]}</p>
  );
  const principalShare = result ? result.principal / result.totalPayment * 100 : 0;

  return (
    <section className="calculator" id="calculator" aria-label="Loan EMI calculator">
      <form ref={formRef} onSubmit={submit} noValidate className="loan-form">
        <div className="section-heading">
          <div><p className="eyebrow">01 / YOUR LOAN</p><h2>Let's work it out.</h2></div>
          <button type="button" className="reset" onClick={reset}>Reset</button>
        </div>

        <div className="field">
          <label htmlFor={`${id}-amount`}>Loan amount</label>
          <div className={`input-shell ${errors.amount ? 'invalid' : ''}`}>
            <span aria-hidden="true">₹</span>
            <input {...fieldProps('amount')} inputMode="decimal" autoComplete="off" />
            <span className="unit">INR</span>
          </div>
          <p className="hint" id={`${id}-amount-hint`}>Amount you plan to borrow. Up to ₹100 crore.</p>
          {error('amount')}
        </div>

        <div className="field">
          <label htmlFor={`${id}-annualRate`}>Annual interest rate</label>
          <div className={`input-shell ${errors.annualRate ? 'invalid' : ''}`}>
            <input {...fieldProps('annualRate')} inputMode="decimal" autoComplete="off" />
            <span className="unit">% p.a.</span>
          </div>
          <p className="hint" id={`${id}-annualRate-hint`}>Fixed annual rate, from 0% to 100%.</p>
          {error('annualRate')}
        </div>

        <div className="field">
          <label htmlFor={`${id}-tenure`}>Loan tenure</label>
          <div className="tenure-row">
            <div className={`input-shell ${errors.tenure ? 'invalid' : ''}`}>
              <input {...fieldProps('tenure')} inputMode="numeric" autoComplete="off" />
            </div>
            <select id={`${id}-tenureUnit`} name="tenureUnit" aria-label="Tenure unit"
              value={input.tenureUnit} onChange={(e) => update('tenureUnit', e.target.value)}>
              <option value="years">Years</option><option value="months">Months</option>
            </select>
          </div>
          <p className="hint" id={`${id}-tenure-hint`}>Whole years or months; maximum 50 years.</p>
          {error('tenure')}
        </div>

        {Object.keys(errors).length > 0 && <p className="form-error" role="alert">Check the highlighted fields to calculate your EMI.</p>}
        <button type="submit" className="calculate">Calculate EMI <span aria-hidden="true">↗</span></button>
        <p className="private-note"><span aria-hidden="true">⌁</span> No personal details. Just your numbers.</p>
      </form>

      <section className="result-panel" aria-label="Repayment estimate" aria-live="polite" aria-atomic="true">
        <p className="eyebrow">02 / YOUR ESTIMATE</p>
        {result ? <>
          <p className="result-label">Your monthly EMI</p>
          <p className="emi-value"><output aria-label="Monthly EMI">{currency.format(result.emi)}</output></p>
          <p className="result-caption">per month for {result.months} months</p>
          <div className="repayment-bar" aria-hidden="true">
            <span style={{ width: `${principalShare}%` }} />
          </div>
          <dl className="breakdown">
            <div><dt><i className="dot principal" />Principal amount</dt><dd>{currency.format(result.principal)}</dd></div>
            <div><dt><i className="dot interest" />Total interest</dt><dd><output aria-label="Total interest">{currency.format(result.totalInterest)}</output></dd></div>
            <div className="total"><dt>Total repayment</dt><dd><output aria-label="Total repayment">{currency.format(result.totalPayment)}</output></dd></div>
          </dl>
          <p className="result-footnote">Fixed-rate, reducing-balance estimate. Fees, insurance and taxes are excluded. Totals use the unrounded EMI.</p>
        </> : <div className="empty-result">
          <span className="empty-symbol" aria-hidden="true">₹</span>
          <h3>Your next step, in numbers.</h3>
          <p>{Object.keys(errors).length ? 'Correct the highlighted fields, then calculate your EMI.' : 'Inputs changed. Calculate EMI to see your updated estimate.'}</p>
        </div>}
      </section>
    </section>
  );
}
