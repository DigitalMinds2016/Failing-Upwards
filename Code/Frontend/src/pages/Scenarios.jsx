import { useState } from "react";
import { Link } from "react-router-dom";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&family=Source+Serif+4:ital,opsz,wght@0,8..60,300;0,8..60,400;0,8..60,600;0,8..60,700;1,8..60,300;1,8..60,400;1,8..60,600&family=Inter:wght@300;400;500;600&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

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
    --serif:      'Source Serif 4', Georgia, serif;
    --bask:       'Libre Baskerville', Georgia, serif;
    --sans:       'Inter', system-ui, sans-serif;
    --wide: 1120px;
    --pad: clamp(1.25rem, 4vw, 2.5rem);
  }

  html { scroll-behavior: smooth; background: var(--ground); }
  body {
    font-family: var(--sans);
    background: var(--ground);
    color: var(--ink);
    -webkit-font-smoothing: antialiased;
    min-height: 100vh;
  }

  /* ── MASTHEAD ── */
  .sc-masthead {
    background: var(--paper);
    border-bottom: 3px solid var(--ink);
    text-align: center;
    padding: 1.5rem 2rem 1.25rem;
  }
  .sc-brand {
    font-family: var(--bask);
    font-size: 1.3rem;
    font-weight: 700;
    color: var(--ink);
    letter-spacing: -0.02em;
    text-decoration: none;
    display: inline-block;
  }
  .sc-brand em { font-style: italic; font-weight: 400; }
  .sc-brand-sub {
    font-family: var(--sans);
    font-size: 0.6rem;
    font-weight: 500;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--ink-faint);
    margin-top: 0.2rem;
  }

  /* ── SECONDARY NAV ── */
  .sc-subnav {
    background: var(--paper);
    border-bottom: 1px solid var(--rule);
    padding: 0.75rem var(--pad);
    text-align: center;
  }
  .sc-subnav a {
    font-family: var(--sans);
    font-size: 0.7rem;
    font-weight: 500;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--ink-faint);
    text-decoration: none;
    margin: 0 0.75rem;
    transition: color 0.15s;
  }
  .sc-subnav a:hover { color: var(--ink); }
  .sc-subnav a.current { color: var(--red); }

  /* ── HERO ── */
  .sc-hero {
    background: var(--paper);
    border-bottom: 1px solid var(--rule);
    padding: 4.5rem var(--pad) 4rem;
  }
  .sc-hero-inner {
    max-width: 760px;
    margin: 0 auto;
    text-align: center;
  }
  .sc-hero-eyebrow {
    font-family: var(--sans);
    font-size: 0.62rem;
    font-weight: 600;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--red);
    margin-bottom: 1.5rem;
    display: inline-flex;
    align-items: center;
    gap: 0.6rem;
  }
  .sc-hero-eyebrow::before,
  .sc-hero-eyebrow::after {
    content: '';
    display: block;
    width: 1.5rem;
    height: 1px;
    background: var(--red);
  }
  .sc-hero-headline {
    font-family: var(--bask);
    font-size: clamp(2.2rem, 5vw, 3.8rem);
    font-weight: 700;
    line-height: 1.08;
    letter-spacing: -0.03em;
    color: var(--ink);
    margin-bottom: 1.5rem;
  }
  .sc-hero-headline em { font-style: italic; font-weight: 400; }
  .sc-hero-dek {
    font-family: var(--serif);
    font-size: 1.15rem;
    font-weight: 300;
    font-style: italic;
    line-height: 1.7;
    color: var(--ink-soft);
    max-width: 58ch;
    margin: 0 auto 2rem;
  }
  .sc-cadence-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.6rem;
    background: var(--warm-mid);
    border: 1px solid var(--rule);
    padding: 0.6rem 1rem;
    font-family: var(--sans);
    font-size: 0.7rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--ink-soft);
    font-weight: 500;
  }
  .sc-cadence-pulse {
    width: 6px; height: 6px;
    border-radius: 50%;
    background: #2e7d52;
    animation: sc-blink 2s infinite;
  }
  @keyframes sc-blink { 0%, 100% { opacity: 1; } 50% { opacity: 0.25; } }

  /* ── WHAT IT IS ── */
  .sc-explain {
    max-width: var(--wide);
    margin: 0 auto;
    padding: 4rem var(--pad) 0;
  }
  .sc-section-header {
    display: flex;
    align-items: center;
    gap: 1rem;
    margin-bottom: 2rem;
  }
  .sc-section-title {
    font-family: var(--sans);
    font-size: 0.65rem;
    font-weight: 600;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--ink-faint);
    white-space: nowrap;
  }
  .sc-section-rule { flex: 1; height: 1px; background: var(--rule); }

  .sc-explain-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 0;
    border: 1px solid var(--rule);
    background: var(--paper);
  }
  .sc-explain-cell {
    padding: 2rem 1.75rem;
    border-right: 1px solid var(--rule);
  }
  .sc-explain-cell:last-child { border-right: none; }
  .sc-explain-num {
    font-family: var(--bask);
    font-size: 1.75rem;
    font-style: italic;
    font-weight: 400;
    color: var(--rule);
    display: block;
    line-height: 1;
    margin-bottom: 0.75rem;
  }
  .sc-explain-title {
    font-family: var(--bask);
    font-size: 1.05rem;
    font-weight: 700;
    color: var(--ink);
    margin-bottom: 0.6rem;
  }
  .sc-explain-body {
    font-family: var(--sans);
    font-size: 0.82rem;
    font-weight: 300;
    line-height: 1.7;
    color: var(--ink-soft);
  }

  /* ── PREVIEW SCENARIOS ── */
  .sc-preview {
    max-width: var(--wide);
    margin: 0 auto;
    padding: 4rem var(--pad) 0;
  }
  .sc-cards {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 0;
    border: 1px solid var(--rule);
    background: var(--paper);
  }
  .sc-card {
    padding: 2rem 1.75rem;
    border-right: 1px solid var(--rule);
    border-bottom: 1px solid var(--rule);
    position: relative;
  }
  .sc-card:nth-child(even) { border-right: none; }
  .sc-card:nth-last-child(1), .sc-card:nth-last-child(2) { border-bottom: none; }
  .sc-card-tag {
    display: inline-block;
    font-family: var(--sans);
    font-size: 0.58rem;
    font-weight: 600;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--red);
    margin-bottom: 0.9rem;
  }
  .sc-card-status {
    font-family: var(--sans);
    font-size: 0.58rem;
    font-weight: 500;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--ink-faint);
    padding: 0.2rem 0.55rem;
    border: 1px solid var(--rule);
    border-radius: 2px;
    position: absolute;
    top: 1.25rem;
    right: 1.25rem;
  }
  .sc-card-title {
    font-family: var(--bask);
    font-size: 1.2rem;
    font-weight: 700;
    line-height: 1.25;
    color: var(--ink);
    margin-bottom: 0.75rem;
    letter-spacing: -0.01em;
  }
  .sc-card-dek {
    font-family: var(--serif);
    font-size: 0.92rem;
    font-weight: 300;
    line-height: 1.7;
    color: var(--ink-soft);
    margin-bottom: 1.25rem;
  }
  .sc-card-meta {
    font-family: var(--sans);
    font-size: 0.65rem;
    letter-spacing: 0.05em;
    color: var(--ink-faint);
    display: flex;
    gap: 0.6rem;
    align-items: center;
  }
  .sc-card-sep { color: var(--rule); }

  /* ── EMAIL CAPTURE ── */
  .sc-capture-band {
    background: var(--ink);
    padding: 5rem var(--pad);
    margin-top: 4rem;
  }
  .sc-capture-inner {
    max-width: 620px;
    margin: 0 auto;
    text-align: center;
  }
  .sc-capture-eyebrow {
    font-family: var(--sans);
    font-size: 0.62rem;
    font-weight: 600;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--red);
    margin-bottom: 1.25rem;
  }
  .sc-capture-heading {
    font-family: var(--bask);
    font-size: clamp(1.6rem, 3.5vw, 2.4rem);
    font-weight: 700;
    line-height: 1.15;
    color: var(--ground);
    margin-bottom: 1rem;
  }
  .sc-capture-heading em { font-style: italic; font-weight: 400; }
  .sc-capture-dek {
    font-family: var(--serif);
    font-size: 0.95rem;
    font-weight: 300;
    font-style: italic;
    line-height: 1.7;
    color: rgba(250,248,244,0.65);
    margin-bottom: 2rem;
  }
  .sc-capture-form {
    display: flex;
    max-width: 440px;
    margin: 0 auto;
    border: 1px solid var(--ground);
    background: var(--ground);
  }
  .sc-capture-input {
    flex: 1;
    background: transparent;
    border: none;
    color: var(--ink);
    font-family: var(--sans);
    font-size: 0.88rem;
    padding: 0.9rem 1rem;
    outline: none;
  }
  .sc-capture-input::placeholder { color: var(--ink-faint); }
  .sc-capture-btn {
    background: var(--ink);
    border: none;
    color: var(--ground);
    font-family: var(--sans);
    font-size: 0.68rem;
    font-weight: 600;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    padding: 0.9rem 1.5rem;
    cursor: pointer;
    transition: background 0.15s;
    white-space: nowrap;
  }
  .sc-capture-btn:hover { background: var(--red); }
  .sc-capture-note {
    font-family: var(--sans);
    font-size: 0.65rem;
    color: rgba(250,248,244,0.45);
    margin-top: 1rem;
    letter-spacing: 0.04em;
  }
  .sc-capture-done {
    font-family: var(--bask);
    font-size: 1.15rem;
    font-style: italic;
    color: rgba(250,248,244,0.85);
  }

  /* ── PATHFINDER LINK-BACK ── */
  .sc-crosslink {
    max-width: var(--wide);
    margin: 0 auto;
    padding: 3rem var(--pad) 5rem;
    text-align: center;
  }
  .sc-crosslink-text {
    font-family: var(--serif);
    font-size: 1rem;
    font-weight: 300;
    font-style: italic;
    color: var(--ink-soft);
    margin-bottom: 1.25rem;
  }
  .sc-crosslink-btn {
    font-family: var(--sans);
    font-size: 0.72rem;
    font-weight: 500;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--ink);
    background: transparent;
    border: 1px solid var(--ink);
    padding: 0.85rem 1.75rem;
    cursor: pointer;
    transition: background 0.15s, color 0.15s;
    text-decoration: none;
    display: inline-block;
  }
  .sc-crosslink-btn:hover { background: var(--ink); color: var(--ground); }

  /* ── FOOTER ── */
  .sc-footer {
    background: var(--paper);
    border-top: 1px solid var(--rule);
    text-align: center;
    padding: 1.5rem;
  }
  .sc-footer-text {
    font-family: var(--sans);
    font-size: 0.65rem;
    letter-spacing: 0.06em;
    color: var(--ink-faint);
  }
  .sc-footer-text a { color: var(--red); text-decoration: none; }

  @media (max-width: 900px) {
    .sc-explain-grid { grid-template-columns: 1fr; }
    .sc-explain-cell { border-right: none; border-bottom: 1px solid var(--rule); }
    .sc-explain-cell:last-child { border-bottom: none; }
    .sc-cards { grid-template-columns: 1fr; }
    .sc-card { border-right: none; border-bottom: 1px solid var(--rule); }
    .sc-card:nth-last-child(2) { border-bottom: 1px solid var(--rule); }
    .sc-card:last-child { border-bottom: none; }
  }
`;

const previewScenarios = [
  {
    tag: "Pricing · Client Services",
    status: "Coming Soon",
    title: "The 40% Discount Ask",
    dek: "A returning client asks for a 40% discount on your flagship offer — but hints there's more work behind it. How do you respond without eroding your position or leaving leverage on the table?",
    meta: ["~8 minutes", "Leadership · Communication"],
  },
  {
    tag: "Hiring · First Employee",
    status: "Coming Soon",
    title: "The Brilliant, Difficult Candidate",
    dek: "Your strongest applicant is clearly the most skilled — and also the most abrasive in their references. It's your first hire. Do you take the talent risk, keep searching, or restructure the role?",
    meta: ["~10 minutes", "Leadership · Resilience"],
  },
  {
    tag: "Positioning · Consulting",
    status: "Coming Soon",
    title: "The Competitor Who Undercut You",
    dek: "A competitor emails your largest client offering the same deliverable at half your rate. The client forwards it, asking for your thoughts. What do you send back?",
    meta: ["~6 minutes", "Communication · Adaptability"],
  },
  {
    tag: "Focus · Opportunity Cost",
    status: "Coming Soon",
    title: "Two Offers, One Calendar",
    dek: "You've been offered a retainer that pays the bills but kills your weekends, and a speculative project with a person you respect that could open doors. You can do one. Well, which?",
    meta: ["~7 minutes", "Adaptability · Resilience"],
  },
];

export default function Scenarios() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  return (
    <>
      <style>{css}</style>

      {/* MASTHEAD */}
      <div className="sc-masthead">
        <Link to="/" className="sc-brand">Failing<em>Upwards</em></Link>
        <div className="sc-brand-sub">Scenarios</div>
      </div>

      <div className="sc-subnav">
        <Link to="/">← Home</Link>
        <Link to="/pathfinder">Pathfinder</Link>
        <Link to="/scenarios" className="current">Scenarios</Link>
        <Link to="/about">About</Link>
      </div>

      {/* HERO */}
      <div className="sc-hero">
        <div className="sc-hero-inner">
          <div className="sc-hero-eyebrow">New · Launching Soon</div>
          <h1 className="sc-hero-headline">
            A place to <em>fail</em> on purpose.<br />So you don't have to in real life.
          </h1>
          <p className="sc-hero-dek">
            Short, realistic business scenarios you can work through in a few minutes. Make a call, see how it plays out, read the debrief, try again. No clients at stake. No revenue on the line. Just the cheapest way to build judgment.
          </p>
          <div className="sc-cadence-badge">
            <span className="sc-cadence-pulse" />
            New scenarios every week
          </div>
        </div>
      </div>

      {/* HOW IT WORKS */}
      <div className="sc-explain">
        <div className="sc-section-header">
          <span className="sc-section-title">How it works</span>
          <div className="sc-section-rule" />
        </div>
        <div className="sc-explain-grid">
          <div className="sc-explain-cell">
            <span className="sc-explain-num">1.</span>
            <div className="sc-explain-title">Face a real scenario</div>
            <p className="sc-explain-body">
              A short, realistic business situation drawn from the kinds of decisions professionals actually face — pricing, hiring, positioning, difficult conversations.
            </p>
          </div>
          <div className="sc-explain-cell">
            <span className="sc-explain-num">2.</span>
            <div className="sc-explain-title">Make your call</div>
            <p className="sc-explain-body">
              Choose how you'd respond. Branching consequences play out based on your decision — not a single right answer, but visible tradeoffs.
            </p>
          </div>
          <div className="sc-explain-cell">
            <span className="sc-explain-num">3.</span>
            <div className="sc-explain-title">Read the debrief</div>
            <p className="sc-explain-body">
              See what actually drives outcomes in this kind of situation, how experienced operators tend to approach it, and what patterns to reuse next time.
            </p>
          </div>
        </div>
      </div>

      {/* PREVIEW */}
      <div className="sc-preview">
        <div className="sc-section-header">
          <span className="sc-section-title">A preview of what's coming</span>
          <div className="sc-section-rule" />
        </div>
        <div className="sc-cards">
          {previewScenarios.map((s, i) => (
            <div className="sc-card" key={i}>
              <span className="sc-card-status">{s.status}</span>
              <div className="sc-card-tag">{s.tag}</div>
              <h3 className="sc-card-title">{s.title}</h3>
              <p className="sc-card-dek">{s.dek}</p>
              <div className="sc-card-meta">
                {s.meta[0]}
                <span className="sc-card-sep">·</span>
                {s.meta[1]}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* EMAIL CAPTURE */}
      <div className="sc-capture-band">
        <div className="sc-capture-inner">
          <div className="sc-capture-eyebrow">Get the first scenario in your inbox</div>
          <h2 className="sc-capture-heading">
            Be the first to <em>play.</em>
          </h2>
          <p className="sc-capture-dek">
            We'll send the very first scenario the week it launches, plus a new one every week after that. No noise. Just a thoughtful decision to sit with for a few minutes.
          </p>
          {!done ? (
            <>
              <div className="sc-capture-form">
                <input
                  className="sc-capture-input"
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && email.includes("@") && setDone(true)}
                />
                <button
                  className="sc-capture-btn"
                  onClick={() => email.includes("@") && setDone(true)}
                >
                  Notify Me
                </button>
              </div>
              <p className="sc-capture-note">No spam. Unsubscribe anytime.</p>
            </>
          ) : (
            <p className="sc-capture-done">
              You're on the list. First scenario lands soon.
            </p>
          )}
        </div>
      </div>

      {/* CROSS-LINK */}
      <div className="sc-crosslink">
        <p className="sc-crosslink-text">
          Want a diagnostic of where you are right now?
        </p>
        <Link to="/pathfinder" className="sc-crosslink-btn">
          Take the Pathfinder →
        </Link>
      </div>

      {/* FOOTER */}
      <div className="sc-footer">
        <p className="sc-footer-text">
          <Link to="/">Failing Upwards</Link> · Scenarios launch soon · New case each week
        </p>
      </div>
    </>
  );
}
