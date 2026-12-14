/**
 * CryptoPayScale job architecture inside the platform (Module Design §3, §5).
 *
 * One CPS benchmark code per record — CPS-MMM.FF.AAFF.LL — drawn from the
 * versioned catalog shared with the Benchmark Collection & Job Slotting
 * Module. The 21-level career grid sits beneath the platform's familiar
 * display labels (Analyst … Principal); dashboards keep their axis while the
 * grid gains precision. Matching and leveling reuse the module's engine
 * verbatim, so a slot here means exactly what it means in the module.
 */

import catalogJson from '@/data/cps/catalog.v1.0.json';
import levelsJson from '@/data/cps/levels.v1.0.json';
import questionsJson from '@/data/cps/leveling-questions.v1.0.json';
import { LEVEL_LABELS, type Level } from '@/domain/levels';
import {
  bandOf,
  createMatcher,
  deriveLevel as engineDeriveLevel,
  MATCH_BANDS,
  PUBLICATION_RULES,
  type EngineMatch,
  type MatchBand,
} from './cps-engine.js';

export { MATCH_BANDS, bandOf, type MatchBand };

export interface CpsJob {
  code: string;
  title: string;
  mod: string;
  fn: string;
  area: string;
  lvl: string;
  desc: string;
}

export type CpsStream = 'S' | 'P' | 'M' | 'E';

export interface CpsLevel {
  id: string;
  stream: CpsStream;
  name: string;
  spine: number;
}

export interface LevelingFactor {
  f: string;
  opts: [string, number][];
}

export const CPS_CATALOG_VERSION: string = catalogJson.catalogVersion;
export const CPS_CURRENCY: string = catalogJson.currency;
export const CPS_MODULES: Record<string, string> = catalogJson.modules;
export const CPS_JOBS: readonly CpsJob[] = catalogJson.jobs as CpsJob[];
export const CPS_LEVELS: readonly CpsLevel[] = levelsJson.levels as CpsLevel[];
export const LEVELING_FACTORS: readonly LevelingFactor[] = (questionsJson as unknown as { factors: LevelingFactor[] }).factors;

export const CPS_STREAMS: { id: CpsStream; label: string }[] = [
  { id: 'E', label: 'Executive' },
  { id: 'M', label: 'Management' },
  { id: 'P', label: 'Professional' },
  { id: 'S', label: 'Support' },
];

const LEVEL_BY_ID = new Map(CPS_LEVELS.map((l) => [l.id, l]));
const JOB_BY_CODE = new Map(CPS_JOBS.map((j) => [j.code, j]));

export const cpsLevel = (id: string): CpsLevel | undefined => LEVEL_BY_ID.get(id);
export const cpsJob = (code: string | undefined | null): CpsJob | undefined =>
  code ? JOB_BY_CODE.get(code) : undefined;

/**
 * Display mapping (design §3): Analyst P1–P2 · Associate P3 · Manager P4/M1–M3 ·
 * Senior Manager P5/M4–M5 · Principal P6+/M6. Executive (E1–E3) and Support
 * (S1–S5) sit outside the platform's five-level axis.
 */
export type DisplayLevel = Level | 'Ex' | 'Su';

const CPS_TO_DISPLAY: Record<string, DisplayLevel> = {
  S1: 'Su', S2: 'Su', S3: 'Su', S4: 'Su', S5: 'Su',
  P1: 'An', P2: 'An',
  P3: 'As',
  P4: 'M', M1: 'M', M2: 'M', M3: 'M',
  P5: 'SM', M4: 'SM', M5: 'SM',
  P6: 'Pr', P7: 'Pr', M6: 'Pr',
  E1: 'Ex', E2: 'Ex', E3: 'Ex',
};

export const DISPLAY_LABELS: Record<DisplayLevel, string> = {
  ...LEVEL_LABELS,
  Ex: 'Executive',
  Su: 'Support',
};

export function displayLevelOf(cpsLevelId: string): DisplayLevel | null {
  return CPS_TO_DISPLAY[cpsLevelId] ?? null;
}

/** The platform level a CPS level prices against, or null when it is off the five-level axis. */
export function platformLevelOf(cpsLevelId: string): Level | null {
  const d = displayLevelOf(cpsLevelId);
  return d && d !== 'Ex' && d !== 'Su' ? d : null;
}

/** CPS grid levels that display as a given platform level (e.g. M → P4, M1, M2, M3). */
export function cpsLevelsFor(level: Level): string[] {
  return CPS_LEVELS.filter((l) => CPS_TO_DISPLAY[l.id] === level).map((l) => l.id);
}

/** "P4 · Manager" — the level chip used across the platform. */
export function levelChipLabel(cpsLevelId: string): string {
  const d = displayLevelOf(cpsLevelId);
  return d ? `${cpsLevelId} · ${DISPLAY_LABELS[d]}` : cpsLevelId;
}

/** Parse CPS-MMM.FF.AAFF.LL into its layers. */
export function parseCpsCode(code: string): { module: string; fn: string; areaFocus: string; level: string } | null {
  const m = /^CPS-([A-Z]{3})\.([A-Z]{2})\.([A-Z0-9]{2,4})\.([A-Z]\d)$/.exec(code);
  return m ? { module: m[1]!, fn: m[2]!, areaFocus: m[3]!, level: m[4]! } : null;
}

/* ------------------------------- Slotting -------------------------------- */

/** Content-match minimum, in characters, before a description is scored (as in the module wizard). */
export const MIN_DESCRIPTION_CHARS = 30;

let matcher: ReturnType<typeof createMatcher<CpsJob>> | null = null;
function getMatcher() {
  matcher ??= createMatcher<CpsJob>(CPS_JOBS as CpsJob[]);
  return matcher;
}

export type CpsMatch = EngineMatch<CpsJob>;

/**
 * Content test (design §5): score a role description against catalog job
 * descriptions, title-agnostic. ≥75 auto-confirms, 60–74 goes to review,
 * <60 resolves leveling-first. Content decides the ranking; `preferLevels`
 * only guarantees the best candidates on those grid levels are listed too.
 */
export function matchRole(
  description: string,
  opts: { titleHint?: string; topN?: number; preferLevels?: string[] } = {},
): CpsMatch[] {
  const topN = opts.topN ?? 5;
  if (description.trim().length < MIN_DESCRIPTION_CHARS) return [];
  const all = getMatcher()(description, opts.titleHint ?? '', CPS_JOBS.length);
  const top = all.slice(0, topN);
  const prefer = opts.preferLevels?.length ? new Set(opts.preferLevels) : null;
  if (!prefer || top.some((m) => prefer.has(m.job.lvl))) return top;
  const extra = all.filter((m) => prefer.has(m.job.lvl)).slice(0, 2);
  return [...top.slice(0, Math.max(0, topN - extra.length)), ...extra];
}

/** Lower-case and flatten punctuation so 'smart contract' finds 'Smart-Contract'. */
export function searchText(s: string): string {
  return s.toLowerCase().replace(/[-·_/.,()&]+/g, ' ').replace(/\s+/g, ' ');
}

/** Leveling test (design §5): six factor answers → stream-level. */
export function deriveLevel(answers: number[]): string {
  return engineDeriveLevel(answers);
}

/** Spine distance between two grid levels. */
export function spineDistance(a: string, b: string): number | null {
  const la = LEVEL_BY_ID.get(a);
  const lb = LEVEL_BY_ID.get(b);
  return la && lb ? Math.abs(la.spine - lb.spine) : null;
}

export const LEVEL_AGREEMENT_MAX_SPINE_STEPS: number = PUBLICATION_RULES.levelAgreementMaxSpineSteps;

/** True when the derived level agrees with the slotted job's level within the allowed step. */
export function levelsAgree(slotted: string, derived: string): boolean {
  const d = spineDistance(slotted, derived);
  return d != null && d <= LEVEL_AGREEMENT_MAX_SPINE_STEPS;
}

export const BAND_LABELS: Record<MatchBand, string> = {
  auto: 'Auto-confirm ≥75%',
  review: 'Review 60–74%',
  leveling: 'Leveling-first <60%',
};
