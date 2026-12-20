import type { Unit } from '@/domain/components';
import { PERIOD_YEARS } from '@/domain/components';
import { axisTickFormatter, CHART } from '@/components/charts/chartTheme';
import { PercentileBandChart, type BandDot } from '@/components/charts/PercentileBandChart';
import { formatValue } from '@/lib/format';
import type { BoxPairRow } from './summaryModel';

/** Dots view of the target-vs-actual boxes: target-year bands, prior-year actual medians as dots. */
export function BandPairChart({ rows, unit }: { rows: BoxPairRow[]; unit: Unit }) {
  const hasTarget = rows.some((r) => r.target.median != null);
  return (
    <PercentileBandChart
      ariaLabel="Target market bands with prior-year actual medians by career level"
      points={rows.map((r, x) => {
        const box = hasTarget ? r.target : r.actual;
        return { x, label: r.label, low: box.min, p25: box.q1, p50: box.median, p75: box.q3, high: box.max };
      })}
      dots={
        hasTarget
          ? rows.flatMap((r, x): BandDot[] =>
              r.actual.median == null
                ? []
                : [{ id: r.level, x, value: r.actual.median, p25: r.target.q1, p50: r.target.median, title: `${PERIOD_YEARS.ACTUAL} actual · ${r.label}` }],
            )
          : []
      }
      extremes={[5, 95]}
      format={(v) => formatValue(v, unit)}
      formatTick={axisTickFormatter(unit)}
      unitLabel={unit === 'RATIO' ? '%' : 'GND k'}
      dotLabel={`${PERIOD_YEARS.ACTUAL} actual median`}
      dotColor={CHART.navy900}
      height={280}
    />
  );
}
