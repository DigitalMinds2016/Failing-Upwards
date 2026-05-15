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
    --serif:      'Source Serif 4', Georgia, serif;
    --bask:       'Libre Baskerville', Georgia, serif;
    --sans:       'Inter', system-ui, sans-serif;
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

  .about-masthead {
    background:
      linear-gradient(rgba(250, 248, 244, 0.16), rgba(250, 248, 244, 0.38)),
      url("/masthead-bg.png") center 64% / cover no-repeat;
    border-bottom: 3px solid var(--ink);
    text-align: center;
    padding: 3.35rem var(--pad) 2.6rem;
  }
  .about-brand {
    font-family: var(--bask);
    font-size: clamp(2.4rem, 6vw, 4.5rem);
    font-weight: 700;
    color: var(--ink);
    letter-spacing: -0.025em;
    line-height: 1;
    text-decoration: none;
    text-shadow: 0 1px 16px rgba(250, 248, 244, 0.9), 0 0 2px rgba(250, 248, 244, 0.9);
  }
  .about-brand em { font-style: italic; font-weight: 400; }
  .about-brand-sub {
    font-family: var(--sans);
    font-size: 0.65rem;
    font-weight: 500;
    letter-spacing: 0.22em;
    text-transform: uppercase;
    color: var(--ink-faint);
    margin-bottom: 0.7rem;
  }

  .about-subnav {
    background: var(--paper);
    border-bottom: 1px solid var(--rule);
    padding: 0.75rem var(--pad);
    text-align: center;
  }
  .about-subnav a {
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
  .about-subnav a:hover { color: var(--ink); }
  .about-subnav a.current { color: var(--red); }

  .about-page {
    background: var(--paper);
    border-bottom: 1px solid var(--rule);
    padding: 5rem var(--pad) 6rem;
  }
  .about-inner {
    max-width: 760px;
    margin: 0 auto;
  }
  .about-kicker {
    font-family: var(--sans);
    font-size: 0.65rem;
    font-weight: 600;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--red);
    margin-bottom: 1.25rem;
    display: flex;
    align-items: center;
    gap: 0.6rem;
  }
  .about-kicker::before {
    content: '';
    display: block;
    width: 1.75rem;
    height: 1px;
    background: var(--red);
  }
  .about-title {
    font-family: var(--bask);
    font-size: clamp(2.4rem, 5vw, 4rem);
    font-weight: 700;
    line-height: 1.08;
    letter-spacing: -0.03em;
    color: var(--ink);
    margin-bottom: 1.5rem;
  }
  .about-copy {
    font-family: var(--serif);
    font-size: 1.18rem;
    font-weight: 300;
    line-height: 1.85;
    color: var(--ink-soft);
    border-left: 2px solid var(--red);
    padding-left: 1.5rem;
  }
  .about-mantra {
    margin-top: 3rem;
    padding-top: 2rem;
    border-top: 1px solid var(--rule);
    font-family: var(--bask);
    font-size: clamp(1.4rem, 3vw, 2rem);
    font-style: italic;
    line-height: 1.35;
    color: var(--ink);
  }
  .about-footer {
    background: var(--ink);
    padding: 2rem var(--pad);
    text-align: center;
  }
  .about-footer a,
  .about-footer span {
    font-family: var(--sans);
    font-size: 0.7rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: rgba(250,248,244,0.62);
    text-decoration: none;
  }
  .about-footer a:hover { color: var(--ground); }

  @media (max-width: 640px) {
    .about-subnav a { display: inline-block; margin: 0.4rem 0.6rem; }
    .about-copy { font-size: 1.05rem; padding-left: 1rem; }
  }
`;

export default function About() {
  return (
    <>
      <style>{css}</style>
      <header className="about-masthead">
        <div className="about-brand-sub">A publication for professionals in reinvention</div>
        <Link to="/" className="about-brand">Failing<em>Upwards</em></Link>
      </header>

      <nav className="about-subnav" aria-label="About page navigation">
        <Link to="/">Home</Link>
        <Link to="/pathfinder">Pathfinder</Link>
        <Link to="/scenarios">Scenarios</Link>
        <Link to="/about" className="current" aria-current="page">About</Link>
      </nav>

      <main className="about-page">
        <article className="about-inner">
          <div className="about-kicker">About</div>
          <h1 className="about-title">About Failing Upwards</h1>
          <p className="about-copy">
            Failing Upwards is a publication and learning platform for professionals in reinvention. We help readers use failure constructively — not as a source of shame, but as a practical tool for building resilience, judgment, independence, and courage. Through essays, assessments, scenarios, and decision games, we create a controlled training ground for the hard lessons of work, business, and personal reinvention.
          </p>
          <p className="about-mantra">Small failures. Clear lessons. Stronger people. Better futures.</p>
        </article>
      </main>

      <footer className="about-footer">
        <Link to="/">Failing Upwards</Link>
        <span> · About the publication</span>
      </footer>
    </>
  );
}
