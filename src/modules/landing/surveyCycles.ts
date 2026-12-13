/** A survey edition: one six-week collection window and its publication date. */
export interface SurveyCycle {
  edition: string;
  collection: string;
  published: string;
  /** Status pill text, e.g. "Registration open" or "Opens March 2027". */
  status: string;
  registrationOpen: boolean;
}

/** 2027 editions — drives both the timing table and the form's cycle-of-interest options. */
export const SURVEY_CYCLES: readonly SurveyCycle[] = [
  {
    edition: 'Q1 2027 Edition',
    collection: 'January – mid-February 2027',
    published: 'End of March 2027',
    status: 'Registration open',
    registrationOpen: true,
  },
  {
    edition: 'Q2 2027 Edition',
    collection: 'April – mid-May 2027',
    published: 'End of June 2027',
    status: 'Opens March 2027',
    registrationOpen: false,
  },
  {
    edition: 'Q3 2027 Edition',
    collection: 'July – mid-August 2027',
    published: 'End of September 2027',
    status: 'Opens June 2027',
    registrationOpen: false,
  },
  {
    edition: 'Q4 2027 Refresh',
    collection: 'October – mid-November 2027',
    published: 'Mid-December 2027',
    status: 'Opens September 2027',
    registrationOpen: false,
  },
];

export const ALL_CYCLES_OPTION = 'All 2027 cycles';
