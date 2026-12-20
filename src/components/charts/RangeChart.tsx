import type { ReactElement } from 'react';
import {
  CartesianGrid,
  ComposedChart,
  Customized,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { RagStatus } from '@/lib/benchmark';
import { formatValue } from '@/lib/format';
import type { Unit } from '@/domain/components';
import type { RangeView } from '@/store/useAppStore';
import { RAG_HEX } from '@/components/ui/RagBadge';
import { EmptyState } from '@/components/ui/EmptyState';
import { axisTickFormatter, CHART, paddedDomain } from './chartTheme';

export interface RangePoint {
  name: string;
  min: number | null;
  q1: number | null;
  median: number | null;
  q3: number | null;
  max: number | null;
  firm: number | null;
  tmp: number | null;
  rag: RagStatus | null;
}

interface RangeChartProps {
  data: RangePoint[];
  unit: Unit;
  height?: number;
  targetLabel?: string;
  /** Axis unit caption; defaults to the dataset unit (GND k / %). */
  unitLabel?: string;
  /** Market range only — hide the Your Firm and target series from the legend and tooltip. */
  marketOnly?: boolean;
  /** Percentiles the whiskers stand for (default 5th / 95th). */
  extremes?: [number, number];
  /** With marketOnly: still plot the firm series under this label (e.g. slotted roles). */
  firmLabel?: string;
  /** Box-and-whisker (default) or one dot per percentile. */
  view?: RangeView;
}

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

type AxisScale = ((v: string | number) => number) & { bandwidth?: () => number };
interface CustomizedLayerProps {
  xAxisMap?: Record<string, { scale?: AxisScale }>;
  yAxisMap?: Record<string, { scale?: (v: number) => number }>;
  offset?: { left: number; top: number; width: number; height: number };
}

export function RangeChart({ data, unit, height = 360, targetLabel = 'target', unitLabel, marketOnly = false, extremes = [5, 95], firmLabel, view = 'whisker' }: RangeChartProps) {
  const hasData = data.some(
    (d) => isNum(d.min) || isNum(d.max) || isNum(d.median) || isNum(d.firm) || isNum(d.tmp),
  );
  if (!hasData) {
    return <EmptyState compact message="No values to plot for this selection." />;
  }

  const allValues = data.flatMap((d) => [d.min, d.q1, d.median, d.q3, d.max, d.firm, d.tmp]);
  const domain = paddedDomain(allValues, { padFraction: 0.1 });
  const rotate = data.length > 8;
  const dots = view === 'dots';
  const hasExtremes = data.some((d) => isNum(d.min) || isNum(d.max));

  // Draws market box / whisker / median, aligned to Recharts' own x scale.
  const MarketRangeLayer = (props: CustomizedLayerProps): ReactElement => {
    const xScale = props.xAxisMap ? Object.values(props.xAxisMap)[0]?.scale : undefined;
    const yScale = props.yAxisMap ? Object.values(props.yAxisMap)[0]?.scale : undefined;
    const offset = props.offset;
    if (!xScale || !yScale || !offset || data.length === 0) return <g />;

    const band = typeof xScale.bandwidth === 'function' ? xScale.bandwidth() : 0;
    const step = band > 0 ? band : offset.width / data.length;
    const boxW = Math.min(step * 0.5, 30);

    return (
      <g>
        {data.map((d) => {
          const cx = xScale(d.name) + band / 2;
          if (!Number.isFinite(cx)) return null;
          const yOf = (v: number | null): number | null => (isNum(v) ? yScale(v) : null);
          const yMin = yOf(d.min);
          const yMax = yOf(d.max);
          const yQ1 = yOf(d.q1);
          const yQ3 = yOf(d.q3);
          const yMed = yOf(d.median);
          if (dots) {
            const ys = [yMin, yQ1, yMed, yQ3, yMax].filter(isNum);
            if (ys.length === 0) return null;
            return (
              <g key={d.name} data-range-dots>
                <line x1={cx} x2={cx} y1={Math.min(...ys)} y2={Math.max(...ys)} stroke={CHART.bandLight} strokeWidth={1} />
                {[yMin, yMax].map((y, i) => y != null && (
                  <circle key={`e${i}`} cx={cx} cy={y} r={3} fill="#ffffff" stroke={CHART.bandDark} strokeWidth={1.5} />
                ))}
                {[yQ1, yQ3].map((y, i) => y != null && <circle key={`q${i}`} cx={cx} cy={y} r={4} fill={CHART.bandDark} />)}
                {yMed != null && <circle cx={cx} cy={yMed} r={5} fill={CHART.navy700} />}
              </g>
            );
          }
          const capW = boxW * 0.32;
          return (
            <g key={d.name}>
              {yMin != null && yMax != null && (
                <>
                  <line x1={cx} x2={cx} y1={yMax} y2={yMin} stroke={CHART.bandDark} strokeWidth={1.25} />
                  <line x1={cx - capW} x2={cx + capW} y1={yMax} y2={yMax} stroke={CHART.bandDark} strokeWidth={1.25} />
                  <line x1={cx - capW} x2={cx + capW} y1={yMin} y2={yMin} stroke={CHART.bandDark} strokeWidth={1.25} />
                </>
              )}
              {yQ1 != null && yQ3 != null && (
                <rect
                  x={cx - boxW / 2}
                  y={Math.min(yQ1, yQ3)}
                  width={boxW}
                  height={Math.max(Math.abs(yQ1 - yQ3), 0.5)}
                  fill={CHART.bandLight}
                  stroke={CHART.bandDark}
                  strokeWidth={1}
                  rx={1.5}
                />
              )}
              {yMed != null && (
                <line x1={cx - boxW / 2} x2={cx + boxW / 2} y1={yMed} y2={yMed} stroke={CHART.navy700} strokeWidth={2} />
              )}
            </g>
          );
        })}
      </g>
    );
  };

  return (
    <div>
      <div style={{ width: '100%', height }}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 12, right: 16, bottom: rotate ? 28 : 8, left: 4 }}>
            <CartesianGrid stroke={CHART.grid} vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fontSize: rotate ? 10 : 11, fill: CHART.axis }}
              tickLine={false}
              axisLine={{ stroke: CHART.grid }}
              padding={{ left: 22, right: 22 }}
              interval={0}
              angle={rotate ? -35 : 0}
              textAnchor={rotate ? 'end' : 'middle'}
              height={rotate ? 48 : 24}
            />
            <YAxis
              domain={domain}
              tick={{ fontSize: 11, fill: CHART.axis }}
              tickLine={false}
              axisLine={false}
              width={46}
              tickFormatter={axisTickFormatter(unit)}
            />
            <Tooltip
              cursor={{ stroke: CHART.bandDark, strokeDasharray: '3 3' }}
              content={<RangeTooltip unit={unit} targetLabel={targetLabel} marketOnly={marketOnly} extremes={extremes} firmLabel={firmLabel} />}
            />
            <Customized component={MarketRangeLayer} />
            <Line
              type="linear"
              dataKey="tmp"
              stroke={CHART.tmp}
              strokeWidth={1.75}
              strokeDasharray="5 4"
              dot={false}
              connectNulls
              isAnimationActive={false}
              name={`Target (${targetLabel})`}
            />
            <Line
              type="linear"
              dataKey="firm"
              stroke={CHART.firm}
              strokeWidth={2}
              connectNulls={!firmLabel}
              isAnimationActive={false}
              name={firmLabel ?? 'Your Firm median'}
              dot={(p: { cx?: number; cy?: number; index?: number; payload?: RangePoint }) => {
                const { cx, cy, payload, index } = p;
                if (cx == null || cy == null || !payload || !isNum(payload.firm)) {
                  return <g key={`fd-${index ?? 0}`} />;
                }
                const color = payload.rag ? RAG_HEX[payload.rag] : CHART.firm;
                // A diamond keeps the firm apart from the market percentile dots.
                if (dots) {
                  return (
                    <path
                      key={`fd-${index ?? 0}`}
                      d={`M${cx},${cy - 6}L${cx + 6},${cy}L${cx},${cy + 6}L${cx - 6},${cy}Z`}
                      fill={color}
                      stroke="#ffffff"
                      strokeWidth={1.5}
                    />
                  );
                }
                return (
                  <circle
                    key={`fd-${index ?? 0}`}
                    cx={cx}
                    cy={cy}
                    r={4}
                    fill={color}
                    stroke="#ffffff"
                    strokeWidth={1.5}
                  />
                );
              }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <RangeLegend unit={unit} targetLabel={targetLabel} unitLabel={unitLabel} marketOnly={marketOnly} firmLabel={firmLabel} dots={dots} extremes={hasExtremes ? extremes : null} />
    </div>
  );
}

function RangeLegend({ unit, targetLabel, unitLabel, marketOnly, firmLabel, dots, extremes }: { unit: Unit; targetLabel: string; unitLabel?: string; marketOnly?: boolean; firmLabel?: string; dots: boolean; extremes: [number, number] | null }) {
  const firmMarker = dots ? 'rotate-45' : 'rounded-full';
  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 px-1 text-[0.72rem] text-muted">
      {dots ? (
        <>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: CHART.navy700 }} />
            Market median
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full" style={{ background: CHART.bandDark }} />
            Market 25th / 75th
          </span>
          {extremes && (
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-full border-[1.5px] bg-white" style={{ borderColor: CHART.bandDark }} />
              Market {extremes[0]}th / {extremes[1]}th
            </span>
          )}
        </>
      ) : (<>
      <span className="inline-flex items-center gap-1.5">
        <span className="inline-block h-3 w-4 rounded-[2px] border" style={{ background: CHART.bandLight, borderColor: CHART.bandDark }} />
        Market 25th–75th
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="inline-block h-3 w-[2px]" style={{ background: CHART.bandDark }} />
        Min–Max range
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="inline-block h-[2px] w-4" style={{ background: CHART.navy700 }} />
        Market median
      </span>
      </>)}
      {marketOnly && firmLabel && (
        <span className="inline-flex items-center gap-1.5">
          <span className={`inline-block h-2 w-2 ${firmMarker}`} style={{ background: CHART.firm }} />
          {firmLabel}
        </span>
      )}
      {!marketOnly && (<>
      <span className="inline-flex items-center gap-1.5">
        <span className="inline-block h-[2px] w-4" style={{ background: CHART.firm }} />
        <span className={`inline-block -ml-3 h-2 w-2 ${firmMarker}`} style={{ background: CHART.firm }} />
        Your Firm median
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="inline-block h-0 w-4 border-t-2 border-dashed" style={{ borderColor: CHART.tmp }} />
        Target ({targetLabel})
      </span>
      </>)}
      <span className="ml-auto font-medium text-muted/80">Units: {unitLabel ?? (unit === 'RATIO' ? '%' : 'GND k')}</span>
    </div>
  );
}

interface TooltipPayloadItem {
  payload?: RangePoint;
}
function RangeTooltip({
  active,
  payload,
  label,
  unit,
  targetLabel,
  marketOnly = false,
  extremes = [5, 95],
  firmLabel,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
  unit: Unit;
  targetLabel: string;
  marketOnly?: boolean;
  extremes?: [number, number];
  firmLabel?: string;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const p = payload[0]?.payload;
  if (!p) return null;
  const row = (k: string, v: number | null, color?: string) => (
    <div className="flex items-center justify-between gap-6">
      <span className="flex items-center gap-1.5 text-muted">
        {color && <span className="inline-block h-2 w-2 rounded-full" style={{ background: color }} />}
        {k}
      </span>
      <span className="font-semibold tabular-nums text-ink">{formatValue(v, unit)}</span>
    </div>
  );
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 text-[0.75rem] shadow-pop">
      <div className="mb-1 font-semibold text-ink">{label}</div>
      <div className="space-y-0.5">
        {p.max != null && row(`Market max (${extremes[1]}th)`, p.max)}
        {p.q3 != null && marketOnly && row('Market 75th', p.q3)}
        {row('Market median', p.median, CHART.navy700)}
        {p.q1 != null && marketOnly && row('Market 25th', p.q1)}
        {p.min != null && row(`Market min (${extremes[0]}th)`, p.min)}
        {(!marketOnly || (firmLabel && p.firm != null)) && row(firmLabel ?? 'Your Firm', p.firm, CHART.firm)}
        {!marketOnly && row(`Target (${targetLabel})`, p.tmp, CHART.tmp)}
      </div>
    </div>
  );
}
