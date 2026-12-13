/** Landing sections reachable from the marketing nav, in display order. */
export const LANDING_SECTION_IDS = ['problem', 'products', 'frontier', 'roadmap', 'ecosystem'] as const;
export type LandingSectionId = (typeof LANDING_SECTION_IDS)[number];

/** Visible text of the shared marketing nav, footer and back-to-top control. */
export interface ChromeCopy {
  sections: Record<LandingSectionId, string>;
  survey: string;
  openPlatform: string;
  /** Accessible name of the mobile menu toggle. */
  menu: string;
  /** Accessible name of the back-to-top button. */
  backToTop: string;
  footerPreparedBy: string;
  footerTagline: string;
}

export const ENGLISH_CHROME_COPY: ChromeCopy = {
  sections: {
    problem: 'Why',
    products: 'Products',
    frontier: 'The Frontier',
    roadmap: 'Roadmap',
    ecosystem: 'Ecosystem',
  },
  survey: 'Survey',
  openPlatform: 'Open the platform',
  menu: 'Menu',
  backToTop: 'Back to top',
  footerPreparedBy: 'Prepared by',
  footerTagline: 'Strategy & Web3 Advisory',
};
