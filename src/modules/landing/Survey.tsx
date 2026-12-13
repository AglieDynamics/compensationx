import { Link } from 'react-router-dom';
import { BackToTop, LandingFooter, LandingNav } from './LandingChrome';
import { PLATFORM_PATH } from './links';
import { SURVEY_CYCLES } from './surveyCycles';
import { SurveyRegistrationForm } from './SurveyRegistrationForm';
import { useLandingPage } from './useLandingPage';
import './landing.css';
import './survey.css';

const PAGE_TITLE = 'Global Compensation Benchmark Survey — Participate | CryptoPayScale.io';

const HERO_STATS = [
  { value: '150+', label: 'Participating organizations' },
  { value: '4×', label: 'Collection cycles per year' },
  { value: '10', label: 'Sector clusters covered' },
  { value: '$0', label: 'Cost for complete, timely submitters' },
] as const;

const COVERED_PRACTICES = [
  {
    title: 'Basic salary levels',
    text: 'Market range by sublevel — min–max, 25th–75th percentile, median — for every benchmarked role.',
  },
  {
    title: 'Bonus & variable pay',
    text: 'Actual and target bonus values and bonus-percentage practices, alongside total cash compensation.',
  },
  {
    title: 'Salary increase budgets',
    text: 'Actual and budgeted overall and merit increases for the current and coming year.',
  },
  {
    title: 'Salary structure movement',
    text: 'How ranges and midpoints are moving — the input your structure refresh actually needs.',
  },
  {
    title: 'Hiring & workforce growth',
    text: 'Expected hiring volumes and headcount growth by job family and geography.',
  },
  {
    title: 'Turnover rates',
    text: 'Voluntary and involuntary turnover, including regretted attrition in critical roles.',
  },
  {
    title: 'Pay transparency readiness',
    text: 'Range-publication, disclosure and gap-reporting practices under the EU Directive.',
  },
  {
    title: 'Digital-asset pay practices',
    text: 'Stablecoin and token-denominated pay, token incentives, and payout frequency and chain preferences.',
  },
] as const;

const PARTICIPANT_BENEFITS = [
  {
    lead: 'Summary Dashboard access',
    text: "for every cycle you complete — market range by sublevel, firm-weighted and incumbent-weighted views, with your firm's median overlaid on the market percentile curve.",
  },
  {
    lead: 'Percentile-differentiated benchmark',
    text: '— your max / median / min against the market curve at your chosen target percentile, by career level from Analyst to Principal.',
  },
  {
    lead: 'Overall competitiveness ratio',
    text: 'versus the market 50th percentile, plus incumbent distribution against market headcount by level.',
  },
  {
    lead: 'Increase, structure-movement and turnover results',
    text: 'as downloadable workbooks for budget planning — cut by country, sector and size where sample thresholds allow.',
  },
  {
    lead: 'An auditable methodology',
    text: '— every figure traceable to aged, normalized source data, ready for EU Pay Transparency evidence requirements.',
  },
] as const;

const PARTICIPATION_STEPS = [
  {
    title: 'Register',
    text: 'Complete the form below. We confirm your eligibility and sector cluster within two business days.',
  },
  {
    title: 'Receive your template',
    text: "A secure submission template matched to your HRIS fields — or a direct upload through the platform's Data Ingestion module.",
  },
  {
    title: 'Submit & validate',
    text: 'AI job-matching maps your roles to the benchmark architecture at ~70% content similarity, with human review of every unresolved match.',
  },
  {
    title: 'Access results',
    text: 'Your dashboard unlocks when the cycle publishes. Complete, timely submissions: free. Partial submissions receive results for the countries covered.',
  },
] as const;

const CONFIDENTIALITY = [
  {
    title: 'Anonymized & aggregated',
    text: 'Results are published only in aggregate. No individual-company figure is ever identifiable, and employee-level records are pseudonymized at ingestion.',
  },
  {
    title: 'Minimum sample thresholds',
    text: 'No cut is published below minimum participant and incumbent counts, protecting contributors in thin markets and niche roles.',
  },
  {
    title: 'Your data stays yours',
    text: 'Submissions are used solely to produce benchmark results. Antitrust-safe collection protocols govern what is gathered and how it is shared.',
  },
] as const;

/** Two-digit ordinal used as the card kicker ("01", "02", …). */
function ordinal(index: number): string {
  return String(index + 1).padStart(2, '0');
}

/**
 * Global Compensation Benchmark Survey — public participation invitation at
 * `/survey`. Port of CryptoPayScale_Survey_Page.html onto the landing's design
 * system (scoped under `.cps`); page-specific rules live in survey.css.
 */
export function Survey() {
  const { rootRef, scrolled, showTop } = useLandingPage(PAGE_TITLE);

  return (
    <div className="cps" ref={rootRef}>
      <LandingNav page="survey" scrolled={scrolled} />

      <header id="top" className="survey-hero">
        <div className="hero-decor" />
        <div className="hero-grid" />
        <div className="hero-inner">
          <div className="hero-tag">Participation Invitation · 2027 Cycles</div>
          <h1>
            Global Compensation Benchmark Survey —{' '}
            <span className="accent">submit once, benchmark all year</span>
          </h1>
          <p className="hero-sub">
            You are invited to join the organizations contributing to the CryptoPayScale Global
            Compensation Benchmark Survey. Complete, timely participants receive calibrated market
            results — salary, bonus, structure movement and turnover — at no cost, delivered through
            the live platform rather than a static report.
          </p>
          <div className="hero-ctas">
            <a className="btn btn-primary" href="#participate">
              Register to participate →
            </a>
            <a className="btn btn-ghost" href="#coverage">
              See what the survey covers
            </a>
          </div>
          <div className="hero-stats">
            {HERO_STATS.map(({ value, label }) => (
              <div className="hstat" key={label}>
                <div className="big">{value}</div>
                <div className="lbl">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* ============ ABOUT THE STUDY ============ */}
      <section className="tint" id="about">
        <div className="wrap">
          <div className="reveal">
            <div className="eyebrow">About the study</div>
            <h2 className="sec-title">A rolling benchmark, not an annual snapshot</h2>
            <p className="sec-lede">
              Conducted four times a year, the survey gives participating organizations current
              insight into pay levels, salary movement and workforce dynamics across the
              CryptoPayScale network — in HR Tech, fintech, Web3 and the broader digital economy.
              Because collection is quarterly and data is aged to a common date, participants
              benchmark against the market as it is, not as it was when last year&apos;s survey
              closed.
            </p>
          </div>
          <div className="takeaway reveal">
            All CryptoPayScale market-practice results are available to participants — and free to
            any organization that makes a complete, timely submission in a given cycle.
          </div>
        </div>
      </section>

      {/* ============ COVERED PRACTICES ============ */}
      <section id="coverage">
        <div className="wrap">
          <div className="reveal">
            <div className="eyebrow">Covered practices</div>
            <h2 className="sec-title">What the survey measures</h2>
            <p className="sec-lede">
              Eight practice areas, collected by career level — Analyst through Principal — and cut
              by country, sector and organization size.
            </p>
          </div>
          <div className="cover-grid">
            {COVERED_PRACTICES.map(({ title, text }, index) => (
              <div className="cov reveal" key={title}>
                <div className="k">{ordinal(index)}</div>
                <h4>{title}</h4>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ WHAT YOU RECEIVE ============ */}
      <section className="dark">
        <div className="wrap">
          <div className="reveal">
            <div className="eyebrow">What participants receive</div>
            <h2 className="sec-title">Results delivered as a live dashboard, not a PDF on a shelf</h2>
          </div>
          <div className="recv">
            <ul className="reveal">
              {PARTICIPANT_BENEFITS.map(({ lead, text }) => (
                <li key={lead}>
                  <span>
                    <b>{lead}</b> {text}
                  </span>
                </li>
              ))}
            </ul>
            <div className="shot glow reveal">
              <img
                src="/landing/product.png"
                alt="CryptoPayScale Summary Dashboard — participant results view"
                width={1400}
                height={1050}
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ============ TIMING ============ */}
      <section className="tint" id="timing">
        <div className="wrap">
          <div className="reveal">
            <div className="eyebrow">2027 Timing</div>
            <h2 className="sec-title">Four cycles. Pick one, or stay current all year.</h2>
            <p className="sec-lede">
              Each cycle has a six-week collection window. Results publish to participant dashboards
              roughly six weeks after collection closes.
            </p>
          </div>
          {/* Scrolls horizontally on narrow screens, so it must be keyboard-reachable. */}
          <div
            className="cycles-wrap reveal"
            role="region"
            aria-label="2027 survey timing"
            tabIndex={0}
          >
            <table className="cycles">
              <thead>
                <tr>
                  <th scope="col">Edition</th>
                  <th scope="col">Data collection</th>
                  <th scope="col">Results published</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {SURVEY_CYCLES.map((cycle) => (
                  <tr key={cycle.edition}>
                    <th scope="row">{cycle.edition}</th>
                    <td>{cycle.collection}</td>
                    <td>{cycle.published}</td>
                    <td>
                      <span className={cycle.registrationOpen ? 'pill open' : 'pill'}>
                        {cycle.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ============ HOW IT WORKS + CONFIDENTIALITY ============ */}
      <section className="dark" id="how">
        <div className="wrap">
          <div className="reveal">
            <div className="eyebrow">How participation works</div>
            <h2 className="sec-title">One extract, four steps, no survey fatigue</h2>
          </div>
          <ol className="steps">
            {PARTICIPATION_STEPS.map(({ title, text }, index) => (
              <li className="stp reveal" key={title}>
                <div className="dot" aria-hidden="true">
                  {index + 1}
                </div>
                <h4>{title}</h4>
                <p>{text}</p>
              </li>
            ))}
          </ol>
          <div className="conf">
            {CONFIDENTIALITY.map(({ title, text }) => (
              <div className="cf reveal" key={title}>
                <h4>{title}</h4>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ REGISTER ============ */}
      <section id="participate" className="tint">
        <div className="wrap">
          <div className="form-wrap">
            <div className="reveal">
              <div className="eyebrow">Participate</div>
              <h2 className="sec-title">Register for the next cycle</h2>
              <p className="sec-lede">
                Registration takes two minutes. Our benchmarking team will confirm your
                participation, share the data template, and schedule a short onboarding call if you
                want one.
              </p>
              <p className="sec-lede client-note">
                <b>Already a platform client?</b> You are automatically invited each cycle — submit
                directly through Data Ingestion in your workspace.
              </p>
              <div className="takeaway">
                Organizations that join the survey do not need a platform subscription —
                participation is open, and complete submitters receive their results free.
              </div>
            </div>
            <SurveyRegistrationForm />
          </div>
        </div>
      </section>

      {/* ============ FINAL CTA ============ */}
      <section className="dark cta-final">
        <div className="wrap reveal">
          <h2>
            The best benchmark is the one <span className="accent">you&apos;re in</span>.
          </h2>
          <p>
            Every participating organization deepens the dataset — and gets a sharper answer back.
            Join the next cycle, or see the platform your results will live in.
          </p>
          <div className="hero-ctas">
            <a className="btn btn-primary" href="#participate">
              Register to participate →
            </a>
            <Link className="btn btn-ghost" to={PLATFORM_PATH}>
              Open the platform
            </Link>
          </div>
        </div>
      </section>

      <LandingFooter page="survey" />
      <BackToTop show={showTop} />
    </div>
  );
}
