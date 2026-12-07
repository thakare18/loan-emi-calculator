import React from 'react';
import { createRoot } from 'react-dom/client';
import EmiCalculator from './EmiCalculator.jsx';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <main className="page">
      <header className="page-header">
        <a className="wordmark" href="#calculator" aria-label="Loan planner calculator">
          <span className="brand-symbol" aria-hidden="true">₹</span>
          Loan planner
        </a>
        <span className="header-note">A little clarity. A better plan.</span>
      </header>
      <section className="intro" aria-labelledby="page-title">
        <p className="eyebrow">KNOW YOUR NUMBERS</p>
        <h1 id="page-title">Plan your loan.<br /><span>With confidence.</span></h1>
        <p>Understand your monthly payments and the true cost of borrowing.</p>
      </section>
      <EmiCalculator />
      <footer className="page-footer">Fixed-rate estimate · No account needed · Calculations stay in your browser</footer>
    </main>
  </React.StrictMode>,
);
