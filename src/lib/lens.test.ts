import { describe, expect, it } from 'vitest';
import { buildSeedDataset } from '@/data/seed';
import { selectTable } from '@/domain/types';
import { DIVERGENCE_THRESHOLD, lensDivergence, pulseValueAt, resolvePulse, toPulseRow } from './lens';

describe('dual-lens publication', () => {
  const ds = buildSeedDataset();
  const record = selectTable(ds, 'FIRM', 'TARGET', 'BASIC_SALARY')!;

  it('gives the demo seed an illustrative pulse and nothing to uploads without one', () => {
    const p = resolvePulse(ds, 'seed', 'TARGET', 'BASIC_SALARY');
    expect(p?.illustrative).toBe(true);
    expect(p?.table.weighting).toBe('INCUMBENT');
    expect(resolvePulse(ds, 'uploaded', 'TARGET', 'BASIC_SALARY')).toBeNull();
  });

  it('prefers live pulse cells over the illustrative shaping', () => {
    const live = { ...record, weighting: 'INCUMBENT' as const, rows: {} };
    const p = resolvePulse({ ...ds, pulseLens: { illustrative: false, tables: [live] } }, 'uploaded', 'TARGET', 'BASIC_SALARY');
    expect(p?.illustrative).toBe(false);
    expect(p?.table).toBe(live);
  });

  it('publishes P25/P50/P75 only — no extremes, no firm counts', () => {
    const row = toPulseRow(record.rows.M!);
    expect(Object.keys(row.percentiles).sort()).toEqual(['0.25', '0.50', '0.75']);
    expect(row.market.min).toBeNull();
    expect(row.market.max).toBeNull();
    expect(row.market.firms).toBeNull();
    expect(pulseValueAt(row, 0.9)).toBeNull();
    expect(pulseValueAt(row, 0.5)).toBe(row.market.median);
  });

  it('flags divergence at the threshold', () => {
    const pulse = resolvePulse(ds, 'seed', 'TARGET', 'BASIC_SALARY')!.table;
    const rows = lensDivergence(record, pulse, ['An', 'Pr']);
    expect(rows[0]!.deltaPct!).toBeGreaterThanOrEqual(DIVERGENCE_THRESHOLD);
    expect(rows[0]!.signal).toBe('pulse-above');
    expect(rows[1]!.signal).toBe('aligned');
  });
});
