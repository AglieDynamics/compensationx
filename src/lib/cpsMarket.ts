/**
 * Wires CPS job slotting to the CryptoPayScale market feed.
 *
 * A role slotted onto a CPS benchmark code carries a CPS level (e.g. P4); the
 * feed publishes P25/P50/P75 (and P10/P90 on the Record lens) per CPS level.
 * This module joins the two: firm pay → USD → position against the cell.
 *
 * Currency: employee pay is held in the dataset currency in thousands per year
 * (GND k/yr for the sample). The feed is USD per year. Conversion uses the
 * `fxToUsd` assumption (USD per one unit of the dataset currency); when the
 * dataset is already USD the rate is 1 and the comparison is not modeled.
 */

import type { Employee, JobArchitecture } from '@/domain/employee';
import type { FeedBundle, FeedDashboard, FeedLens, FeedSublevel } from '@/lib/cpsFeed';
import { cpsJob } from '@/lib/cps';

export const CPS_DEFAULT_COMPONENT = 'Basic Salary';

/** Join key between an employee and their job-architecture role. */
export const roleKey = (jobFamily: string, level: string) => `${jobFamily}|${level}`;

export interface RoleSlot {
  code: string;
  lvl: string;
  title: string;
  pct: number | null;
  flagged: boolean;
}

/** True when the slot's two tests disagreed (carried into review, not blocked). */
export function isSlotFlagged(j: JobArchitecture): boolean {
  return j.benchmarkFlagged ?? Boolean(j.benchmarkMatchConfidence.note?.includes('FLAGGED'));
}

/** Slotted roles keyed by family|level. Unslotted or unknown codes are skipped. */
export function slotsByRole(ja: JobArchitecture[]): Map<string, RoleSlot> {
  const m = new Map<string, RoleSlot>();
  for (const j of ja) {
    const job = cpsJob(j.benchmarkJobCode);
    if (!job) continue;
    const pct = j.benchmarkMatchConfidence.provenance === 'ASSUMED' ? null : Math.round(j.benchmarkMatchConfidence.value * 100);
    m.set(roleKey(j.jobFamily, j.level), { code: job.code, lvl: job.lvl, title: job.title, pct, flagged: isSlotFlagged(j) });
  }
  return m;
}

export interface SlottingCoverage {
  roles: number;
  slotted: number;
  flagged: number;
  employees: number;
  employeesSlotted: number;
}

export function slottingCoverage(ja: JobArchitecture[], employees: Employee[]): SlottingCoverage {
  const slots = slotsByRole(ja);
  return {
    roles: ja.length,
    slotted: slots.size,
    flagged: [...slots.values()].filter((s) => s.flagged).length,
    employees: employees.length,
    employeesSlotted: employees.filter((e) => slots.has(roleKey(e.jobFamily, e.level))).length,
  };
}

/** Pick the dashboard for a lens/component, falling back to Record, then anything. */
export function pickDashboard(
  bundle: FeedBundle | null | undefined,
  lens: FeedLens = 'record',
  component: string = CPS_DEFAULT_COMPONENT,
): FeedDashboard | undefined {
  const ds = bundle?.dashboards ?? [];
  return (
    ds.find((d) => d.lens === lens && d.component === component) ??
    ds.find((d) => d.lens === 'record' && d.component === component) ??
    ds.find((d) => d.component === component) ??
    ds[0]
  );
}

export function cellFor(dash: FeedDashboard | undefined, cpsLevel: string): FeedSublevel | undefined {
  return dash?.sublevels.find((s) => s.sublevel === cpsLevel);
}

/** USD per year from an amount in thousands of the dataset currency per year. */
export function toUsdAnnual(amountK: number, currency: string, fxToUsd: number): number | null {
  if (!Number.isFinite(amountK)) return null;
  if (currency.toUpperCase() === 'USD') return amountK * 1000;
  if (!(fxToUsd > 0)) return null;
  return amountK * 1000 * fxToUsd;
}

/** Whether a USD comparison depends on the entered exchange rate. */
export const isFxModeled = (currency: string) => currency.toUpperCase() !== 'USD';

export type MarketBand = 'below' | 'within' | 'above';

export interface MarketPosition {
  compa: number | null; // pay / market median
  band: MarketBand | null; // vs the P25–P75 range
  percentile: number | null; // interpolated, clamped to the published points
}

/** Position of a USD annual amount against one published cell. */
export function marketPosition(payUsd: number | null, cell: FeedSublevel | undefined): MarketPosition {
  if (payUsd == null || !cell) return { compa: null, band: null, percentile: null };
  const { min, p25, median, p75, max } = cell.market;
  const compa = median ? payUsd / median : null;
  const band: MarketBand | null =
    p25 != null && payUsd < p25 ? 'below' : p75 != null && payUsd > p75 ? 'above' : p25 != null && p75 != null ? 'within' : null;
  const raw: [number, number | null][] = [
    [10, min],
    [25, p25],
    [50, median],
    [75, p75],
    [90, max],
  ];
  const pts = raw.filter((x): x is [number, number] => x[1] != null);
  let percentile: number | null = null;
  if (pts.length >= 2) {
    const first = pts[0]!;
    const last = pts[pts.length - 1]!;
    if (payUsd <= first[1]) percentile = first[0];
    else if (payUsd >= last[1]) percentile = last[0];
    else
      for (let i = 0; i < pts.length - 1; i++) {
        const [pa, va] = pts[i]!;
        const [pb, vb] = pts[i + 1]!;
        if (payUsd >= va && payUsd <= vb) {
          percentile = Math.round(pa + ((payUsd - va) / (vb - va || 1)) * (pb - pa));
          break;
        }
      }
  }
  return { compa, band, percentile };
}

const median = (xs: number[]) => {
  if (!xs.length) return null;
  const a = [...xs].sort((x, y) => x - y);
  const m = a.length >> 1;
  return a.length % 2 ? a[m]! : (a[m - 1]! + a[m]!) / 2;
};

export interface FirmLevelRow {
  cpsLevel: string;
  roles: string[]; // CPS codes slotted at this level
  flaggedRoles: number;
  employees: number;
  firmMedianUsd: number | null;
  cell: FeedSublevel | undefined;
  position: MarketPosition;
}

/**
 * Firm vs CryptoPayScale market by CPS level, from slotted roles only.
 * `pay` selects the employee amount compared (k/yr, dataset currency) and
 * should match the feed component (base for Basic Salary, base+bonus for TCC).
 */
export function firmVsMarket(
  employees: Employee[],
  ja: JobArchitecture[],
  dash: FeedDashboard | undefined,
  currency: string,
  fxToUsd: number,
  pay: (e: Employee) => number = (e) => e.basePay,
): FirmLevelRow[] {
  const slots = slotsByRole(ja);
  const byLevel = new Map<string, { codes: Set<string>; flagged: Set<string>; pays: number[] }>();
  for (const s of slots.values()) {
    const g = byLevel.get(s.lvl) ?? { codes: new Set(), flagged: new Set(), pays: [] };
    g.codes.add(s.code);
    if (s.flagged) g.flagged.add(s.code);
    byLevel.set(s.lvl, g);
  }
  for (const e of employees) {
    const s = slots.get(roleKey(e.jobFamily, e.level));
    if (!s) continue;
    const usd = toUsdAnnual(pay(e), currency, fxToUsd);
    if (usd != null) byLevel.get(s.lvl)!.pays.push(usd);
  }
  const spine = new Map((dash?.sublevels ?? []).map((s) => [s.sublevel, s.spine]));
  return [...byLevel.entries()]
    .map(([cpsLevel, g]) => {
      const cell = cellFor(dash, cpsLevel);
      const firmMedianUsd = median(g.pays);
      return {
        cpsLevel,
        roles: [...g.codes],
        flaggedRoles: g.flagged.size,
        employees: g.pays.length,
        firmMedianUsd,
        cell,
        position: marketPosition(firmMedianUsd, cell),
      };
    })
    .sort((a, b) => (spine.get(a.cpsLevel) ?? 99) - (spine.get(b.cpsLevel) ?? 99) || a.cpsLevel.localeCompare(b.cpsLevel));
}

export interface SlottedPay {
  id: string;
  name: string;
  cpsLevel: string;
  payUsd: number;
  cell: FeedSublevel;
}

/** Each slotted employee whose CPS level is published, with pay in USD. */
export function slottedPay(
  employees: Employee[],
  ja: JobArchitecture[],
  dash: FeedDashboard | undefined,
  currency: string,
  fxToUsd: number,
  pay: (e: Employee) => number = (e) => e.basePay,
): SlottedPay[] {
  const slots = slotsByRole(ja);
  return employees.flatMap((e) => {
    const s = slots.get(roleKey(e.jobFamily, e.level));
    const cell = s ? cellFor(dash, s.lvl) : undefined;
    const payUsd = toUsdAnnual(pay(e), currency, fxToUsd);
    return s && cell && payUsd != null ? [{ id: e.id, name: e.displayName, cpsLevel: s.lvl, payUsd, cell }] : [];
  });
}

export interface SpinePoint {
  spine: number;
  levels: string[];
  market: Pick<FeedSublevel['market'], 'min' | 'p25' | 'median' | 'p75' | 'max'>;
}

/** Market curve along the CPS spine; levels on the same step (e.g. P4/M2) are averaged. */
export function spineCurve(dash: FeedDashboard | undefined): SpinePoint[] {
  const by = new Map<number, FeedSublevel[]>();
  for (const s of dash?.sublevels ?? []) by.set(s.spine, [...(by.get(s.spine) ?? []), s]);
  return [...by.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([spine, cells]) => {
      const avg = (key: keyof SpinePoint['market']) => {
        const xs = cells.map((c) => c.market[key]).filter((v): v is number => v != null);
        return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null;
      };
      return {
        spine,
        levels: cells.map((c) => c.sublevel),
        market: { min: avg('min'), p25: avg('p25'), median: avg('median'), p75: avg('p75'), max: avg('max') },
      };
    });
}

/** Employee amount matching a feed component (k/yr). */
export function payForComponent(component: string): (e: Employee) => number {
  if (/tcc|total cash/i.test(component)) return (e) => e.basePay + (e.bonusTarget ?? 0);
  return (e) => e.basePay;
}

export const usdFmt = (v: number | null | undefined) =>
  v == null ? '—' : new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(v);

/**
 * Value at a percentile (0..1) from one published cell, by linear interpolation
 * between the published points; clamped to the outermost published point (the
 * feed never publishes beyond P10/P90, and Pulse stops at P25/P75).
 */
export function cpsValueAt(cell: FeedSublevel | undefined, percentile: number): number | null {
  if (!cell) return null;
  const { min, p25, median: med, p75, max } = cell.market;
  const raw: [number, number | null][] = [
    [0.1, min],
    [0.25, p25],
    [0.5, med],
    [0.75, p75],
    [0.9, max],
  ];
  const pts = raw.filter((x): x is [number, number] => x[1] != null);
  if (!pts.length) return null;
  if (percentile <= pts[0]![0]) return pts[0]![1];
  if (percentile >= pts[pts.length - 1]![0]) return pts[pts.length - 1]![1];
  for (let i = 0; i < pts.length - 1; i++) {
    const [pa, va] = pts[i]!;
    const [pb, vb] = pts[i + 1]!;
    if (percentile >= pa && percentile <= pb) return va + ((percentile - pa) / (pb - pa)) * (vb - va);
  }
  return null;
}

/** USD per year → thousands of the dataset currency per year. */
export function fromUsdAnnual(usd: number | null, currency: string, fxToUsd: number): number | null {
  if (usd == null) return null;
  if (currency.toUpperCase() === 'USD') return usd / 1000;
  if (!(fxToUsd > 0)) return null;
  return usd / 1000 / fxToUsd;
}

export interface CpsPositionSummary {
  compared: number; // slotted employees whose CPS level is published
  below: number;
  within: number;
  above: number;
  avgCompa: number | null;
}

/** Per-employee base pay vs their slotted CPS cell, summarised (Control Tower). */
export function cpsPositionSummary(
  employees: Employee[],
  ja: JobArchitecture[],
  dash: FeedDashboard | undefined,
  currency: string,
  fxToUsd: number,
): CpsPositionSummary {
  const slots = slotsByRole(ja);
  const out: CpsPositionSummary = { compared: 0, below: 0, within: 0, above: 0, avgCompa: null };
  let compaSum = 0;
  let compaN = 0;
  for (const e of employees) {
    const s = slots.get(roleKey(e.jobFamily, e.level));
    const cell = s ? cellFor(dash, s.lvl) : undefined;
    if (!cell) continue;
    const pos = marketPosition(toUsdAnnual(e.basePay, currency, fxToUsd), cell);
    if (!pos.band) continue;
    out.compared++;
    out[pos.band]++;
    if (pos.compa != null) {
      compaSum += pos.compa;
      compaN++;
    }
  }
  out.avgCompa = compaN ? compaSum / compaN : null;
  return out;
}
