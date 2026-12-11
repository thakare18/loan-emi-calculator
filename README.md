# Loan EMI Calculator
# Built as a technical hiring assignment for **Credit Samadhaan**.

A responsive loan EMI calculator built with React and Vite. It calculates monthly EMI, total interest and total repayment.

## Features

- Loan amount in INR.
- Annual interest rate input.
- Tenure in years or months.
- Validation for empty, negative and invalid inputs.
- Support for zero-interest loans.
- Principal and interest breakdown.
- Reset button and responsive layout.
- Calculations run locally in the browser.

## Run Locally

Requirements: Node.js 22.12 or newer and npm.

```bash
npm ci
npm run dev
```

Open the local URL shown in the terminal.

## Production Build

```bash
npm run build
npm run preview
```

## Calculation

For a fixed-rate loan:

```text
Monthly rate (r) = annual interest rate / 1200
Number of payments (n) = tenure in months

EMI = P × r / (1 − (1 + r)^−n)

Total repayment = EMI × n
Total interest = Total repayment − P
```

`P` is the loan amount. When the interest rate is zero, EMI is calculated as `P / n`.

The estimate assumes monthly repayments and excludes processing fees, insurance and taxes. Results display two decimal places; totals use the unrounded EMI.

## Project Structure

```text
src/
├── EmiCalculator.jsx
├── main.jsx
├── styles.css
└── lib/
    ├── emi.mjs
    └── emi.test.mjs
```

Calculation and validation logic are separated from the React component for easier testing and reuse.

## Tests

```bash
npm test
```

The 12 tests cover known EMI values, zero and very small interest rates, tenure conversion, repayment consistency and invalid inputs.

## Design Decisions

- Native form controls keep the component lightweight.
- Previous results are cleared when inputs change.
- Invalid submissions focus the first incorrect field.
- No backend, API keys or environment variables are required.
