/** Types for the shared CPS Benchmark Engine (cps-engine.js, copied verbatim from the Benchmark Module). */
export interface EngineJob {
  code: string;
  title: string;
  mod: string;
  fn: string;
  area: string;
  lvl: string;
  desc: string;
}
export type MatchBand = 'auto' | 'review' | 'leveling';
export interface EngineMatch<J extends EngineJob = EngineJob> {
  job: J;
  pct: number;
  band: MatchBand;
}
export const MATCH_BANDS: Readonly<{ AUTO: number; REVIEW: number }>;
export const PUBLICATION_RULES: Readonly<{
  record: { minCompanies: number; minIncumbents: number; dominanceCapPct: number; weighting: string[] };
  pulse: { minCompanies: number; minIncumbents: number; dominanceCapPct: number; weighting: string[] };
  levelAgreementMaxSpineSteps: number;
}>;
export function bandOf(pct: number): MatchBand;
export function createMatcher<J extends EngineJob>(
  catalog: J[],
): (description: string, titleHint?: string, topN?: number) => EngineMatch<J>[];
export function deriveLevel(answers: number[]): string;
