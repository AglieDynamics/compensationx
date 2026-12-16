import { describe, expect, it } from 'vitest';
import type { Employee, JobArchitecture } from '@/domain/employee';
import type { FeedBundle, FeedDashboard, FeedSublevel } from '@/lib/cpsFeed';
import {
  cpsPositionSummary,
  cpsValueAt,
  firmVsMarket,
  fromUsdAnnual,
  marketPosition,
  pickDashboard,
  slottingCoverage,
  toUsdAnnual,
} from './cpsMarket';
import { CPS_JOBS } from './cps';

const p4 = CPS_JOBS.find((j) => j.lvl === 'P4')!;
const p2 = CPS_JOBS.find((j) => j.lvl === 'P2')!;

const cell = (sublevel: string, p25: number, median: number, p75: number, pulse = false): FeedSublevel => ({
  sublevel,
  careerLevel: null,
  spine: sublevel === 'P2' ? 7 : 9,
  market: { min: pulse ? null : p25 * 0.8, p25, median, p75, max: pulse ? null : p75 * 1.2, average: median },
  samples: { firms: 6, incumbents: 40 },
});

const dash = (lens: 'record' | 'pulse', component = 'Basic Salary'): FeedDashboard => ({
  schema: 'cps.platform.summary-dashboard/1',
  cycleId: 'Q4-2026',
  catalogVersion: '1.0',
  lens,
  country: null,
  component,
  weighting: 'firm',
  participatingFirms: 6,
  marketIncumbents: 80,
  careerLevels: [],
  sublevels: [cell('P2', 50_000, 60_000, 70_000, lens === 'pulse'), cell('P4', 100_000, 120_000, 140_000, lens === 'pulse')],
});

const ja = (family: string, level: Employee['level'], code?: string, flagged?: boolean): JobArchitecture => ({
  id: `${family}-${level}`,
  jobFamily: family,
  level,
  grade: 'G',
  geography: 'HQ',
  benchmarkJobCode: code,
  benchmarkFlagged: flagged,
  benchmarkMatchConfidence: { value: 0.9, provenance: 'ENTERED' },
});

const emp = (id: string, family: string, level: Employee['level'], basePay: number): Employee => ({
  id,
  displayName: id,
  jobFamily: family,
  level,
  grade: 'G',
  geography: 'HQ',
  businessUnit: 'BU',
  basePay,
  fte: 1,
});

describe('CPS market wiring', () => {
  it('converts k/yr in the dataset currency to USD and back', () => {
    expect(toUsdAnnual(100, 'USD', 0.5)).toBe(100_000);
    expect(toUsdAnnual(100, 'GND', 0.5)).toBe(50_000);
    expect(toUsdAnnual(100, 'GND', 0)).toBeNull();
    expect(fromUsdAnnual(50_000, 'GND', 0.5)).toBe(100);
  });

  it('positions pay against a published cell', () => {
    const c = cell('P4', 100_000, 120_000, 140_000);
    expect(marketPosition(90_000, c).band).toBe('below');
    expect(marketPosition(120_000, c)).toMatchObject({ band: 'within', percentile: 50, compa: 1 });
    expect(marketPosition(130_000, c).percentile).toBe(63);
    expect(marketPosition(200_000, c)).toMatchObject({ band: 'above', percentile: 90 });
    expect(marketPosition(120_000, undefined).band).toBeNull();
  });

  it('interpolates percentiles and clamps to what the lens publishes', () => {
    const rec = cell('P4', 100_000, 120_000, 140_000);
    expect(cpsValueAt(rec, 0.5)).toBe(120_000);
    expect(cpsValueAt(rec, 0.6)).toBeCloseTo(128_000);
    expect(cpsValueAt(rec, 0.05)).toBe(80_000); // clamped to P10
    const pulse = cell('P4', 100_000, 120_000, 140_000, true);
    expect(cpsValueAt(pulse, 0.05)).toBe(100_000); // Pulse stops at P25
  });

  it('picks the requested lens/component, falling back to Record', () => {
    const b = { dashboards: [dash('record'), dash('pulse'), dash('record', 'TCC')] } as unknown as FeedBundle;
    expect(pickDashboard(b, 'pulse')?.lens).toBe('pulse');
    expect(pickDashboard(b, 'pulse', 'TCC')?.lens).toBe('record');
    expect(pickDashboard(null)).toBeUndefined();
  });

  it('groups slotted employees by CPS level against the market', () => {
    const arch = [ja('Eng', 'M', p4.code), ja('Ops', 'An', p2.code, true), ja('Strategy', 'As')];
    const people = [emp('a', 'Eng', 'M', 100), emp('b', 'Eng', 'M', 140), emp('c', 'Ops', 'An', 40), emp('d', 'Strategy', 'As', 70)];
    const rows = firmVsMarket(people, arch, dash('record'), 'GND', 1);
    expect(rows.map((r) => r.cpsLevel)).toEqual(['P2', 'P4']);
    const r4 = rows.find((r) => r.cpsLevel === 'P4')!;
    expect(r4).toMatchObject({ employees: 2, firmMedianUsd: 120_000, flaggedRoles: 0 });
    expect(r4.position.compa).toBe(1);
    expect(rows.find((r) => r.cpsLevel === 'P2')!.flaggedRoles).toBe(1);

    expect(slottingCoverage(arch, people)).toEqual({ roles: 3, slotted: 2, flagged: 1, employees: 4, employeesSlotted: 3 });
    expect(cpsPositionSummary(people, arch, dash('record'), 'GND', 1)).toMatchObject({ compared: 3, below: 1, within: 2, above: 0 });
  });

  it('reads the flag from the slot note for slots saved before the explicit field', () => {
    const legacy = { ...ja('Eng', 'M', p4.code), benchmarkMatchConfidence: { value: 0.8, provenance: 'ENTERED' as const, note: 'CPS content match · FLAGGED for review' } };
    delete legacy.benchmarkFlagged;
    expect(slottingCoverage([legacy], []).flagged).toBe(1);
  });
});
