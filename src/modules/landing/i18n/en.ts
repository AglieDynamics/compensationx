import { ENGLISH_CHROME_COPY } from '../chromeCopy';
import type { SurveyCopy } from './surveyCopy';

/** Survey page — English (source copy). */
export const en: SurveyCopy = {
  meta: {
    title: 'Global Compensation Benchmark Survey — Participate | CryptoPayScale.io',
    description:
      'Join 150+ organizations in the CryptoPayScale Global Compensation Benchmark Survey. Submit once per cycle — receive calibrated salary, bonus and turnover benchmarks free as a complete, timely participant.',
    ogTitle: 'Participate — Global Compensation Benchmark Survey',
    ogDescription:
      'Submit once per cycle. Benchmark all year. Complete, timely participants receive calibrated market results at no cost.',
    pageName: 'Global Compensation Benchmark Survey — Participation Invitation',
    pageDescription:
      'Participation invitation for the CryptoPayScale Global Compensation Benchmark Survey: quarterly data collection on salary, bonus, salary structure movement, hiring and turnover, with results free to complete, timely submitters.',
  },
  chrome: ENGLISH_CHROME_COPY,
  languageLabel: 'Language',
  hero: {
    tag: 'Participation Invitation · 2027 Cycles',
    title: {
      lead: 'Global Compensation Benchmark Survey — ',
      accent: 'submit once, benchmark all year',
      trail: '',
    },
    sub: 'You are invited to join the organizations contributing to the CryptoPayScale Global Compensation Benchmark Survey. Complete, timely participants receive calibrated market results — salary, bonus, structure movement and turnover — at no cost, delivered through the live platform rather than a static report.',
    ctaPrimary: 'Register to participate →',
    ctaSecondary: 'See what the survey covers',
    stats: {
      organizations: 'Participating organizations',
      cycles: 'Collection cycles per year',
      sectors: 'Sector clusters covered',
      cost: 'Cost for complete, timely submitters',
    },
  },
  about: {
    eyebrow: 'About the study',
    title: 'A rolling benchmark, not an annual snapshot',
    lede: "Conducted four times a year, the survey gives participating organizations current insight into pay levels, salary movement and workforce dynamics across the CryptoPayScale network — in HR Tech, fintech, Web3 and the broader digital economy. Because collection is quarterly and data is aged to a common date, participants benchmark against the market as it is, not as it was when last year's survey closed.",
    takeaway:
      'All CryptoPayScale market-practice results are available to participants — and free to any organization that makes a complete, timely submission in a given cycle.',
  },
  coverage: {
    eyebrow: 'Covered practices',
    title: 'What the survey measures',
    lede: 'Eight practice areas, collected by career level — Analyst through Principal — and cut by country, sector and organization size.',
    practices: {
      salary: {
        title: 'Basic salary levels',
        text: 'Market range by sublevel — min–max, 25th–75th percentile, median — for every benchmarked role.',
      },
      bonus: {
        title: 'Bonus & variable pay',
        text: 'Actual and target bonus values and bonus-percentage practices, alongside total cash compensation.',
      },
      increases: {
        title: 'Salary increase budgets',
        text: 'Actual and budgeted overall and merit increases for the current and coming year.',
      },
      structure: {
        title: 'Salary structure movement',
        text: 'How ranges and midpoints are moving — the input your structure refresh actually needs.',
      },
      hiring: {
        title: 'Hiring & workforce growth',
        text: 'Expected hiring volumes and headcount growth by job family and geography.',
      },
      turnover: {
        title: 'Turnover rates',
        text: 'Voluntary and involuntary turnover, including regretted attrition in critical roles.',
      },
      transparency: {
        title: 'Pay transparency readiness',
        text: 'Range-publication, disclosure and gap-reporting practices under the EU Directive.',
      },
      digitalAssets: {
        title: 'Digital-asset pay practices',
        text: 'Stablecoin and token-denominated pay, token incentives, and payout frequency and chain preferences.',
      },
    },
  },
  receive: {
    eyebrow: 'What participants receive',
    title: 'Results delivered as a live dashboard, not a PDF on a shelf',
    benefits: {
      dashboard: {
        lead: 'Summary Dashboard access',
        text: " for every cycle you complete — market range by sublevel, firm-weighted and incumbent-weighted views, with your firm's median overlaid on the market percentile curve.",
      },
      percentile: {
        lead: 'Percentile-differentiated benchmark',
        text: ' — your max / median / min against the market curve at your chosen target percentile, by career level from Analyst to Principal.',
      },
      competitiveness: {
        lead: 'Overall competitiveness ratio',
        text: ' versus the market 50th percentile, plus incumbent distribution against market headcount by level.',
      },
      workbooks: {
        lead: 'Increase, structure-movement and turnover results',
        text: ' as downloadable workbooks for budget planning — cut by country, sector and size where sample thresholds allow.',
      },
      methodology: {
        lead: 'An auditable methodology',
        text: ' — every figure traceable to aged, normalized source data, ready for EU Pay Transparency evidence requirements.',
      },
    },
    imageAlt: 'CryptoPayScale Summary Dashboard — participant results view',
  },
  timing: {
    eyebrow: '2027 Timing',
    title: 'Four cycles. Pick one, or stay current all year.',
    lede: 'Each cycle has a six-week collection window. Results publish to participant dashboards roughly six weeks after collection closes.',
    regionLabel: '2027 survey timing',
    columns: {
      edition: 'Edition',
      collection: 'Data collection',
      published: 'Results published',
      status: 'Status',
    },
    cycles: {
      q1: {
        edition: 'Q1 2027 Edition',
        collection: 'January – mid-February 2027',
        published: 'End of March 2027',
        status: 'Registration open',
      },
      q2: {
        edition: 'Q2 2027 Edition',
        collection: 'April – mid-May 2027',
        published: 'End of June 2027',
        status: 'Opens March 2027',
      },
      q3: {
        edition: 'Q3 2027 Edition',
        collection: 'July – mid-August 2027',
        published: 'End of September 2027',
        status: 'Opens June 2027',
      },
      q4: {
        edition: 'Q4 2027 Refresh',
        collection: 'October – mid-November 2027',
        published: 'Mid-December 2027',
        status: 'Opens September 2027',
      },
    },
  },
  how: {
    eyebrow: 'How participation works',
    title: 'One extract, four steps, no survey fatigue',
    steps: {
      register: {
        title: 'Register',
        text: 'Complete the form below. We confirm your eligibility and sector cluster within two business days.',
      },
      template: {
        title: 'Receive your template',
        text: "A secure submission template matched to your HRIS fields — or a direct upload through the platform's Data Ingestion module.",
      },
      validate: {
        title: 'Submit & validate',
        text: 'AI job-matching maps your roles to the benchmark architecture at ~70% content similarity, with human review of every unresolved match.',
      },
      access: {
        title: 'Access results',
        text: 'Your dashboard unlocks when the cycle publishes. Complete, timely submissions: free. Partial submissions receive results for the countries covered.',
      },
    },
    confidentiality: {
      aggregated: {
        title: 'Anonymized & aggregated',
        text: 'Results are published only in aggregate. No individual-company figure is ever identifiable, and employee-level records are pseudonymized at ingestion.',
      },
      thresholds: {
        title: 'Minimum sample thresholds',
        text: 'No cut is published below minimum participant and incumbent counts, protecting contributors in thin markets and niche roles.',
      },
      ownership: {
        title: 'Your data stays yours',
        text: 'Submissions are used solely to produce benchmark results. Antitrust-safe collection protocols govern what is gathered and how it is shared.',
      },
    },
  },
  participate: {
    eyebrow: 'Participate',
    title: 'Register for the next cycle',
    lede: 'Registration takes two minutes. Our benchmarking team will confirm your participation, share the data template, and schedule a short onboarding call if you want one.',
    clientNoteLead: 'Already a platform client?',
    clientNoteText:
      ' You are automatically invited each cycle — submit directly through Data Ingestion in your workspace.',
    takeaway:
      'Organizations that join the survey do not need a platform subscription — participation is open, and complete submitters receive their results free.',
  },
  form: {
    title: 'Participation request',
    requiredNote: 'Fields marked * are required.',
    fields: {
      firstName: 'First name',
      lastName: 'Last name',
      jobTitle: 'Job title',
      email: 'Business email',
      organization: 'Organization',
      country: 'Country',
      industry: 'Industry',
      headcount: 'Employee headcount',
      cycle: 'Cycle of interest',
    },
    selectPlaceholder: 'Select…',
    industries: {
      hrTech: 'HR Tech / SaaS',
      fintech: 'Fintech',
      web3: 'Web3 / Digital Assets',
      professionalServices: 'Professional Services',
      financialServices: 'Financial Services',
      technologyOther: 'Technology — Other',
      other: 'Other',
    },
    registrationOpenSuffix: ' (registration open)',
    allCycles: 'All 2027 cycles',
    consent:
      "I agree to be contacted about survey participation, and I understand submitted data is used only in anonymized, aggregated form under CryptoPayScale's confidentiality protocols.",
    submit: 'Request participation →',
    directPrefix: 'Or write to us directly: ',
    success: {
      title: 'Request prepared ✓',
      bodyBeforeInbox: 'Your email app has opened with the participation request addressed to ',
      bodyAfterInbox:
        '. Send it, and our benchmarking team will come back to you within two business days.',
      retryPrefix: 'Nothing opened? ',
      retryLink: 'Open the email again',
      retryMiddle: ' or write to ',
      retrySuffix: ' directly.',
      edit: 'Edit the request',
    },
  },
  finalCta: {
    title: { lead: 'The best benchmark is the one ', accent: "you're in", trail: '.' },
    text: 'Every participating organization deepens the dataset — and gets a sharper answer back. Join the next cycle, or see the platform your results will live in.',
    primary: 'Register to participate →',
    secondary: 'Open the platform',
  },
};
