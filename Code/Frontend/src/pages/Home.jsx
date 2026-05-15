import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&family=Source+Serif+4:ital,opsz,wght@0,8..60,300;0,8..60,400;0,8..60,600;0,8..60,700;1,8..60,300;1,8..60,400;1,8..60,600&family=Inter:wght@300;400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --ink:        #1a1814;
    --ink-soft:   #3d3a35;
    --ink-faint:  #6b6760;
    --rule:       #d4cfc8;
    --rule-light: #e8e3dc;
    --ground:     #faf8f4;
    --paper:      #ffffff;
    --red:        #c0392b;
    --red-dark:   #9b2d22;
    --warm-mid:   #f2ede6;

    --serif:  'Source Serif 4', 'Georgia', serif;
    --bask:   'Libre Baskerville', 'Georgia', serif;
    --sans:   'Inter', system-ui, sans-serif;

    --col: 680px;
    --wide: 1120px;
    --pad: clamp(1.25rem, 4vw, 2.5rem);
  }

  html { scroll-behavior: smooth; }
  body {
    font-family: var(--sans);
    background: var(--ground);
    color: var(--ink);
    -webkit-font-smoothing: antialiased;
  }

  /* ── MASTHEAD ── */
  .masthead-top {
    border-bottom: 1px solid var(--rule);
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.6rem var(--pad);
    background: var(--paper);
  }
  .masthead-date {
    font-family: var(--sans);
    font-size: 0.68rem;
    font-weight: 400;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--ink-faint);
  }
  .masthead-tagline {
    font-family: var(--sans);
    font-size: 0.68rem;
    font-weight: 400;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--ink-faint);
    text-align: right;
  }

  .masthead-logo-row {
    background:
      linear-gradient(rgba(250, 248, 244, 0.16), rgba(250, 248, 244, 0.38)),
      url("/masthead-bg.png") center 64% / cover no-repeat;
    text-align: center;
    padding: 3.35rem var(--pad) 2.6rem;
    border-bottom: 3px solid var(--ink);
    position: relative;
    overflow: hidden;
  }
  .masthead-logo-row .logo-eyebrow,
  .masthead-logo-row .logo-main,
  .masthead-logo-row .logo-rule {
    position: relative;
    z-index: 1;
  }
  .masthead-logo-row .logo-main {
    text-shadow: 0 1px 16px rgba(250, 248, 244, 0.9), 0 0 2px rgba(250, 248, 244, 0.9);
  }
  .logo-eyebrow {
    font-family: var(--sans);
    font-size: 0.65rem;
    font-weight: 500;
    letter-spacing: 0.22em;
    text-transform: uppercase;
    color: var(--ink-faint);
    margin-bottom: 0.6rem;
  }
  .logo-main {
    font-family: var(--bask);
    font-size: clamp(2.4rem, 6vw, 4.5rem);
    font-weight: 700;
    letter-spacing: -0.025em;
    color: var(--ink);
    line-height: 1;
    display: block;
  }
  .logo-main span {
    font-style: italic;
    font-weight: 400;
  }
  .logo-rule {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 1rem;
    margin-top: 1.1rem;
  }
  .logo-rule-line { flex: 1; max-width: 120px; height: 1px; background: var(--rule); }
  .logo-rule-diamond {
    width: 5px; height: 5px;
    background: var(--red);
    transform: rotate(45deg);
  }

  .nav-bar {
    background: var(--paper);
    border-bottom: 1px solid var(--rule);
    position: sticky;
    top: 0;
    z-index: 100;
  }
  .nav-inner {
    max-width: var(--wide);
    margin: 0 auto;
    padding: 0 var(--pad);
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 44px;
  }
  .nav-sections {
    display: flex;
    gap: 0;
    list-style: none;
    height: 100%;
  }
  .nav-sections li {
    height: 100%;
    display: flex;
    align-items: center;
  }
  .nav-sections a {
    font-family: var(--sans);
    font-size: 0.72rem;
    font-weight: 500;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--ink-soft);
    text-decoration: none;
    padding: 0 1rem;
    height: 100%;
    display: flex;
    align-items: center;
    border-bottom: 2px solid transparent;
    transition: color 0.15s, border-color 0.15s;
  }
  .nav-sections a:hover { color: var(--ink); border-color: var(--red); }
  .nav-sections a.active { color: var(--red); border-color: var(--red); }
  .nav-right {
    display: flex;
    align-items: center;
    gap: 1rem;
  }
  .nav-subscribe {
    font-family: var(--sans);
    font-size: 0.7rem;
    font-weight: 500;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--paper);
    background: var(--red);
    border: none;
    padding: 0.45rem 1.1rem;
    cursor: pointer;
    transition: background 0.15s;
  }
  .nav-subscribe:hover { background: var(--red-dark); }
  .nav-login {
    font-family: var(--sans);
    font-size: 0.7rem;
    font-weight: 400;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--ink-faint);
    background: none;
    border: none;
    cursor: pointer;
    transition: color 0.15s;
  }
  .nav-login:hover { color: var(--ink); }

  /* ── HERO SPREAD ── */
  .hero-spread {
    background: var(--paper);
    border-bottom: 1px solid var(--rule);
    padding: 0;
  }
  .hero-inner {
    max-width: var(--wide);
    margin: 0 auto;
    display: grid;
    grid-template-columns: 1fr 340px;
    border-right: 1px solid var(--rule);
  }
  .hero-main {
    padding: 3rem var(--pad) 3rem 3rem;
    border-right: 1px solid var(--rule);
  }
  .hero-kicker {
    font-family: var(--sans);
    font-size: 0.65rem;
    font-weight: 500;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--red);
    margin-bottom: 1rem;
    display: flex;
    align-items: center;
    gap: 0.6rem;
  }
  .hero-kicker::before {
    content: '';
    display: block;
    width: 1.75rem;
    height: 1px;
    background: var(--red);
  }
  .hero-headline {
    font-family: var(--bask);
    font-size: clamp(2rem, 4.5vw, 3.5rem);
    font-weight: 700;
    line-height: 1.1;
    letter-spacing: -0.025em;
    color: var(--ink);
    margin-bottom: 1.25rem;
    max-width: 18ch;
  }
  .hero-headline em {
    font-style: italic;
    font-weight: 400;
  }
  .hero-dek {
    font-family: var(--serif);
    font-size: 1.15rem;
    font-weight: 300;
    font-style: italic;
    line-height: 1.65;
    color: var(--ink-soft);
    max-width: 52ch;
    margin-bottom: 2rem;
    border-left: 2px solid var(--red);
    padding-left: 1.25rem;
  }
  .hero-byline {
    font-family: var(--sans);
    font-size: 0.72rem;
    font-weight: 400;
    letter-spacing: 0.04em;
    color: var(--ink-faint);
    display: flex;
    align-items: center;
    gap: 1rem;
  }
  .hero-byline strong { color: var(--ink-soft); font-weight: 500; }
  .hero-byline-sep { color: var(--rule); }

  .hero-sidebar {
    padding: 2.5rem 2rem;
    display: flex;
    flex-direction: column;
    gap: 0;
  }
  .sidebar-item {
    padding: 1.5rem 0;
    border-bottom: 1px solid var(--rule-light);
    cursor: pointer;
  }
  .sidebar-item:first-child { padding-top: 0; }
  .sidebar-item:last-child { border-bottom: none; }
  .sidebar-item:hover .sidebar-title { color: var(--red); }
  .sidebar-kicker {
    font-family: var(--sans);
    font-size: 0.6rem;
    font-weight: 500;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--ink-faint);
    margin-bottom: 0.5rem;
  }
  .sidebar-title {
    font-family: var(--bask);
    font-size: 0.95rem;
    font-weight: 700;
    line-height: 1.3;
    color: var(--ink);
    margin-bottom: 0.4rem;
    transition: color 0.15s;
  }
  .sidebar-meta {
    font-family: var(--sans);
    font-size: 0.65rem;
    color: var(--ink-faint);
    letter-spacing: 0.04em;
  }

  /* ── SECTION LABEL ── */
  .section-header {
    max-width: var(--wide);
    margin: 0 auto;
    padding: 2.5rem var(--pad) 0;
    display: flex;
    align-items: center;
    gap: 1rem;
  }
  .section-title {
    font-family: var(--sans);
    font-size: 0.65rem;
    font-weight: 600;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--ink-faint);
    white-space: nowrap;
  }
  .section-rule { flex: 1; height: 1px; background: var(--rule); }

  /* ── ARTICLE GRID ── */
  .article-grid {
    max-width: var(--wide);
    margin: 0 auto;
    padding: 1.5rem var(--pad) 3rem;
    display: grid;
    grid-template-columns: repeat(12, 1fr);
    gap: 0;
    background: var(--paper);
    border: 1px solid var(--rule);
    border-top: none;
  }
  /* First card: spans 8 cols, 2 rows */
  .card {
    padding: 2rem 1.75rem;
    border-right: 1px solid var(--rule-light);
    border-bottom: 1px solid var(--rule-light);
    cursor: pointer;
    transition: background 0.15s;
  }
  .card:hover { background: var(--warm-mid); }
  .card:hover .card-title { color: var(--red); }
  .card.span-8 { grid-column: span 8; }
  .card.span-4 { grid-column: span 4; border-right: none; }
  .card.span-6 { grid-column: span 6; }
  .card.span-6:last-child { border-right: none; }
  .card.no-border-bottom { border-bottom: none; }
  .card.no-border-right { border-right: none; }

  .card-kicker {
    font-family: var(--sans);
    font-size: 0.6rem;
    font-weight: 500;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--red);
    margin-bottom: 0.65rem;
  }
  .card-title {
    font-family: var(--bask);
    font-weight: 700;
    line-height: 1.2;
    color: var(--ink);
    margin-bottom: 0.65rem;
    transition: color 0.15s;
  }
  .card.span-8 .card-title { font-size: clamp(1.35rem, 2.5vw, 1.85rem); letter-spacing: -0.02em; }
  .card.span-4 .card-title { font-size: 1rem; }
  .card.span-6 .card-title { font-size: 1.05rem; }
  .card-dek {
    font-family: var(--serif);
    font-size: 0.92rem;
    font-weight: 300;
    line-height: 1.7;
    color: var(--ink-soft);
    margin-bottom: 1rem;
  }
  .card.span-4 .card-dek,
  .card.span-6 .card-dek { font-size: 0.85rem; }
  .card-meta {
    font-family: var(--sans);
    font-size: 0.62rem;
    letter-spacing: 0.05em;
    color: var(--ink-faint);
    display: flex;
    gap: 0.75rem;
    align-items: center;
  }
  .card-meta-sep { color: var(--rule); }

  /* ── PILLARS ── */
  .pillars-section {
    background: var(--ink);
    padding: 4rem var(--pad);
  }
  .pillars-inner {
    max-width: var(--wide);
    margin: 0 auto;
  }
  .pillars-header-row {
    display: grid;
    grid-template-columns: 280px 1fr;
    gap: 3rem;
    align-items: end;
    padding-bottom: 2.5rem;
    border-bottom: 1px solid rgba(255,255,255,0.12);
    margin-bottom: 2.5rem;
  }
  .pillars-heading {
    font-family: var(--bask);
    font-size: clamp(1.75rem, 3vw, 2.5rem);
    font-weight: 700;
    line-height: 1.1;
    color: var(--ground);
  }
  .pillars-heading em { font-style: italic; font-weight: 400; }
  .pillars-intro {
    font-family: var(--serif);
    font-size: 0.95rem;
    font-weight: 300;
    line-height: 1.75;
    color: rgba(250,248,244,0.55);
    max-width: 60ch;
  }
  .pillars-grid {
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    gap: 0;
    border-left: 1px solid rgba(255,255,255,0.08);
  }
  .pillar {
    padding: 1.75rem 1.5rem;
    border-right: 1px solid rgba(255,255,255,0.08);
    border-bottom: none;
  }
  .pillar-num {
    font-family: var(--sans);
    font-size: 0.6rem;
    font-weight: 500;
    letter-spacing: 0.18em;
    color: var(--red);
    margin-bottom: 1rem;
    display: block;
  }
  .pillar-name {
    font-family: var(--bask);
    font-size: 1.05rem;
    font-weight: 700;
    color: var(--ground);
    margin-bottom: 0.6rem;
    line-height: 1.2;
  }
  .pillar-desc {
    font-family: var(--sans);
    font-size: 0.75rem;
    font-weight: 300;
    line-height: 1.65;
    color: rgba(250,248,244,0.45);
  }

  /* ── MANIFESTO PULL ── */
  .manifesto-band {
    background: var(--paper);
    border-top: 1px solid var(--rule);
    border-bottom: 1px solid var(--rule);
    padding: 5rem var(--pad);
  }
  .manifesto-inner {
    max-width: 760px;
    margin: 0 auto;
    text-align: center;
  }
  .manifesto-overline {
    font-family: var(--sans);
    font-size: 0.62rem;
    font-weight: 500;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--red);
    margin-bottom: 2rem;
  }
  .manifesto-pullquote {
    font-family: var(--bask);
    font-size: clamp(1.6rem, 3.5vw, 2.6rem);
    font-weight: 400;
    font-style: italic;
    line-height: 1.35;
    color: var(--ink);
    margin-bottom: 2rem;
  }
  .manifesto-attr {
    font-family: var(--sans);
    font-size: 0.7rem;
    font-weight: 400;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--ink-faint);
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 1rem;
  }
  .manifesto-attr::before,
  .manifesto-attr::after {
    content: '';
    display: block;
    width: 2rem;
    height: 1px;
    background: var(--rule);
  }
  .manifesto-tenets {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 0;
    margin-top: 4rem;
    border: 1px solid var(--rule);
    text-align: left;
  }
  .tenet {
    padding: 2rem;
    border-right: 1px solid var(--rule);
    border-bottom: 1px solid var(--rule);
  }
  .tenet:nth-child(even) { border-right: none; }
  .tenet:nth-child(3), .tenet:nth-child(4) { border-bottom: none; }
  .tenet-num {
    font-family: var(--bask);
    font-size: 1.5rem;
    font-style: italic;
    color: var(--rule);
    display: block;
    margin-bottom: 0.75rem;
    line-height: 1;
  }
  .tenet-text {
    font-family: var(--serif);
    font-size: 0.95rem;
    font-weight: 400;
    line-height: 1.7;
    color: var(--ink-soft);
  }
  .tenet-text strong { color: var(--ink); font-weight: 600; }

  /* ── COMMUNITY SECTION ── */
  .community-section {
    padding: 0 var(--pad) 4rem;
    max-width: var(--wide);
    margin: 0 auto;
  }
  .community-grid {
    display: grid;
    grid-template-columns: 1fr 380px;
    gap: 0;
    background: var(--paper);
    border: 1px solid var(--rule);
  }
  .community-left {
    padding: 3rem;
    border-right: 1px solid var(--rule);
  }
  .community-label {
    font-family: var(--sans);
    font-size: 0.62rem;
    font-weight: 600;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--red);
    margin-bottom: 1.25rem;
  }
  .community-heading {
    font-family: var(--bask);
    font-size: clamp(1.5rem, 2.8vw, 2.2rem);
    font-weight: 700;
    line-height: 1.15;
    letter-spacing: -0.02em;
    color: var(--ink);
    margin-bottom: 1.25rem;
  }
  .community-heading em { font-style: italic; font-weight: 400; }
  .community-body {
    font-family: var(--serif);
    font-size: 0.95rem;
    font-weight: 300;
    line-height: 1.8;
    color: var(--ink-soft);
    max-width: 52ch;
    margin-bottom: 2.5rem;
  }
  .tier-table { width: 100%; border-collapse: collapse; }
  .tier-row { border-bottom: 1px solid var(--rule-light); }
  .tier-row:last-child { border-bottom: none; }
  .tier-row td { padding: 1rem 0; vertical-align: top; }
  .tier-level {
    font-family: var(--sans);
    font-size: 0.6rem;
    font-weight: 600;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--ink-faint);
    width: 100px;
    padding-top: 0.15rem;
  }
  .tier-level.red { color: var(--red); }
  .tier-name-cell {
    font-family: var(--bask);
    font-size: 0.95rem;
    font-weight: 700;
    color: var(--ink);
    margin-bottom: 0.2rem;
  }
  .tier-desc-cell {
    font-family: var(--sans);
    font-size: 0.75rem;
    font-weight: 300;
    line-height: 1.55;
    color: var(--ink-faint);
  }

  .community-right { padding: 2.5rem 2rem; }
  .win-board-title {
    font-family: var(--sans);
    font-size: 0.62rem;
    font-weight: 600;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--ink-faint);
    margin-bottom: 1.5rem;
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }
  .win-pulse {
    width: 6px; height: 6px;
    border-radius: 50%;
    background: #2e7d52;
    animation: blink 2s infinite;
  }
  .win-list { list-style: none; }
  .win-entry {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    padding: 0.9rem 0;
    border-bottom: 1px solid var(--rule-light);
  }
  .win-entry:last-child { border-bottom: none; }
  .win-entry-left { }
  .win-handle {
    font-family: var(--sans);
    font-size: 0.78rem;
    font-weight: 500;
    color: var(--ink);
    margin-bottom: 0.15rem;
  }
  .win-detail-text {
    font-family: var(--sans);
    font-size: 0.68rem;
    font-weight: 300;
    color: var(--ink-faint);
  }
  .win-figure {
    font-family: var(--bask);
    font-size: 1rem;
    font-weight: 700;
    color: var(--ink);
    text-align: right;
    white-space: nowrap;
  }
  .win-period {
    font-family: var(--sans);
    font-size: 0.62rem;
    color: var(--ink-faint);
    text-align: right;
  }
  .win-total-row {
    margin-top: 1.5rem;
    padding-top: 1.5rem;
    border-top: 2px solid var(--ink);
    display: flex;
    justify-content: space-between;
    align-items: baseline;
  }
  .win-total-label {
    font-family: var(--sans);
    font-size: 0.62rem;
    font-weight: 500;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--ink-faint);
  }
  .win-total-figure {
    font-family: var(--bask);
    font-size: 1.4rem;
    font-weight: 700;
    color: var(--ink);
  }

  /* ── AI SECTION ── */
  .ai-band {
    background: var(--warm-mid);
    border-top: 1px solid var(--rule);
    border-bottom: 1px solid var(--rule);
    padding: 5rem var(--pad);
  }
  .ai-inner {
    max-width: var(--wide);
    margin: 0 auto;
    display: grid;
    grid-template-columns: 380px 1fr;
    gap: 5rem;
    align-items: start;
  }
  .ai-label {
    font-family: var(--sans);
    font-size: 0.62rem;
    font-weight: 600;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--red);
    margin-bottom: 1.25rem;
  }
  .ai-heading {
    font-family: var(--bask);
    font-size: clamp(1.6rem, 2.8vw, 2.4rem);
    font-weight: 700;
    line-height: 1.12;
    letter-spacing: -0.02em;
    color: var(--ink);
    margin-bottom: 1.25rem;
  }
  .ai-heading em { font-style: italic; font-weight: 400; }
  .ai-body {
    font-family: var(--serif);
    font-size: 0.95rem;
    font-weight: 300;
    line-height: 1.8;
    color: var(--ink-soft);
  }
  .ai-features-col {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0;
    border: 1px solid var(--rule);
    background: var(--paper);
  }
  .ai-feature {
    padding: 2rem;
    border-right: 1px solid var(--rule);
    border-bottom: 1px solid var(--rule);
  }
  .ai-feature:nth-child(even) { border-right: none; }
  .ai-feature:nth-child(3), .ai-feature:nth-child(4) { border-bottom: none; }
  .ai-feature-num {
    font-family: var(--bask);
    font-size: 1.75rem;
    font-style: italic;
    font-weight: 400;
    color: var(--rule);
    display: block;
    line-height: 1;
    margin-bottom: 0.75rem;
  }
  .ai-feature-title {
    font-family: var(--bask);
    font-size: 0.95rem;
    font-weight: 700;
    color: var(--ink);
    margin-bottom: 0.4rem;
  }
  .ai-feature-body {
    font-family: var(--sans);
    font-size: 0.75rem;
    font-weight: 300;
    line-height: 1.6;
    color: var(--ink-faint);
  }

  /* ── PATHFINDER CTA BAND ── */
  .pf-cta-band {
    background: var(--paper);
    border-top: 1px solid var(--rule);
    border-bottom: 1px solid var(--rule);
    padding: 5rem var(--pad);
  }
  .pf-cta-inner {
    max-width: var(--wide);
    margin: 0 auto;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 4rem;
    align-items: center;
  }
  .pf-cta-eyebrow {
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
  .pf-cta-eyebrow::before {
    content: '';
    display: block;
    width: 1.5rem;
    height: 1px;
    background: var(--red);
  }
  .pf-cta-heading {
    font-family: var(--bask);
    font-size: clamp(1.75rem, 3.5vw, 2.6rem);
    font-weight: 700;
    line-height: 1.12;
    letter-spacing: -0.02em;
    color: var(--ink);
    margin-bottom: 1.25rem;
  }
  .pf-cta-heading em { font-style: italic; font-weight: 400; }
  .pf-cta-dek {
    font-family: var(--serif);
    font-size: 1rem;
    font-weight: 300;
    line-height: 1.8;
    color: var(--ink-soft);
    max-width: 50ch;
    margin-bottom: 2rem;
  }
  .pf-cta-btn {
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
    text-decoration: none;
  }
  .pf-cta-btn:hover { background: var(--red); }
  .pf-cta-meta {
    margin-top: 1.25rem;
    font-family: var(--sans);
    font-size: 0.7rem;
    color: var(--ink-faint);
    letter-spacing: 0.04em;
  }
  .pf-cta-stat-row {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 0;
    border: 1px solid var(--rule);
    background: var(--paper);
    margin-bottom: 1.25rem;
  }
  .pf-cta-stat {
    padding: 1.5rem 1rem;
    border-right: 1px solid var(--rule);
    border-bottom: 1px solid var(--rule);
    text-align: center;
  }
  .pf-cta-stat:nth-child(even) { border-right: none; }
  .pf-cta-stat:nth-child(3), .pf-cta-stat:nth-child(4) { border-bottom: none; }
  .pf-cta-stat-num {
    font-family: var(--bask);
    font-size: 1.6rem;
    font-weight: 700;
    color: var(--ink);
    line-height: 1;
    margin-bottom: 0.35rem;
  }
  .pf-cta-stat-label {
    font-family: var(--sans);
    font-size: 0.6rem;
    font-weight: 500;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--ink-faint);
  }
  .pf-cta-pillars-card {
    background: var(--warm-mid);
    border: 1px solid var(--rule);
    padding: 1.5rem;
  }
  .pf-cta-pillars-label {
    font-family: var(--sans);
    font-size: 0.6rem;
    font-weight: 600;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--ink-faint);
    margin-bottom: 0.65rem;
  }
  .pf-cta-pillars-text {
    font-family: var(--serif);
    font-size: 0.85rem;
    font-weight: 300;
    font-style: italic;
    line-height: 1.6;
    color: var(--ink-soft);
  }

  @media (max-width: 900px) {
    .pf-cta-inner { grid-template-columns: 1fr; gap: 2.5rem; }
  }

  /* ── SUBSCRIBE BAND ── */
  .subscribe-band {
    background: var(--paper);
    border-bottom: 3px solid var(--ink);
    padding: 5rem var(--pad);
    text-align: center;
  }
  .subscribe-inner { max-width: 520px; margin: 0 auto; }
  .subscribe-eyebrow {
    font-family: var(--sans);
    font-size: 0.62rem;
    font-weight: 500;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--ink-faint);
    margin-bottom: 1rem;
  }
  .subscribe-heading {
    font-family: var(--bask);
    font-size: clamp(1.75rem, 3.5vw, 2.5rem);
    font-weight: 700;
    line-height: 1.15;
    color: var(--ink);
    margin-bottom: 0.85rem;
  }
  .subscribe-heading em { font-style: italic; font-weight: 400; }
  .subscribe-dek {
    font-family: var(--serif);
    font-size: 0.95rem;
    font-weight: 300;
    font-style: italic;
    line-height: 1.7;
    color: var(--ink-soft);
    margin-bottom: 2rem;
  }
  .subscribe-form {
    display: flex;
    max-width: 420px;
    margin: 0 auto 0.75rem;
    border: 1px solid var(--ink);
  }
  .subscribe-input {
    flex: 1;
    background: transparent;
    border: none;
    color: var(--ink);
    font-family: var(--sans);
    font-size: 0.85rem;
    padding: 0.85rem 1rem;
    outline: none;
  }
  .subscribe-input::placeholder { color: var(--ink-faint); }
  .subscribe-btn {
    background: var(--ink);
    border: none;
    color: var(--ground);
    font-family: var(--sans);
    font-size: 0.68rem;
    font-weight: 500;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    padding: 0.85rem 1.5rem;
    cursor: pointer;
    transition: background 0.15s;
    white-space: nowrap;
  }
  .subscribe-btn:hover { background: var(--red); }
  .subscribe-note {
    font-family: var(--sans);
    font-size: 0.62rem;
    letter-spacing: 0.05em;
    color: var(--ink-faint);
  }

  /* ── FOOTER ── */
  .footer {
    background: var(--ink);
    padding: 3rem var(--pad);
  }
  .footer-inner {
    max-width: var(--wide);
    margin: 0 auto;
    display: grid;
    grid-template-columns: 200px 1fr auto;
    gap: 3rem;
    align-items: start;
  }
  .footer-brand { }
  .footer-logo {
    font-family: var(--bask);
    font-size: 1.15rem;
    font-weight: 700;
    color: var(--ground);
    display: block;
    margin-bottom: 0.5rem;
  }
  .footer-logo em { font-style: italic; font-weight: 400; }
  .footer-tagline {
    font-family: var(--sans);
    font-size: 0.68rem;
    font-weight: 300;
    line-height: 1.6;
    color: rgba(250,248,244,0.4);
  }
  .footer-links-col { }
  .footer-links-heading {
    font-family: var(--sans);
    font-size: 0.6rem;
    font-weight: 600;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: rgba(250,248,244,0.35);
    margin-bottom: 1rem;
  }
  .footer-links {
    list-style: none;
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem 2rem;
  }
  .footer-links a {
    font-family: var(--sans);
    font-size: 0.75rem;
    font-weight: 300;
    color: rgba(250,248,244,0.55);
    text-decoration: none;
    transition: color 0.15s;
  }
  .footer-links a:hover { color: var(--ground); }
  .footer-copy {
    font-family: var(--sans);
    font-size: 0.62rem;
    letter-spacing: 0.05em;
    color: rgba(250,248,244,0.25);
    text-align: right;
    align-self: end;
  }

  @keyframes blink {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.25; }
  }

  /* ── RESPONSIVE ── */
  @media (max-width: 900px) {
    .hero-inner { grid-template-columns: 1fr; }
    .hero-sidebar { display: none; }
    .hero-main { padding: 2.5rem 1.5rem; }
    .article-grid { display: flex; flex-direction: column; }
    .card { border-right: none; }
    .pillars-header-row { grid-template-columns: 1fr; }
    .pillars-grid { grid-template-columns: repeat(2, 1fr); }
    .manifesto-tenets { grid-template-columns: 1fr; }
    .tenet { border-right: none; }
    .tenet:nth-child(3) { border-bottom: 1px solid var(--rule); }
    .community-grid { grid-template-columns: 1fr; }
    .community-left { border-right: none; border-bottom: 1px solid var(--rule); }
    .ai-inner { grid-template-columns: 1fr; gap: 2.5rem; }
    .footer-inner { grid-template-columns: 1fr; gap: 2rem; }
    .footer-copy { text-align: left; }
  }
`;

const today = new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });

const sidebarItems = [
  { kicker: "Analysis", title: "Why Experienced Professionals Are the Quiet Winners of the AI Economy", meta: "8 min read" },
  { kicker: "Case Study", title: "The Five-Sentence Email That Booked a First Consulting Client", meta: "4 min read" },
  { kicker: "AI Toolkit", title: "How a Former HR Director Built a $3k/Month Offer in 90 Days", meta: "7 min read" },
];

const cards = [
  {
    span: "span-8",
    kicker: "Resilience",
    title: "What the Hype Merchants Won't Tell You About Starting Over at 45",
    dek: "The professionals who rebuild most effectively aren't the ones who move fastest. They're the ones who know how to read the room — because they've been in many rooms before.",
    meta: ["Mindset", "11 min read"]
  },
  {
    span: "span-4",
    kicker: "Leadership",
    title: "Authority Without a Title: How Informal Leaders Create Outsized Opportunities",
    dek: "The organizational chart is a map of the past. Here's how to navigate the territory.",
    meta: ["Career", "6 min read"]
  },
  {
    span: "span-6",
    kicker: "Communication",
    title: "Clear Writers Don't Just Sound Better — They Get More",
    dek: "Writing is not a soft skill. It is leverage. And it compounds in ways that almost nothing else does.",
    meta: ["Craft", "5 min read"]
  },
  {
    span: "span-6",
    kicker: "AI Leverage",
    title: "Practical AI for People Who Do Not Want to Become Engineers",
    dek: "The tools that matter most in the next three years are not the ones that replace you. They're the ones that multiply you.",
    meta: ["Toolkit", "9 min read"]
  },
];

const pillars = [
  { num: "I", name: "Resilience", desc: "Setbacks as data. The compounding case for staying in the game." },
  { num: "II", name: "Leadership", desc: "Authority without a title. Informal influence as career engine." },
  { num: "III", name: "Communication", desc: "Clarity as leverage. Why writers and speakers capture more value." },
  { num: "IV", name: "Adaptability", desc: "Repositioning existing skills for a market that just shifted." },
  { num: "V", name: "AI Leverage", desc: "Orchestration, not engineering. Anyone can learn this." },
  { num: "VI", name: "Community", desc: "The next decade's opportunities live in the right conversations." },
];

const tenets = [
  { num: "I.", text: <>We are not building unicorn companies. We are building <strong>optionality.</strong></> },
  { num: "II.", text: <><strong>Consistency</strong> beats intensity. The research is unambiguous.</> },
  { num: "III.", text: <>Your accumulated knowledge is not a liability. <strong>It is the product.</strong></> },
  { num: "IV.", text: <>Success does not require extreme hustle. It requires <strong>intelligent persistence.</strong></> },
];

const tiers = [
  { level: "Entry", name: "Bench Warmer", desc: "Finding direction. Free access to all content and community." },
  { level: "Active", name: "In the Game", desc: "First action taken. Peer groups, accountability, office hours access." },
  { level: "Proven", name: "The Builder", desc: "Consistent revenue. Eligible to host community office hours." },
  { level: "Mentor", name: "The Architect", desc: "From lost to leading. Named mentor. Permanent profile on the platform.", red: true },
];

const wins = [
  { handle: "@marshall_c", detail: "Consulting · Healthcare ops", amount: "$1,200", when: "Apr 2026" },
  { handle: "@deb_reinvents", detail: "AI reports · Finance niche", amount: "$2,400", when: "Mar 2026" },
  { handle: "@t_guerrero", detail: "Fractional COO · 2 clients", amount: "$4,800", when: "Mar 2026" },
  { handle: "@k_simmons_w", detail: "Newsletter + affiliate", amount: "$890", when: "Apr 2026" },
];

const aiFeatures = [
  { num: "1.", title: "Prototype Faster", body: "A half-formed idea to a testable offer in a weekend, not a quarter." },
  { num: "2.", title: "Validate Cheaply", body: "Know if an idea has legs before spending a dollar or a month on it." },
  { num: "3.", title: "Produce Consistently", body: "Content, proposals, frameworks — output that once required a team." },
  { num: "4.", title: "Automate the Repeatable", body: "Free the hours you'd spend on work that genuinely doesn't need you." },
];

export default function FailingUpwardsV2() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  return (
    <>
      <style>{css}</style>

      {/* MASTHEAD */}
      <div className="masthead-top">
        <span className="masthead-date">{today}</span>
        <span className="masthead-tagline">Independent · Free to read · Community-supported</span>
      </div>

      <div className="masthead-logo-row">
        <div className="logo-eyebrow">A publication for professionals in reinvention</div>
        <span className="logo-main">Failing<span>Upwards</span></span>
        <div className="logo-rule">
          <div className="logo-rule-line" />
          <div className="logo-rule-diamond" />
          <div className="logo-rule-line" />
        </div>
      </div>

      <div className="nav-bar">
        <div className="nav-inner">
          <ul className="nav-sections">
            <li><Link to="/pathfinder" className="active">Pathfinder</Link></li>
            <li><a href="#pillars">Pillars</a></li>
            <li><a href="#ai">AI Toolkit</a></li>
            <li><a href="#community">Community</a></li>
            <li><Link to="/scenarios">Scenarios</Link></li>
            <li><Link to="/about">About</Link></li>
          </ul>
          <div className="nav-right">
            <button className="nav-login">Sign in</button>
            <button className="nav-subscribe">Subscribe Free</button>
          </div>
        </div>
      </div>

      {/* HERO SPREAD */}
      <div className="hero-spread">
        <div className="hero-inner">
          <div className="hero-main">
            <div className="hero-kicker">Cover Essay · April 2026</div>
            <h1 className="hero-headline">
              You Are Not Behind.<br />You Are <em>Early</em><br />in a New Cycle.
            </h1>
            <p className="hero-dek">
              The professionals who will thrive in the next decade aren't the ones who coded first. They're the ones who understood that accumulated experience is a currency AI cannot replicate — and that failure, read correctly, is a form of compound interest.
            </p>
            <div className="hero-byline">
              <strong>The Editors</strong>
              <span className="hero-byline-sep">·</span>
              11 min read
              <span className="hero-byline-sep">·</span>
              Resilience
            </div>
            <div style={{marginTop: "2rem", display: "flex", gap: "0.75rem", flexWrap: "wrap"}}>
              <Link to="/pathfinder" className="pf-cta-btn">Take the Pathfinder →</Link>
              <Link to="/scenarios" className="pf-cta-btn" style={{background: "transparent", color: "var(--ink)", border: "1px solid var(--ink)"}}>Browse Scenarios</Link>
            </div>
          </div>
          <div className="hero-sidebar">
            {sidebarItems.map((item, i) => (
              <div className="sidebar-item" key={i}>
                <div className="sidebar-kicker">{item.kicker}</div>
                <div className="sidebar-title">{item.title}</div>
                <div className="sidebar-meta">{item.meta}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ARTICLE GRID */}
      <div className="section-header">
        <span className="section-title">From this issue</span>
        <div className="section-rule" />
      </div>

      <div style={{ maxWidth: "var(--wide)", margin: "0 auto", padding: "0 var(--pad)" }}>
        <div className="article-grid">
          {cards.map((c, i) => (
            <div
              key={i}
              className={`card ${c.span} ${i >= cards.length - 2 ? "no-border-bottom" : ""}`}
            >
              <div className="card-kicker">{c.kicker}</div>
              <h2 className="card-title">{c.title}</h2>
              <p className="card-dek">{c.dek}</p>
              <div className="card-meta">
                {c.meta[0]}
                <span className="card-meta-sep">·</span>
                {c.meta[1]}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* PILLARS */}
      <div className="pillars-section" id="pillars">
        <div className="pillars-inner">
          <div className="pillars-header-row">
            <h2 className="pillars-heading">Six pillars.<br /><em>One direction.</em></h2>
            <p className="pillars-intro">Every piece of writing on this platform connects back to a single premise: that thoughtful, experienced people — given the right frameworks and community — can build a life they designed on purpose.</p>
          </div>
          <div className="pillars-grid">
            {pillars.map((p, i) => (
              <div className="pillar" key={i}>
                <span className="pillar-num">{p.num}</span>
                <div className="pillar-name">{p.name}</div>
                <p className="pillar-desc">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* MANIFESTO */}
      <div className="manifesto-band">
        <div className="manifesto-inner">
          <div className="manifesto-overline">What we believe</div>
          <p className="manifesto-pullquote">
            "Failure is often misread data. Every wrong turn builds pattern recognition that no algorithm can shortcut."
          </p>
          <div className="manifesto-attr">The Founding Statement</div>
          <div className="manifesto-tenets">
            {tenets.map((t, i) => (
              <div className="tenet" key={i}>
                <span className="tenet-num">{t.num}</span>
                <p className="tenet-text">{t.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* COMMUNITY */}
      <div className="section-header" id="community">
        <span className="section-title">The Community</span>
        <div className="section-rule" />
      </div>

      <div className="community-section">
        <div className="community-grid">
          <div className="community-left">
            <div className="community-label">Structured for the long game</div>
            <h2 className="community-heading">
              Built by those who<br /><em>figured it out.</em><br />For those still climbing.
            </h2>
            <p className="community-body">
              This is not a forum full of hot takes. It's a structured community where the people who've already made it through have a reason to stay — and where those still climbing have direct, meaningful access to them.
            </p>
            <table className="tier-table">
              <tbody>
                {tiers.map((t, i) => (
                  <tr className="tier-row" key={i}>
                    <td className={`tier-level ${t.red ? "red" : ""}`}>{t.level}</td>
                    <td>
                      <div className="tier-name-cell">{t.name}</div>
                      <div className="tier-desc-cell">{t.desc}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="community-right">
            <div className="win-board-title">
              <span className="win-pulse" />
              First $1k Board · April 2026
            </div>
            <ul className="win-list">
              {wins.map((w, i) => (
                <li className="win-entry" key={i}>
                  <div className="win-entry-left">
                    <div className="win-handle">{w.handle}</div>
                    <div className="win-detail-text">{w.detail}</div>
                  </div>
                  <div>
                    <div className="win-figure">{w.amount}</div>
                    <div className="win-period">{w.when}</div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="win-total-row">
              <span className="win-total-label">Community total · Q1 2026</span>
              <span className="win-total-figure">$1,247,340</span>
            </div>
          </div>
        </div>
      </div>

      {/* AI SECTION */}
      <div className="ai-band" id="ai">
        <div className="ai-inner">
          <div>
            <div className="ai-label">The AI Angle</div>
            <h2 className="ai-heading">
              Not competing<br />with AI.<br /><em>Conducting it.</em>
            </h2>
            <p className="ai-body">
              We teach AI as practical leverage for everyday thinkers — not a technical credential reserved for engineers. The goal is not to become an AI expert. The goal is to become someone who uses AI the way a conductor uses an orchestra: knowing what each instrument does and when to bring it in.
            </p>
          </div>
          <div className="ai-features-col">
            {aiFeatures.map((f, i) => (
              <div className="ai-feature" key={i}>
                <span className="ai-feature-num">{f.num}</span>
                <div className="ai-feature-title">{f.title}</div>
                <p className="ai-feature-body">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* PATHFINDER CTA */}
      <div className="pf-cta-band" id="pathfinder-cta">
        <div className="pf-cta-inner">
          <div>
            <div className="pf-cta-eyebrow">The Pathfinder</div>
            <h2 className="pf-cta-heading">
              A diagnostic for where<br />
              you <em>actually</em> are.
            </h2>
            <p className="pf-cta-dek">
              Forty-two questions across six pillars — Resilience, Leadership, Communication, Adaptability, Continuous Learning, Community. You'll leave with a clear picture of your strongest assets, your primary growth areas, and a classification of where you are in your reinvention cycle. No right answers. Not a performance test. A diagnostic.
            </p>
            <Link to="/pathfinder" className="pf-cta-btn">Start the Assessment →</Link>
            <div className="pf-cta-meta">
              Free · Private · About 12 minutes
            </div>
          </div>
          <div>
            <div className="pf-cta-stat-row">
              <div className="pf-cta-stat">
                <div className="pf-cta-stat-num">42</div>
                <div className="pf-cta-stat-label">Questions</div>
              </div>
              <div className="pf-cta-stat">
                <div className="pf-cta-stat-num">6</div>
                <div className="pf-cta-stat-label">Pillar Scores</div>
              </div>
              <div className="pf-cta-stat">
                <div className="pf-cta-stat-num">5</div>
                <div className="pf-cta-stat-label">Possible Modes</div>
              </div>
              <div className="pf-cta-stat">
                <div className="pf-cta-stat-num">12</div>
                <div className="pf-cta-stat-label">Minutes</div>
              </div>
            </div>
            <div className="pf-cta-pillars-card">
              <div className="pf-cta-pillars-label">What it measures</div>
              <p className="pf-cta-pillars-text">
                Resilience · Leadership · Communication · Adaptability · Continuous Learning · Community
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* SUBSCRIBE */}
      <div className="subscribe-band">
        <div className="subscribe-inner">
          <div className="subscribe-eyebrow">Every Thursday morning</div>
          <h2 className="subscribe-heading">
            The weekly read for<br /><em>calm builders.</em>
          </h2>
          <p className="subscribe-dek">
            One idea worth sitting with. One AI tool that actually works. One community win. No hype. No hustle. Just signal.
          </p>
          {!done ? (
            <>
              <div className="subscribe-form">
                <input
                  className="subscribe-input"
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && email.includes("@") && setDone(true)}
                />
                <button
                  className="subscribe-btn"
                  onClick={() => email.includes("@") && setDone(true)}
                >
                  Subscribe Free
                </button>
              </div>
              <p className="subscribe-note">No spam. Unsubscribe anytime. We mean that sincerely.</p>
            </>
          ) : (
            <p style={{ fontFamily: "var(--bask)", fontSize: "1.15rem", fontStyle: "italic", color: "var(--ink-soft)" }}>
              You're in. First issue lands this Thursday.
            </p>
          )}
        </div>
      </div>

      {/* FOOTER */}
      <footer className="footer" id="about">
        <div className="footer-inner">
          <div className="footer-brand">
            <Link to="/" className="footer-logo">Failing<em>Upwards</em></Link>
            <p className="footer-tagline">A publication for professionals in reinvention. Independent since 2026.</p>
          </div>
          <div className="footer-links-col">
            <div className="footer-links-heading">Navigate</div>
            <ul className="footer-links">
              <li><Link to="/pathfinder">Pathfinder</Link></li>
              <li><a href="#pillars">Pillars</a></li>
              <li><a href="#ai">AI Toolkit</a></li>
              <li><a href="#community">Community</a></li>
              <li><Link to="/scenarios">Scenarios</Link></li>
              <li><Link to="/about">About</Link></li>
              <li><a href="#">Privacy</a></li>
              <li><a href="#">Contact</a></li>
            </ul>
          </div>
          <div className="footer-copy">
            © 2026 Failing Upwards<br />All rights reserved.
          </div>
        </div>
      </footer>
    </>
  );
}
