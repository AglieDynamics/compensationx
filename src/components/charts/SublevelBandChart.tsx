import { isAggregate, SUBLEVELS_20, subLevelLabel } from '@/domain/levels';
import type { Unit } from '@/domain/components';
import { formatValue } from '@/lib/format';
import { axisTickFormatter } from './chartTheme';
import { PercentileBandChart, type BandDot } from './PercentileBandChart';
import type { RangePoint } from './RangeChart';

const AGGREGATE_LABELS = new Set(SUBLEVELS_20.filter(isAggregate).map(subLevelLabel));

/**
 * Dots view of a RangeChart by sublevel: Your Firm median per sublevel over the
 * market bands. Level roll-ups are left out (they repeat the rungs and would
 * make the curve jump back) unless they are all there is.
 */
export function SublevelBandChart({ data, unit, targetLabel }: { data: RangePoint[]; unit: Unit; targetLabel: string }) {
  const rungs = data.filter((d) => !AGGREGATE_LABELS.has(d.name));
  const rows = rungs.some((d) => d.median != null) ? rungs : data;
  return (
    <PercentileBandChart
      ariaLabel="Your Firm median versus market percentile bands by sublevel"
      points={rows.map((d, x) => ({ x, label: d.name, low: d.min, p25: d.q1, p50: d.median, p75: d.q3, high: d.max, target: d.tmp }))}
      dots={rows.flatMap((d, x): BandDot[] =>
        d.firm == null || d.median == null ? [] : [{ id: d.name, x, value: d.firm, p25: d.q1, p50: d.median, title: `Your Firm median · ${d.name}` }],
      )}
      extremes={[5, 95]}
      format={(v) => formatValue(v, unit)}
      formatTick={axisTickFormatter(unit)}
      unitLabel={unit === 'RATIO' ? '%' : 'GND k'}
      dotLabel="Your Firm median"
      targetLabel={targetLabel}
      minWidth={560}
    />
  );
}
