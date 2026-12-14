/**
 * Dual-lens publication (Module Design §7).
 *
 * Benchmark of Record — organizational (T1) + verified individual (T2) data;
 * firm- and incumbent-weighted; min–max, P25/P50/P75. The default lens.
 * Market Pulse — verified + attested individuals (T2 + T3); incumbent-weighted
 * only; P25/P50/P75 only; always badged and never merged into record cuts.
 * When the two lenses diverge in a cell, the divergence is surfaced as a
 * signal: the market is moving faster than the last cycle captured.
 */

import type { Component, Period } from '@/domain/components';
import { LEVELS, subLevelsOf, type SubLevel } from '@/domain/levels';
import { percentileKey, type ComponentTable, type Dataset, type SubLevelData } from '@/domain/types';
import { marketValueAtPercentile } from './benchmark';

/** |pulse ÷ record − 1| at or above this flags a divergence signal. */
export const DIVERGENCE_THRESHOLD = 0.05;

/** Pulse publishes only these percentiles. */
export const PULSE_PERCENTILES = [0.25, 0.5, 0.75] as const;

export interface ResolvedPulse {
  table: ComponentTable;
  illustrative: boolean;
  note?: string;
}

const PULSE_KEYS = new Set(PULSE_PERCENTILES.map(percentileKey));

/** Strip a row down to what the Pulse lens may publish (no extremes, no firm counts). */
export function toPulseRow(row: SubLevelData): SubLevelData {
  const percentiles: Record<string, number | null> = {};
  for (const [k, v] of Object.entries(row.percentiles)) if (PULSE_KEYS.has(k)) percentiles[k] = v;
  return {
    subLevel: row.subLevel,
    firm: row.firm,
    market: {
      firms: null,
      incumbents: row.market.incumbents ?? null,
      min: null,
      max: null,
      mean: null,
      midpoint: null,
      median: percentiles[percentileKey(0.5)] ?? null,
    },
    percentiles,
  };
}

/**
 * Illustrative pulse shaping for the demo seed only: the record curve moved by
 * a level-graded drift (junior roles reprice fastest), so the lens and its
 * divergence signal can be explored before live pulse cells are released.
 */
const DEMO_DRIFT: Record<string, number> = { An: 0.068, As: 0.054, M: 0.041, SM: 0.022, Pr: -0.012 };

function illustrativePulse(record: ComponentTable): ComponentTable {
  const rows: Partial<Record<SubLevel, SubLevelData>> = {};
  for (const level of LEVELS) {
    for (const sl of subLevelsOf(level)) {
      const row = record.rows[sl];
      if (!row) continue;
      const drift = 1 + (DEMO_DRIFT[level] ?? 0);
      const shaped: SubLevelData = {
        ...row,
        percentiles: Object.fromEntries(
          Object.entries(row.percentiles).map(([k, v]) => [k, v == null ? null : +(v * drift).toFixed(2)]),
        ),
      };
      rows[sl] = toPulseRow(shaped);
    }
  }
  return {
    weighting: 'INCUMBENT',
    period: record.period,
    component: record.component,
    unit: record.unit,
    rows,
    derived: true,
    note: 'Illustrative Market Pulse — demo shaping of the record curve, not observed data.',
  };
}

/**
 * The Market Pulse table for a period × component, if the dataset carries one.
 * The bundled demo seed gets an illustrative pulse so the lens can be explored;
 * uploaded datasets show pulse only when they actually contain it.
 */
export function resolvePulse(
  ds: Dataset,
  source: 'seed' | 'uploaded',
  period: Period,
  component: Component,
): ResolvedPulse | null {
  const live = ds.pulseLens?.tables.find((t) => t.period === period && t.component === component);
  if (live) return { table: live, illustrative: ds.pulseLens!.illustrative, note: ds.pulseLens!.note };
  if (source !== 'seed' || component === 'BONUS_PCT') return null;
  const record =
    ds.tables.find((t) => t.weighting === 'INCUMBENT' && t.period === period && t.component === component) ??
    ds.tables.find((t) => t.period === period && t.component === component);
  if (!record) return null;
  const table = illustrativePulse(record);
  return { table, illustrative: true, note: table.note };
}

/** Pulse value at a percentile — only inside the published P25–P75 band, never extrapolated. */
export function pulseValueAt(row: SubLevelData | undefined, p: number): number | null {
  if (!row || p < PULSE_PERCENTILES[0] - 1e-9 || p > PULSE_PERCENTILES[2] + 1e-9) return null;
  return marketValueAtPercentile(row.percentiles, p);
}

export type DivergenceSignal = 'pulse-above' | 'pulse-below' | 'aligned';

export interface DivergenceRow {
  subLevel: SubLevel;
  recordMedian: number | null;
  pulseMedian: number | null;
  deltaPct: number | null;
  signal: DivergenceSignal | null;
}

/** Median-to-median divergence between the lenses, per sublevel. */
export function lensDivergence(
  record: ComponentTable | undefined,
  pulse: ComponentTable | undefined,
  subLevels: readonly SubLevel[],
): DivergenceRow[] {
  return subLevels.map((sl) => {
    const r = record?.rows[sl];
    const p = pulse?.rows[sl];
    const recordMedian = r ? marketValueAtPercentile(r.percentiles, 0.5) : null;
    const pulseMedian = p ? marketValueAtPercentile(p.percentiles, 0.5) : null;
    const deltaPct = recordMedian && pulseMedian != null ? pulseMedian / recordMedian - 1 : null;
    const signal: DivergenceSignal | null =
      deltaPct == null
        ? null
        : deltaPct >= DIVERGENCE_THRESHOLD
          ? 'pulse-above'
          : deltaPct <= -DIVERGENCE_THRESHOLD
            ? 'pulse-below'
            : 'aligned';
    return { subLevel: sl, recordMedian, pulseMedian, deltaPct, signal };
  });
}
