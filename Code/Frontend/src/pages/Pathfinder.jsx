import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";

// ─── DESIGN TOKENS (mirrors Failing Upwards landing page) ───────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&family=Source+Serif+4:ital,opsz,wght@0,8..60,300;0,8..60,400;0,8..60,600;0,8..60,700;1,8..60,300;1,8..60,400;1,8..60,600&family=Inter:wght@300;400;500;600&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  /* Force light mode — prevents device dark mode from inverting colors */
  :root {
    color-scheme: light only;
    --ink:        #1a1814;
    --ink-soft:   #3d3a35;
    --ink-faint:  #6b6760;
    --rule:       #d4cfc8;
    --rule-light: #e8e3dc;
    --ground:     #faf8f4;
    --paper:      #ffffff;
    --warm-mid:   #f2ede6;
    --red:        #c0392b;
    --red-dark:   #9b2d22;
    --red-pale:   #f9f0ef;
    --serif:      'Source Serif 4', Georgia, serif;
    --bask:       'Libre Baskerville', Georgia, serif;
    --sans:       'Inter', system-ui, sans-serif;
  }

  /* Explicit light-mode overrides — belt AND suspenders */
  @media (prefers-color-scheme: dark) {
    :root {
      --ink:        #1a1814 !important;
      --ink-soft:   #3d3a35 !important;
      --ink-faint:  #6b6760 !important;
      --rule:       #d4cfc8 !important;
      --rule-light: #e8e3dc !important;
      --ground:     #faf8f4 !important;
      --paper:      #ffffff !important;
      --warm-mid:   #f2ede6 !important;
      --red:        #c0392b !important;
      --red-dark:   #9b2d22 !important;
      --red-pale:   #f9f0ef !important;
    }
  }

  html {
    scroll-behavior: smooth;
    background: #faf8f4 !important;
    color: #1a1814 !important;
  }

  body {
    font-family: var(--sans);
    background: #faf8f4 !important;
    color: #1a1814 !important;
    -webkit-font-smoothing: antialiased;
    min-height: 100vh;
  }

  /* ── MASTHEAD ── */
  .pf-masthead {
    background: var(--paper);
    border-bottom: 3px solid var(--ink);
    text-align: center;
    padding: 1.5rem 2rem 1.25rem;
  }
  .pf-brand {
    font-family: var(--bask);
    font-size: 1.3rem;
    font-weight: 700;
    color: var(--ink);
    letter-spacing: -0.02em;
    text-decoration: none;
  }
  .pf-brand em { font-style: italic; font-weight: 400; }
  .pf-brand-sub {
    font-family: var(--sans);
    font-size: 0.6rem;
    font-weight: 500;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--ink-faint);
    margin-top: 0.2rem;
  }

  /* ── PROGRESS BAR ── */
  .pf-progress {
    background: var(--paper);
    border-bottom: 1px solid var(--rule);
    padding: 0 2rem;
  }
  .pf-progress-inner {
    max-width: 720px;
    margin: 0 auto;
    display: flex;
    align-items: center;
    height: 48px;
    gap: 0;
  }
  .pf-step {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    flex: 1;
    position: relative;
  }
  .pf-step-connector {
    flex: 1;
    height: 1px;
    background: var(--rule);
    transition: background 0.4s;
  }
  .pf-step-connector.done { background: var(--ink); }
  .pf-step-dot {
    width: 8px; height: 8px;
    border-radius: 50%;
    border: 1px solid var(--rule);
    background: var(--paper);
    transition: all 0.3s;
    flex-shrink: 0;
  }
  .pf-step-dot.active {
    background: var(--red);
    border-color: var(--red);
    box-shadow: 0 0 0 3px var(--red-pale);
  }
  .pf-step-dot.done {
    background: var(--ink);
    border-color: var(--ink);
  }
  .pf-step-label {
    font-family: var(--sans);
    font-size: 0.58rem;
    font-weight: 500;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--ink-faint);
    white-space: nowrap;
    position: absolute;
    top: 150%;
    left: 50%;
    transform: translateX(-50%);
  }
  .pf-step-label.active { color: var(--red); }
  .pf-step-label.done { color: var(--ink-soft); }

  /* ── SCREEN WRAPPER ── */
  .pf-screen {
    max-width: 720px;
    margin: 0 auto;
    padding: 4rem 2rem 6rem;
    animation: pf-fade-up 0.45s ease both;
  }
  @keyframes pf-fade-up {
    from { opacity: 0; transform: translateY(16px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  /* ── INTRO SCREEN ── */
  .pf-intro-eyebrow {
    font-family: var(--sans);
    font-size: 0.62rem;
    font-weight: 600;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--red);
    margin-bottom: 1.25rem;
    display: flex;
    align-items: center;
    gap: 0.6rem;
  }
  .pf-intro-eyebrow::before {
    content: '';
    display: block;
    width: 1.5rem;
    height: 1px;
    background: var(--red);
  }
  .pf-intro-h1 {
    font-family: var(--bask);
    font-size: clamp(2.2rem, 5vw, 3.5rem);
    font-weight: 700;
    line-height: 1.08;
    letter-spacing: -0.03em;
    color: var(--ink);
    margin-bottom: 1.5rem;
  }
  .pf-intro-h1 em { font-style: italic; font-weight: 400; }
  .pf-intro-dek {
    font-family: var(--serif);
    font-size: 1.1rem;
    font-weight: 300;
    line-height: 1.75;
    color: var(--ink-soft);
    max-width: 52ch;
    margin-bottom: 2.5rem;
    border-left: 2px solid var(--red);
    padding-left: 1.25rem;
  }
  .pf-intro-meta {
    display: flex;
    gap: 2rem;
    margin-bottom: 3rem;
    padding: 1.5rem 0;
    border-top: 1px solid var(--rule);
    border-bottom: 1px solid var(--rule);
  }
  .pf-meta-item { }
  .pf-meta-num {
    font-family: var(--bask);
    font-size: 1.5rem;
    font-weight: 700;
    color: var(--ink);
    line-height: 1;
    margin-bottom: 0.2rem;
  }
  .pf-meta-label {
    font-family: var(--sans);
    font-size: 0.65rem;
    font-weight: 400;
    letter-spacing: 0.06em;
    color: var(--ink-faint);
  }

  /* ── BUTTONS ── */
  .pf-btn-primary {
    font-family: var(--sans);
    font-size: 0.78rem;
    font-weight: 500;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--paper);
    background: var(--ink);
    border: none;
    padding: 1rem 2.5rem;
    cursor: pointer;
    transition: background 0.15s;
    display: inline-block;
  }
  .pf-btn-primary:hover { background: var(--red); }
  .pf-btn-ghost {
    font-family: var(--sans);
    font-size: 0.72rem;
    font-weight: 400;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--ink-faint);
    background: none;
    border: 1px solid var(--rule);
    padding: 0.85rem 2rem;
    cursor: pointer;
    transition: border-color 0.15s, color 0.15s;
    display: inline-block;
  }
  .pf-btn-ghost:hover { border-color: var(--ink-soft); color: var(--ink-soft); }

  .pf-btn-row {
    display: flex;
    align-items: center;
    gap: 1rem;
    margin-top: 3rem;
    padding-top: 2rem;
    border-top: 1px solid var(--rule);
  }
  .pf-btn-spacer { flex: 1; }

  /* ── SECTION HEADER ── */
  .pf-section-header {
    margin-bottom: 2.5rem;
  }
  .pf-section-eyebrow {
    font-family: var(--sans);
    font-size: 0.6rem;
    font-weight: 600;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--red);
    margin-bottom: 0.75rem;
    display: flex;
    align-items: center;
    gap: 0.6rem;
  }
  .pf-section-eyebrow::before {
    content: '';
    display: block;
    width: 1.5rem;
    height: 1px;
    background: var(--red);
  }
  .pf-section-h2 {
    font-family: var(--bask);
    font-size: clamp(1.4rem, 3vw, 2rem);
    font-weight: 700;
    line-height: 1.15;
    letter-spacing: -0.02em;
    color: var(--ink);
    margin-bottom: 0.6rem;
  }
  .pf-section-h2 em { font-style: italic; font-weight: 400; }
  .pf-section-sub {
    font-family: var(--serif);
    font-size: 0.92rem;
    font-weight: 300;
    font-style: italic;
    line-height: 1.65;
    color: var(--ink-soft);
  }

  /* ── QUESTION CARD ── */
  .pf-question-block {
    margin-bottom: 2.5rem;
    padding-bottom: 2.5rem;
    border-bottom: 1px solid var(--rule-light);
  }
  .pf-question-block:last-of-type { border-bottom: none; }
  .pf-question-num {
    font-family: var(--sans);
    font-size: 0.58rem;
    font-weight: 600;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--ink-faint);
    margin-bottom: 0.6rem;
  }
  .pf-question-text {
    font-family: var(--serif);
    font-size: 1.05rem;
    font-weight: 400;
    line-height: 1.6;
    color: var(--ink);
    margin-bottom: 1.25rem;
  }

  /* ── MULTI-CHOICE OPTIONS ── */
  .pf-options {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }
  .pf-option {
    display: flex;
    align-items: flex-start;
    gap: 0.85rem;
    padding: 0.85rem 1rem;
    border: 1px solid var(--rule);
    background: var(--paper);
    cursor: pointer;
    transition: border-color 0.15s, background 0.15s;
    text-align: left;
    width: 100%;
  }
  .pf-option:hover { border-color: var(--ink-soft); background: var(--warm-mid); }
  .pf-option.selected { border-color: var(--ink); background: var(--warm-mid); }
  .pf-option-radio {
    width: 14px; height: 14px;
    border-radius: 50%;
    border: 1px solid var(--rule);
    flex-shrink: 0;
    margin-top: 2px;
    transition: border-color 0.15s, background 0.15s;
    display: flex; align-items: center; justify-content: center;
  }
  .pf-option.selected .pf-option-radio {
    border-color: var(--ink);
    background: var(--ink);
  }
  .pf-option-radio-dot {
    width: 5px; height: 5px;
    border-radius: 50%;
    background: var(--paper);
    opacity: 0;
    transition: opacity 0.15s;
  }
  .pf-option.selected .pf-option-radio-dot { opacity: 1; }
  .pf-option-label {
    font-family: var(--sans);
    font-size: 0.88rem;
    font-weight: 400;
    line-height: 1.45;
    color: var(--ink-soft);
  }
  .pf-option.selected .pf-option-label { color: var(--ink); font-weight: 500; }

  /* ── LIKERT SCALE ── */
  .pf-likert {
    display: flex;
    flex-direction: column;
    gap: 0;
  }
  .pf-likert-labels {
    display: flex;
    justify-content: space-between;
    margin-bottom: 0.5rem;
    padding: 0 1px;
  }
  .pf-likert-label-text {
    font-family: var(--sans);
    font-size: 0.6rem;
    font-weight: 400;
    letter-spacing: 0.05em;
    color: var(--ink-faint);
  }
  .pf-likert-row {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 0;
    border: 1px solid var(--rule);
    overflow: hidden;
  }
  .pf-likert-btn {
    background: var(--paper);
    border: none;
    border-right: 1px solid var(--rule);
    padding: 0.75rem 0.5rem;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.3rem;
    transition: background 0.15s;
  }
  .pf-likert-btn:last-child { border-right: none; }
  .pf-likert-btn:hover { background: var(--warm-mid); }
  .pf-likert-btn.selected { background: var(--ink); }
  .pf-likert-num {
    font-family: var(--bask);
    font-size: 1rem;
    font-weight: 700;
    color: var(--ink-faint);
    transition: color 0.15s;
    line-height: 1;
  }
  .pf-likert-btn:hover .pf-likert-num { color: var(--ink); }
  .pf-likert-btn.selected .pf-likert-num { color: var(--paper); }
  .pf-likert-word {
    font-family: var(--sans);
    font-size: 0.52rem;
    font-weight: 400;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--rule);
    text-align: center;
    line-height: 1.2;
    transition: color 0.15s;
  }
  .pf-likert-btn:hover .pf-likert-word { color: var(--ink-faint); }
  .pf-likert-btn.selected .pf-likert-word { color: rgba(250,248,244,0.5); }

  /* ── PILLAR PROGRESS (in assessment) ── */
  .pf-pillar-nav {
    background: var(--paper);
    border: 1px solid var(--rule);
    padding: 1.25rem 1.5rem;
    margin-bottom: 3rem;
  }
  .pf-pillar-nav-label {
    font-family: var(--sans);
    font-size: 0.58rem;
    font-weight: 600;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--ink-faint);
    margin-bottom: 0.75rem;
  }
  .pf-pillar-nav-dots {
    display: flex;
    gap: 0.35rem;
    align-items: center;
  }
  .pf-pillar-pip {
    height: 3px;
    flex: 1;
    background: var(--rule-light);
    transition: background 0.3s;
    border-radius: 1px;
  }
  .pf-pillar-pip.done { background: var(--ink); }
  .pf-pillar-pip.active { background: var(--red); }
  .pf-pillar-nav-names {
    display: flex;
    gap: 0.35rem;
    margin-top: 0.4rem;
  }
  .pf-pillar-pip-name {
    flex: 1;
    font-family: var(--sans);
    font-size: 0.5rem;
    font-weight: 400;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--rule);
    text-align: center;
    transition: color 0.3s;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .pf-pillar-pip-name.done { color: var(--ink-faint); }
  .pf-pillar-pip-name.active { color: var(--red); font-weight: 600; }

  /* ── RESULTS ── */
  .pf-results-mode {
    background: var(--ink);
    color: var(--ground);
    padding: 3rem;
    margin-bottom: 3rem;
    position: relative;
    overflow: hidden;
  }
  .pf-results-mode::after {
    content: attr(data-mode);
    position: absolute;
    right: -1rem;
    bottom: -1.5rem;
    font-family: var(--bask);
    font-size: 7rem;
    font-weight: 700;
    font-style: italic;
    color: rgba(250,248,244,0.04);
    line-height: 1;
    pointer-events: none;
    white-space: nowrap;
  }
  .pf-mode-eyebrow {
    font-family: var(--sans);
    font-size: 0.6rem;
    font-weight: 600;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--red);
    margin-bottom: 0.75rem;
  }
  .pf-mode-title {
    font-family: var(--bask);
    font-size: clamp(1.75rem, 4vw, 2.75rem);
    font-weight: 700;
    line-height: 1.1;
    letter-spacing: -0.025em;
    color: var(--ground);
    margin-bottom: 1rem;
  }
  .pf-mode-title em { font-style: italic; font-weight: 400; }
  .pf-mode-desc {
    font-family: var(--serif);
    font-size: 1rem;
    font-weight: 300;
    line-height: 1.75;
    color: rgba(250,248,244,0.65);
    max-width: 52ch;
  }

  /* ── PILLAR BARS ── */
  .pf-bars-section { margin-bottom: 3rem; }
  .pf-bars-heading {
    font-family: var(--sans);
    font-size: 0.6rem;
    font-weight: 600;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--ink-faint);
    margin-bottom: 1.5rem;
    padding-bottom: 0.75rem;
    border-bottom: 1px solid var(--rule);
  }
  .pf-bar-row {
    display: grid;
    grid-template-columns: 140px 1fr 40px;
    align-items: center;
    gap: 1rem;
    margin-bottom: 1rem;
  }
  .pf-bar-label {
    font-family: var(--sans);
    font-size: 0.75rem;
    font-weight: 500;
    color: var(--ink-soft);
    text-align: right;
  }
  .pf-bar-track {
    height: 6px;
    background: var(--rule-light);
    position: relative;
    overflow: hidden;
  }
  .pf-bar-fill {
    height: 100%;
    background: var(--ink);
    transform-origin: left;
    animation: bar-grow 0.9s ease both;
  }
  .pf-bar-fill.strength { background: var(--red); }
  @keyframes bar-grow {
    from { transform: scaleX(0); }
    to   { transform: scaleX(1); }
  }
  .pf-bar-score {
    font-family: var(--bask);
    font-size: 0.85rem;
    font-weight: 700;
    color: var(--ink-soft);
    text-align: left;
  }

  /* ── STRENGTHS / GROWTH ── */
  .pf-two-col {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1.5rem;
    margin-bottom: 3rem;
  }
  .pf-col-card {
    background: var(--paper);
    border: 1px solid var(--rule);
    padding: 1.75rem;
  }
  .pf-col-card-title {
    font-family: var(--sans);
    font-size: 0.6rem;
    font-weight: 600;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--ink-faint);
    margin-bottom: 1.25rem;
    padding-bottom: 0.75rem;
    border-bottom: 1px solid var(--rule-light);
  }
  .pf-tag-list {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }
  .pf-tag {
    font-family: var(--sans);
    font-size: 0.78rem;
    font-weight: 400;
    color: var(--ink-soft);
    padding: 0.5rem 0;
    border-bottom: 1px solid var(--rule-light);
    display: flex;
    align-items: center;
    gap: 0.6rem;
  }
  .pf-tag:last-child { border-bottom: none; }
  .pf-tag-dot { width: 5px; height: 5px; border-radius: 50%; background: var(--red); flex-shrink: 0; }
  .pf-tag-dot.growth { background: var(--rule); }

  /* ── RECOMMENDATIONS ── */
  .pf-recs { margin-bottom: 3rem; }
  .pf-recs-heading {
    font-family: var(--sans);
    font-size: 0.6rem;
    font-weight: 600;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--ink-faint);
    margin-bottom: 1.5rem;
    padding-bottom: 0.75rem;
    border-bottom: 1px solid var(--rule);
  }
  .pf-rec-item {
    display: grid;
    grid-template-columns: 90px 1fr;
    gap: 1.25rem;
    padding: 1.25rem 0;
    border-bottom: 1px solid var(--rule-light);
    cursor: pointer;
  }
  .pf-rec-item:hover .pf-rec-title { color: var(--red); }
  .pf-rec-pillar {
    font-family: var(--sans);
    font-size: 0.58rem;
    font-weight: 600;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--red);
    padding-top: 0.15rem;
  }
  .pf-rec-title {
    font-family: var(--bask);
    font-size: 0.95rem;
    font-weight: 700;
    line-height: 1.3;
    color: var(--ink);
    margin-bottom: 0.3rem;
    transition: color 0.15s;
  }
  .pf-rec-desc {
    font-family: var(--sans);
    font-size: 0.75rem;
    font-weight: 300;
    line-height: 1.55;
    color: var(--ink-faint);
  }

  /* ── SHARE CARD ── */
  .pf-share {
    background: var(--warm-mid);
    border: 1px solid var(--rule);
    padding: 2.5rem;
    margin-bottom: 3rem;
    text-align: center;
  }
  .pf-share-eyebrow {
    font-family: var(--sans);
    font-size: 0.6rem;
    font-weight: 600;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--ink-faint);
    margin-bottom: 1rem;
  }
  .pf-share-statement {
    font-family: var(--bask);
    font-size: clamp(1.1rem, 2.5vw, 1.5rem);
    font-style: italic;
    font-weight: 400;
    line-height: 1.4;
    color: var(--ink);
    margin-bottom: 1.75rem;
    max-width: 44ch;
    margin-left: auto;
    margin-right: auto;
  }
  .pf-share-btns {
    display: flex;
    gap: 0.75rem;
    justify-content: center;
    flex-wrap: wrap;
  }
  .pf-share-btn {
    font-family: var(--sans);
    font-size: 0.68rem;
    font-weight: 500;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--ink-soft);
    background: var(--paper);
    border: 1px solid var(--rule);
    padding: 0.6rem 1.25rem;
    cursor: pointer;
    transition: border-color 0.15s, color 0.15s;
  }
  .pf-share-btn:hover { border-color: var(--ink); color: var(--ink); }

  /* ── EMAIL CAPTURE ── */
  .pf-email-capture {
    background: var(--paper);
    border: 1px solid var(--rule);
    border-top: 3px solid var(--ink);
    padding: 2.5rem;
    text-align: center;
  }
  .pf-email-heading {
    font-family: var(--bask);
    font-size: 1.35rem;
    font-weight: 700;
    color: var(--ink);
    margin-bottom: 0.5rem;
  }
  .pf-email-heading em { font-style: italic; font-weight: 400; }
  .pf-email-sub {
    font-family: var(--serif);
    font-size: 0.88rem;
    font-weight: 300;
    font-style: italic;
    color: var(--ink-soft);
    margin-bottom: 1.5rem;
  }
  .pf-email-form {
    display: flex;
    max-width: 380px;
    margin: 0 auto;
    border: 1px solid var(--ink);
  }
  .pf-email-input {
    flex: 1;
    background: transparent;
    border: none;
    color: var(--ink);
    font-family: var(--sans);
    font-size: 0.85rem;
    padding: 0.75rem 1rem;
    outline: none;
  }
  .pf-email-input::placeholder { color: var(--ink-faint); }
  .pf-email-btn {
    background: var(--ink);
    border: none;
    color: var(--ground);
    font-family: var(--sans);
    font-size: 0.65rem;
    font-weight: 600;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    padding: 0.75rem 1.25rem;
    cursor: pointer;
    white-space: nowrap;
    transition: background 0.15s;
  }
  .pf-email-btn:hover { background: var(--red); }

  /* ── FOOTER ── */
  .pf-footer {
    background: var(--paper);
    border-top: 1px solid var(--rule);
    text-align: center;
    padding: 1.5rem;
  }
  .pf-footer-text {
    font-family: var(--sans);
    font-size: 0.65rem;
    letter-spacing: 0.06em;
    color: var(--ink-faint);
  }
  .pf-footer-text a { color: var(--red); text-decoration: none; }

  /* ── VALIDATION ── */
  .pf-validation-note {
    font-family: var(--sans);
    font-size: 0.72rem;
    font-weight: 400;
    color: var(--red);
    margin-top: 1rem;
    display: flex;
    align-items: center;
    gap: 0.4rem;
  }

  @media (max-width: 640px) {
    .pf-screen { padding: 2.5rem 1.25rem 5rem; }
    .pf-two-col { grid-template-columns: 1fr; }
    .pf-bar-row { grid-template-columns: 100px 1fr 36px; gap: 0.6rem; }
    .pf-results-mode { padding: 2rem; }
    .pf-likert-row { }
    .pf-likert-word { display: none; }
  }
`;

// ─── DATA MODEL ──────────────────────────────────────────────────────────────

const PILLARS = ["Resilience","Leadership","Communication","Adaptability","Continuous Learning","Community"];

const situationQuestions = [
  {
    id: "s1", type: "choice",
    text: "Which best describes your current situation?",
    options: ["Recently laid off","Still employed but feeling stuck","Freelancing with unstable income","Exploring a side business","Rebuilding after burnout","Considering a career pivot"]
  },
  {
    id: "s2", type: "choice",
    text: "How would you describe your current energy level?",
    options: ["Very low","Low but functional","Uneven — good days and bad","Mostly steady","High and ready to act"]
  },
  {
    id: "s3", type: "choice",
    text: "What feels most important to you right now?",
    options: ["Clarity","Confidence","Direction","Momentum","Community","Income stability"]
  }
];

const pillarQuestions = {
  "Resilience": {
    likert: [
      "I can recover emotionally after setbacks.",
      "I can keep moving without perfect confidence.",
      "I look for lessons when things go wrong.",
      "I tolerate uncertainty reasonably well.",
      "I do not stay stuck for long after disappointments."
    ],
    situational: {
      text: "When something important falls through, I tend to:",
      options: ["Feel stuck for a long time","Lose momentum temporarily","Recover slowly","Regroup and adjust quickly","Immediately look for the next move"]
    }
  },
  "Leadership": {
    likert: [
      "People look to me for direction.",
      "I take initiative without being told.",
      "I can make decisions with imperfect information.",
      "I create clarity for others in uncertain situations.",
      "I think naturally in terms of ownership and responsibility."
    ],
    situational: {
      text: "In uncertain professional situations, I tend to:",
      options: ["Wait for someone else to lead","Avoid responsibility where possible","Offer quiet support from the sidelines","Step in when it's clearly needed","Naturally guide others toward a path forward"]
    }
  },
  "Communication": {
    likert: [
      "I express my ideas clearly in conversation.",
      "I write effective professional messages.",
      "I explain my background and experience confidently.",
      "I can ask for opportunities directly.",
      "I can present myself without sounding stiff or scripted."
    ],
    situational: {
      text: "When I meet a valuable professional connection, I:",
      options: ["Struggle to explain what I do or want","Tend to undersell myself significantly","Communicate adequately but without flair","Communicate clearly and leave a good impression","Make a confident, memorable impression"]
    }
  },
  "Adaptability": {
    likert: [
      "I adjust my approach when plans change.",
      "I am open to adopting new tools and methods.",
      "I can rethink my professional identity when needed.",
      "I am willing to experiment before I have complete clarity.",
      "I can translate older skills into new professional contexts."
    ],
    situational: {
      text: "When significant change happens in my industry, I typically:",
      options: ["Avoid engaging with it as long as possible","Wait it out and hope it stabilizes","Observe cautiously from a distance","Learn enough to adapt when I have to","Actively explore how to find leverage in the change"]
    }
  },
  "Continuous Learning": {
    likert: [
      "I enjoy learning practical new skills.",
      "I can teach myself effectively when motivated.",
      "I stay curious even when I'm uncertain.",
      "I believe acquiring new skills creates real opportunity.",
      "I actively look for patterns and insights in what I observe."
    ],
    situational: {
      text: "When I identify a significant skill gap, I typically:",
      options: ["Feel discouraged and put it off","Acknowledge it but delay acting","Research it but tend to stall","Learn the basics and move forward","Build a structured plan to close the gap"]
    }
  },
  "Community": {
    likert: [
      "I have people I can genuinely reach out to for guidance.",
      "I am comfortable asking for help when I need it.",
      "I believe professional relationships create real opportunity.",
      "I maintain my connections consistently, not just when I need something.",
      "I feel stronger and more capable with good peer support."
    ],
    situational: {
      text: "When I need professional guidance or support, I:",
      options: ["Keep it entirely to myself","Hesitate far too long before asking","Ask reluctantly after much deliberation","Reach out to a few trusted people","Actively use my network and ask openly"]
    }
  }
};

const mindsetQuestions = [
  { id: "m1", text: "I feel mentally ready to take meaningful action." },
  { id: "m2", text: "I trust my own judgment right now." },
  { id: "m3", text: "I feel behind compared to my peers." },
  { id: "m4", text: "I feel some embarrassment or shame about my current situation." },
  { id: "m5", text: "I feel genuinely hopeful about my future possibilities." },
  { id: "m6", text: "I have a sense of what a next step might look like." },
  { id: "m7", text: "I feel overwhelmed by the number of possible directions." },
  { id: "m8", text: "I want change — but I don't want chaos." }
];

// ─── CONTENT RECOMMENDATIONS (by pillar) ────────────────────────────────────

const recommendations = {
  "Resilience": [
    { title: "Why Most Good Ideas Look Small at First", desc: "On the psychology of staying in motion before you have momentum." },
    { title: "How to Emotionally Survive Career Disruption", desc: "Frameworks for navigating identity loss without losing forward movement." }
  ],
  "Leadership": [
    { title: "Authority Without a Title", desc: "How informal leaders create outsized opportunities in uncertain environments." },
    { title: "Why Organizations Promote Communicators", desc: "The real promotion signal isn't technical excellence — it's clarity." }
  ],
  "Communication": [
    { title: "The Five-Sentence Email That Books a First Client", desc: "No credentials page. No lengthy pitch. One precise message." },
    { title: "Writing as a Career Multiplier", desc: "Why people who write clearly capture more value — and how to start." }
  ],
  "Adaptability": [
    { title: "How to Reposition Existing Skills for the AI Economy", desc: "A practical framework for translating what you know into what is needed." },
    { title: "Avoiding Identity Lock-In", desc: "The hidden career trap: defining yourself too narrowly to pivot." }
  ],
  "Continuous Learning": [
    { title: "Learning AI Without a Technical Background", desc: "The practical toolkit for non-engineers who want to leverage AI now." },
    { title: "Skill Stacking: The Underrated Career Strategy", desc: "On combining capabilities that are individually common but jointly rare." }
  ],
  "Community": [
    { title: "Why Opportunities Come From Conversations", desc: "The research on weak ties, warm intros, and how most careers actually move forward." },
    { title: "Strategic Generosity as a Career Practice", desc: "How giving without an agenda creates a return that is both real and unmeasurable." }
  ]
};

// ─── MODE CLASSIFICATION ─────────────────────────────────────────────────────

const modes = {
  "Stabilizing": {
    headline: "You Are in Stabilizing Mode",
    sub: <em>Finding your footing.</em>,
    desc: "Right now, the most important thing is not momentum — it is stability. Your assessment shows you are carrying a heavier psychological load than most people acknowledge. That is not weakness. It is honest. The path forward begins with recalibration, not acceleration."
  },
  "Rebuilding": {
    headline: "You Are in Rebuilding Mode",
    sub: <em>Regrouping with intention.</em>,
    desc: "You have the underlying capability — what you're navigating now is unclear direction and uneven confidence. This is one of the most common and most recoverable positions. The pillars you're building on are real. The work is translation: converting experience into a usable next move."
  },
  "Repositioning": {
    headline: "You Are in Repositioning Mode",
    sub: <em>Translating strength into new context.</em>,
    desc: "You likely have strong underlying capability, and the learning and adaptability you've shown suggest you know how to move through change. The challenge isn't capacity — it's positioning. You're translating something real into a new context, and that takes iteration, not overhaul."
  },
  "Activating": {
    headline: "You Are in Activating Mode",
    sub: <em>Ready to move, ready to lead.</em>,
    desc: "Your communication and leadership scores suggest someone with both the self-awareness and the interpersonal presence to create real traction. The question is not whether you can do this — it's where to point the capability you clearly have. Execution is close. Be deliberate about the target."
  },
  "Accelerating": {
    headline: "You Are in Accelerating Mode",
    sub: <em>High capability, forward trajectory.</em>,
    desc: "Across most dimensions you score in the upper range. The challenge at this level is not building — it's selection. Which opportunity deserves the leverage you have? The biggest risk is diffusion: spreading strong capability too thin. Focus creates compound returns."
  }
};

// ─── SCORING UTILITY ─────────────────────────────────────────────────────────

function computeResults(pillarAnswers, mindsetAnswers) {
  const scores = {};
  for (const pillar of PILLARS) {
    const pq = pillarQuestions[pillar];
    const key = `${pillar}_likert`;
    const sitKey = `${pillar}_sit`;
    let total = 0, count = 0;
    for (let i = 0; i < 5; i++) {
      const v = pillarAnswers[`${key}_${i}`];
      if (v != null) { total += v; count++; }
    }
    const sitV = pillarAnswers[sitKey];
    if (sitV != null) { total += sitV; count++; }
    scores[pillar] = count > 0 ? Math.round((total / (count * 5)) * 100) : 50;
  }

  // Confidence composite from mindset
  const ready = mindsetAnswers["m1"] || 3;
  const trust = mindsetAnswers["m2"] || 3;
  const hope  = mindsetAnswers["m5"] || 3;
  const confidenceScore = ((ready + trust + hope) / 15) * 100;

  // Mode classification
  let mode = "Rebuilding";
  const res = scores["Resilience"];
  const lead = scores["Leadership"];
  const comm = scores["Communication"];
  const adapt = scores["Adaptability"];
  const learn = scores["Continuous Learning"];
  const avg = Object.values(scores).reduce((a,b)=>a+b,0)/6;

  if (res < 45 && confidenceScore < 45) mode = "Stabilizing";
  else if (avg > 72) mode = "Accelerating";
  else if (lead > 65 && comm > 65) mode = "Activating";
  else if (learn > 62 && adapt > 62) mode = "Repositioning";
  else mode = "Rebuilding";

  // Strengths / growth (top 2 / bottom 2)
  const sorted = [...PILLARS].sort((a,b) => scores[b] - scores[a]);
  const strengths = sorted.slice(0,2);
  const growth = sorted.slice(-2);

  // Recommended articles (from weakest pillars)
  const recs = [];
  for (const g of growth) {
    if (recommendations[g]) recs.push(...recommendations[g].slice(0,1).map(r=>({...r, pillar:g})));
  }
  // + one from a strength to reinforce
  const sp = strengths[0];
  if (recommendations[sp] && recommendations[sp][1]) recs.push({...recommendations[sp][1], pillar:sp});

  return { scores, mode, strengths, growth, recs, confidenceScore };
}

// ─── COMPONENTS ──────────────────────────────────────────────────────────────

function LikertQuestion({ text, qNum, value, onChange }) {
  const labels = ["Strongly Disagree","Disagree","Neutral","Agree","Strongly Agree"];
  return (
    <div className="pf-question-block">
      <div className="pf-question-num">Statement {qNum}</div>
      <p className="pf-question-text">{text}</p>
      <div className="pf-likert">
        <div className="pf-likert-labels">
          <span className="pf-likert-label-text">Strongly disagree</span>
          <span className="pf-likert-label-text">Strongly agree</span>
        </div>
        <div className="pf-likert-row">
          {[1,2,3,4,5].map(v => (
            <button
              key={v}
              className={`pf-likert-btn${value===v?" selected":""}`}
              onClick={() => onChange(v)}
              type="button"
            >
              <span className="pf-likert-num">{v}</span>
              <span className="pf-likert-word">{labels[v-1].split(" ")[labels[v-1].split(" ").length-1]}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function ChoiceQuestion({ text, options, qNum, value, onChange }) {
  return (
    <div className="pf-question-block">
      <div className="pf-question-num">Question {qNum}</div>
      <p className="pf-question-text">{text}</p>
      <div className="pf-options">
        {options.map((opt, i) => (
          <button
            key={i}
            className={`pf-option${value===i?" selected":""}`}
            onClick={() => onChange(i)}
            type="button"
          >
            <div className="pf-option-radio">
              <div className="pf-option-radio-dot"/>
            </div>
            <span className="pf-option-label">{opt}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function ProgressBar({ step }) {
  // steps: 0=intro, 1=situation, 2=pillars, 3=mindset, 4=results
  const steps = ["Orientation","Situation","Pillars","Mindset","Results"];
  return (
    <div className="pf-progress">
      <div className="pf-progress-inner">
        {steps.map((label, i) => (
          <div key={i} className="pf-step" style={{flex: i < steps.length-1 ? "1" : "0"}}>
            <div className={`pf-step-dot${step===i?" active":step>i?" done":""}`} />
            <span className={`pf-step-label${step===i?" active":step>i?" done":""}`}>{label}</span>
            {i < steps.length-1 && (
              <div className={`pf-step-connector${step>i?" done":""}`} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function PillarBar({ pillar, score, isStrength, delay }) {
  return (
    <div className="pf-bar-row">
      <div className="pf-bar-label">{pillar}</div>
      <div className="pf-bar-track">
        <div
          className={`pf-bar-fill${isStrength?" strength":""}`}
          style={{
            width: `${score}%`,
            animationDelay: `${delay}s`
          }}
        />
      </div>
      <div className="pf-bar-score">{score}</div>
    </div>
  );
}

// ─── MAIN COMPONENT ──────────────────────────────────────────────────────────

export default function Pathfinder() {
  const [step, setStep] = useState(0);            // 0 intro, 1 situation, 2 pillars, 3 mindset, 4 results
  const [pillarIndex, setPillarIndex] = useState(0); // which pillar we're on (0-5)
  const [situationAnswers, setSituationAnswers] = useState({});
  const [pillarAnswers, setPillarAnswers] = useState({});
  const [mindsetAnswers, setMindsetAnswers] = useState({});
  const [results, setResults] = useState(null);
  const [emailDone, setEmailDone] = useState(false);
  const [email, setEmail] = useState("");
  const [showValidation, setShowValidation] = useState(false);
  const screenRef = useRef(null);

  const scrollTop = () => window.scrollTo({top:0,behavior:"smooth"});

  // Check if current section is complete enough to advance
  const situationComplete = situationQuestions.every((_,i) => situationAnswers[`s${i+1}`] != null);

  const currentPillar = PILLARS[pillarIndex];
  const pq = pillarQuestions[currentPillar];
  const pillarComplete = () => {
    for (let i=0;i<5;i++) {
      if (pillarAnswers[`${currentPillar}_likert_${i}`]==null) return false;
    }
    if (pillarAnswers[`${currentPillar}_sit`]==null) return false;
    return true;
  };

  const mindsetComplete = mindsetQuestions.every(q => mindsetAnswers[q.id] != null);

  const handlePillarNext = () => {
    if (!pillarComplete()) { setShowValidation(true); return; }
    setShowValidation(false);
    if (pillarIndex < PILLARS.length - 1) {
      setPillarIndex(pi => pi+1);
    } else {
      setStep(3);
    }
    scrollTop();
  };

  const handleFinish = () => {
    if (!mindsetComplete) { setShowValidation(true); return; }
    setShowValidation(false);
    const r = computeResults(pillarAnswers, mindsetAnswers);
    setResults(r);
    setStep(4);
    scrollTop();
  };

  const restart = () => {
    setStep(0); setPillarIndex(0);
    setSituationAnswers({}); setPillarAnswers({});
    setMindsetAnswers({}); setResults(null);
    setEmailDone(false); setEmail("");
    setShowValidation(false);
    scrollTop();
  };

  return (
    <div style={{
      background: "#faf8f4",
      color: "#1a1814",
      minHeight: "100vh",
      colorScheme: "light"
    }}>
      <style>{css}</style>

      {/* MASTHEAD */}
      <div className="pf-masthead">
        <Link to="/" className="pf-brand" style={{textDecoration: "none"}}>Failing<em>Upwards</em></Link>
        <div className="pf-brand-sub">Pathfinder Assessment</div>
      </div>

      {/* PROGRESS */}
      {step > 0 && <ProgressBar step={step} />}

      {/* ── STEP 0: INTRO ── */}
      {step === 0 && (
        <div className="pf-screen" key="intro">
          <div className="pf-intro-eyebrow">Pathfinder · Self-Assessment Tool</div>
          <h1 className="pf-intro-h1">Find Your<br /><em>Next Move.</em></h1>
          <p className="pf-intro-dek">
            This short assessment helps you understand where you are strong, where you may be stuck, and what skills will help you move forward with more clarity and confidence.
          </p>
          <div className="pf-intro-meta">
            <div className="pf-meta-item">
              <div className="pf-meta-num">~12</div>
              <div className="pf-meta-label">minutes</div>
            </div>
            <div className="pf-meta-item">
              <div className="pf-meta-num">42</div>
              <div className="pf-meta-label">questions</div>
            </div>
            <div className="pf-meta-item">
              <div className="pf-meta-num">6</div>
              <div className="pf-meta-label">pillar scores</div>
            </div>
            <div className="pf-meta-item">
              <div className="pf-meta-num">1</div>
              <div className="pf-meta-label">mode classification</div>
            </div>
          </div>
          <p style={{fontFamily:"var(--serif)",fontSize:"0.88rem",fontWeight:300,lineHeight:1.75,color:"var(--ink-faint)",marginBottom:"2rem",fontStyle:"italic"}}>
            There are no right answers. This is not a performance test. It is a diagnostic — designed to give you a clear, honest picture of where you are and where to focus next.
          </p>
          <button className="pf-btn-primary" onClick={() => { setStep(1); scrollTop(); }}>
            Start Pathfinder
          </button>
        </div>
      )}

      {/* ── STEP 1: SITUATION ── */}
      {step === 1 && (
        <div className="pf-screen" key="situation">
          <div className="pf-section-header">
            <div className="pf-section-eyebrow">Step 1 of 4</div>
            <h2 className="pf-section-h2">Your Current <em>Situation</em></h2>
            <p className="pf-section-sub">Three quick questions to establish context before we go deeper.</p>
          </div>
          {situationQuestions.map((q, i) => (
            <ChoiceQuestion
              key={q.id}
              text={q.text}
              options={q.options}
              qNum={i+1}
              value={situationAnswers[q.id]}
              onChange={v => setSituationAnswers(prev => ({...prev, [q.id]: v}))}
            />
          ))}
          <div className="pf-btn-row">
            <button className="pf-btn-ghost" onClick={() => { setStep(0); scrollTop(); }}>← Back</button>
            <div className="pf-btn-spacer"/>
            <button
              className="pf-btn-primary"
              onClick={() => {
                if (!situationComplete) { setShowValidation(true); return; }
                setShowValidation(false); setStep(2); scrollTop();
              }}
            >
              Continue →
            </button>
          </div>
          {showValidation && !situationComplete && (
            <p className="pf-validation-note">↑ Please answer all three questions before continuing.</p>
          )}
        </div>
      )}

      {/* ── STEP 2: PILLAR ASSESSMENT ── */}
      {step === 2 && (
        <div className="pf-screen" key={`pillar-${pillarIndex}`}>
          <div className="pf-section-header">
            <div className="pf-section-eyebrow">Step 2 of 4 · Pillar {pillarIndex+1} of {PILLARS.length}</div>
            <h2 className="pf-section-h2"><em>{currentPillar}</em></h2>
            <p className="pf-section-sub">Rate each statement honestly. There is no correct answer — just your honest position right now.</p>
          </div>

          <div className="pf-pillar-nav">
            <div className="pf-pillar-nav-label">Your progress through the six pillars</div>
            <div className="pf-pillar-nav-dots">
              {PILLARS.map((p, i) => (
                <div
                  key={p}
                  className={`pf-pillar-pip ${i < pillarIndex ? "done" : i === pillarIndex ? "active" : ""}`}
                />
              ))}
            </div>
            <div className="pf-pillar-nav-names">
              {PILLARS.map((p, i) => (
                <div
                  key={p}
                  className={`pf-pillar-pip-name ${i < pillarIndex ? "done" : i === pillarIndex ? "active" : ""}`}
                >
                  {p}
                </div>
              ))}
            </div>
          </div>

          {pq.likert.map((text, i) => (
            <LikertQuestion
              key={`${currentPillar}_${i}`}
              text={text}
              qNum={i+1}
              value={pillarAnswers[`${currentPillar}_likert_${i}`]}
              onChange={v => setPillarAnswers(prev => ({...prev, [`${currentPillar}_likert_${i}`]: v}))}
            />
          ))}

          <ChoiceQuestion
            text={pq.situational.text}
            options={pq.situational.options}
            qNum={6}
            value={pillarAnswers[`${currentPillar}_sit`]}
            onChange={v => setPillarAnswers(prev => ({...prev, [`${currentPillar}_sit`]: v+1}))}
          />

          <div className="pf-btn-row">
            <button className="pf-btn-ghost" onClick={() => {
              setShowValidation(false);
              if (pillarIndex > 0) setPillarIndex(pi=>pi-1);
              else setStep(1);
              scrollTop();
            }}>← Back</button>
            <div className="pf-btn-spacer"/>
            <button className="pf-btn-primary" onClick={handlePillarNext}>
              {pillarIndex < PILLARS.length-1 ? `Next Pillar →` : `Continue to Mindset →`}
            </button>
          </div>
          {showValidation && !pillarComplete() && (
            <p className="pf-validation-note">↑ Please respond to all questions before continuing.</p>
          )}
        </div>
      )}

      {/* ── STEP 3: MINDSET ── */}
      {step === 3 && (
        <div className="pf-screen" key="mindset">
          <div className="pf-section-header">
            <div className="pf-section-eyebrow">Step 3 of 4 · Final Section</div>
            <h2 className="pf-section-h2">Your Psychological <em>Readiness</em></h2>
            <p className="pf-section-sub">These questions assess your current emotional and psychological state. Honest answers here produce the most useful results.</p>
          </div>
          {mindsetQuestions.map((q, i) => (
            <LikertQuestion
              key={q.id}
              text={q.text}
              qNum={i+1}
              value={mindsetAnswers[q.id]}
              onChange={v => setMindsetAnswers(prev => ({...prev, [q.id]: v}))}
            />
          ))}
          <div className="pf-btn-row">
            <button className="pf-btn-ghost" onClick={() => { setPillarIndex(PILLARS.length-1); setStep(2); setShowValidation(false); scrollTop(); }}>← Back</button>
            <div className="pf-btn-spacer"/>
            <button className="pf-btn-primary" onClick={handleFinish}>
              View My Results →
            </button>
          </div>
          {showValidation && !mindsetComplete && (
            <p className="pf-validation-note">↑ Please respond to all statements before viewing results.</p>
          )}
        </div>
      )}

      {/* ── STEP 4: RESULTS ── */}
      {step === 4 && results && (
        <div className="pf-screen" key="results">

          {/* Mode classification */}
          <div className="pf-results-mode" data-mode={results.mode.split(" ").pop()}>
            <div className="pf-mode-eyebrow">Your Pathfinder Mode</div>
            <h2 className="pf-mode-title">
              {modes[results.mode].headline.split("Mode")[0]}
              <em>Mode.</em>
            </h2>
            <p className="pf-mode-desc">{modes[results.mode].desc}</p>
          </div>

          {/* Pillar scores */}
          <div className="pf-bars-section">
            <div className="pf-bars-heading">Your Six Pillar Scores</div>
            {PILLARS.map((p, i) => (
              <PillarBar
                key={p}
                pillar={p}
                score={results.scores[p]}
                isStrength={results.strengths.includes(p)}
                delay={i * 0.08}
              />
            ))}
            <p style={{fontFamily:"var(--sans)",fontSize:"0.65rem",fontWeight:400,color:"var(--ink-faint)",marginTop:"0.75rem",fontStyle:"italic"}}>
              Scores in red indicate your strongest pillars.
            </p>
          </div>

          {/* Strengths + Growth */}
          <div className="pf-two-col">
            <div className="pf-col-card">
              <div className="pf-col-card-title">Your Strongest Pillars</div>
              <div className="pf-tag-list">
                {results.strengths.map(s => (
                  <div className="pf-tag" key={s}>
                    <div className="pf-tag-dot" />
                    <span>{s} — {results.scores[s]}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="pf-col-card">
              <div className="pf-col-card-title">Primary Growth Areas</div>
              <div className="pf-tag-list">
                {results.growth.map(g => (
                  <div className="pf-tag" key={g}>
                    <div className="pf-tag-dot growth" />
                    <span>{g} — {results.scores[g]}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Interpretation */}
          <div style={{background:"var(--paper)",border:"1px solid var(--rule)",padding:"2rem",marginBottom:"3rem"}}>
            <div style={{fontFamily:"var(--sans)",fontSize:"0.6rem",fontWeight:600,letterSpacing:"0.2em",textTransform:"uppercase",color:"var(--ink-faint)",marginBottom:"1rem",paddingBottom:"0.75rem",borderBottom:"1px solid var(--rule-light)"}}>
              What This Suggests
            </div>
            <p style={{fontFamily:"var(--serif)",fontSize:"0.95rem",fontWeight:300,lineHeight:1.8,color:"var(--ink-soft)"}}>
              {results.mode === "Stabilizing" && "Focus on the basics: routine, small wins, and reducing cognitive load before adding complexity. The goal right now is not acceleration — it is recovery of steady ground. Your Community and Resilience pillars are the most important to tend first."}
              {results.mode === "Rebuilding" && `Your ${results.growth[0]} and ${results.growth[1]} pillars are where focused development will unlock the most movement. You have enough foundation to act — the work now is building a consistent small practice, not a grand plan.`}
              {results.mode === "Repositioning" && `Your ${results.strengths[0]} and ${results.strengths[1]} pillars are real assets you can build from. The challenge is translation — articulating what you know in terms that a new context can recognize and value. Positioning work is the highest-leverage activity for you right now.`}
              {results.mode === "Activating" && `You are close to the execution threshold. Your ${results.strengths[0]} and ${results.strengths[1]} scores suggest you have the capability. The work now is selecting the right target for that capability and making a first concrete move — not another plan.`}
              {results.mode === "Accelerating" && `At your level, the question is not whether you can build something — it is what deserves your focus. Breadth of capability is valuable but diffusion is the primary risk. One focused vehicle for the next 90 days will outperform five half-built ones.`}
            </p>
          </div>

          {/* Recommendations */}
          <div className="pf-recs">
            <div className="pf-recs-heading">Recommended Reading · Matched to Your Profile</div>
            {results.recs.map((rec, i) => (
              <div className="pf-rec-item" key={i}>
                <div className="pf-rec-pillar">{rec.pillar}</div>
                <div>
                  <div className="pf-rec-title">{rec.title}</div>
                  <div className="pf-rec-desc">{rec.desc}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Share card */}
          <div className="pf-share">
            <div className="pf-share-eyebrow">Share Your Result</div>
            <p className="pf-share-statement">
              "I took the Pathfinder assessment and I'm in {results.mode} Mode — my strongest pillars are {results.strengths[0]} and {results.strengths[1]}."
            </p>
            <div className="pf-share-btns">
              {["LinkedIn","X / Twitter","Email","Copy Link"].map(b => (
                <button key={b} className="pf-share-btn">{b}</button>
              ))}
            </div>
          </div>

          {/* Email capture */}
          {!emailDone ? (
            <div className="pf-email-capture">
              <h3 className="pf-email-heading">Track your <em>progress over time.</em></h3>
              <p className="pf-email-sub">Save your results and receive a reassessment reminder in 60 days.</p>
              <div className="pf-email-form">
                <input
                  className="pf-email-input"
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  onKeyDown={e => e.key==="Enter" && email.includes("@") && setEmailDone(true)}
                />
                <button className="pf-email-btn" onClick={() => email.includes("@") && setEmailDone(true)}>
                  Save Results
                </button>
              </div>
            </div>
          ) : (
            <div className="pf-email-capture">
              <p style={{fontFamily:"var(--bask)",fontSize:"1.1rem",fontStyle:"italic",fontWeight:400,color:"var(--ink-soft)"}}>
                Your results are saved. We'll check in with you in 60 days.
              </p>
            </div>
          )}

          <div className="pf-btn-row" style={{borderTop:"none",marginTop:"2rem"}}>
            <div className="pf-btn-spacer"/>
            <button className="pf-btn-ghost" onClick={restart}>Retake Assessment</button>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <div className="pf-footer">
        <p className="pf-footer-text">
          <Link to="/">Failing Upwards</Link> · Pathfinder is free to use · Results are private and not shared
        </p>
      </div>
    </div>
  );
}
