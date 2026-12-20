/**
 * "Dots" view of the market range charts — the graph used on the Benchmark
 * Module's feedback report: continuous low–high and P25–P75 bands, a P50 line,
 * and pay plotted as dots coloured by position (at/above P50, P25–P50, below P25).
 */

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { EmptyState } from '@/components/ui/EmptyState';
import { CHART } from './chartTheme';

export interface BandPoint {
  /** Position on the level axis (spine step or index). */
  x: number;
  label: string;
  /** Second, smaller axis line (e.g. the spine number). */
  sub?: string;
  low: number | null;
  p25: number | null;
  p50: number | null;
  p75: number | null;
  high: number | null;
  target?: number | null;
}

export interface BandDot {
  id: string;
  x: number;
  value: number;
  /** Market cell this dot is judged against. */
  p25: number | null;
  p50: number | null;
  title: string;
}

interface PercentileBandChartProps {
  points: BandPoint[];
  dots: BandDot[];
  /** Percentiles the outer band stands for. */
  extremes: [number, number];
  format: (v: number) => string;
  formatTick: (v: number) => string;
  unitLabel: string;
  ariaLabel: string;
  /** What one dot is, e.g. "Employee". */
  dotLabel: string;
  /** Single dot colour instead of the position colours. */
  dotColor?: string;
  targetLabel?: string;
  axisLabel?: string;
  height?: number;
  /** Below this width the chart scrolls sideways instead of squashing labels. */
  minWidth?: number;
}

const BAND_OUTER = CHART.bandLight;
const BAND_INNER = '#A9BDDC';
const M = { l: 48, r: 12, t: 14 };
const PAD_X = 26;

type Key = 'low' | 'p25' | 'p50' | 'p75' | 'high' | 'target';
type Px = [number, number];

export function dotColorFor(d: Pick<BandDot, 'value' | 'p25' | 'p50'>): string {
  if (d.p50 == null) return CHART.firm;
  if (d.value >= d.p50) return CHART.green;
  return d.p25 == null || d.value >= d.p25 ? CHART.amber : CHART.red;
}

/** Round axis ticks from zero (1/2/5 steps, at most ~8). */
export function axisTicks(max: number): number[] {
  if (!(max > 0)) return [0];
  const step = 10 ** Math.floor(Math.log10(max / 5));
  const tick = [1, 2, 5, 10].map((f) => f * step).find((t) => max / t <= 8) ?? 10 * step;
  return Array.from({ length: Math.floor(max / tick) + 1 }, (_, i) => i * tick);
}

export function PercentileBandChart({
  points,
  dots,
  extremes,
  format,
  formatTick,
  unitLabel,
  ariaLabel,
  dotLabel,
  dotColor,
  targetLabel,
  axisLabel,
  height = 400,
  minWidth = 0,
}: PercentileBandChartProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [measured, setMeasured] = useState(800);
  const [tip, setTip] = useState<{ x: number; y: number; body: ReactNode } | null>(null);
  const curve = points.filter((pt) => pt.p50 != null).sort((a, b) => a.x - b.x);
  const empty = curve.length === 0;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      if (el.clientWidth > 0) setMeasured(el.clientWidth);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [empty]);

  if (empty) return <EmptyState compact message="No values to plot for this selection." />;

  const W = Math.max(measured, minWidth);
  const hasSub = curve.some((c) => c.sub);
  const bottom = height - 24 - (hasSub ? 14 : 0) - (axisLabel ? 14 : 0);
  const x0 = curve[0]!.x;
  const x1 = curve[curve.length - 1]!.x;
  const left = M.l + PAD_X;
  const right = W - M.r - PAD_X;
  const X = (x: number) => (x1 === x0 ? (left + right) / 2 : left + ((x - x0) / (x1 - x0)) * (right - left));
  const all = [...curve.flatMap((c) => [c.low, c.p25, c.p50, c.p75, c.high, c.target]), ...dots.map((dt) => dt.value)];
  const yMax = Math.max(...all.filter((v): v is number => v != null)) * 1.05 || 1;
  const Y = (v: number) => bottom - (Math.max(v, 0) / yMax) * (bottom - M.t);

  const series = (key: Key): Px[] => {
    const px = curve.flatMap((c): Px[] => (c[key] == null ? [] : [[X(c.x), Y(c[key]!)]]));
    // One level still needs some width to be visible.
    return px.length === 1 ? [[px[0]![0] - 24, px[0]![1]], [px[0]![0] + 24, px[0]![1]]] : px;
  };
  const path = (px: Px[]) => px.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join('');
  const band = (hi: Key, lo: Key) => {
    const top = series(hi);
    return top.length ? `${path([...top, ...series(lo).reverse()])}Z` : '';
  };
  const hasOuter = curve.some((c) => c.low != null && c.high != null);
  const hasTarget = targetLabel != null && curve.some((c) => c.target != null);

  // Spread dots sharing a level sideways, without reaching the next level.
  const gaps = curve.slice(1).map((c, i) => X(c.x) - X(curve[i]!.x));
  const reach = Math.min(PAD_X - 4, ...gaps.map((g) => g * 0.42));
  const perLevel = new Map<number, number>();
  dots.forEach((dt) => perLevel.set(dt.x, (perLevel.get(dt.x) ?? 0) + 1));
  const crowded = Math.max(0, ...perLevel.values()) > 12;
  const r = crowded ? 4 : 6;
  const seen = new Map<number, number>();
  const placed = dots.map((dt) => {
    const n = (seen.get(dt.x) ?? 0) + 1;
    seen.set(dt.x, n);
    const steps = Math.floor((perLevel.get(dt.x) ?? 1) / 2);
    const step = steps > 0 ? Math.min(7, reach / steps) : 0;
    return { dt, cx: X(dt.x) + (n % 2 ? 1 : -1) * Math.floor(n / 2) * step, cy: Y(dt.value) };
  });

  const levelTip = (c: BandPoint) => (
    <>
      <b>{c.label}</b>
      {c.high != null && <div>P{extremes[1]} {format(c.high)}</div>}
      {c.p75 != null && <div>P75 {format(c.p75)}</div>}
      {c.p50 != null && <div>P50 {format(c.p50)}</div>}
      {c.p25 != null && <div>P25 {format(c.p25)}</div>}
      {c.low != null && <div>P{extremes[0]} {format(c.low)}</div>}
      {hasTarget && c.target != null && <div>Target {format(c.target)}</div>}
    </>
  );

  return (
    <div data-band-chart>
      <div ref={ref} className="relative overflow-x-auto">
        <div className="relative" style={{ width: W }} onMouseLeave={() => setTip(null)}>
          <svg width={W} height={height} role="img" aria-label={ariaLabel} className="block">
            {axisTicks(yMax).map((v) => (
              <g key={v}>
                <line x1={M.l} x2={W - M.r} y1={Y(v)} y2={Y(v)} stroke="#EDF1F7" />
                <text x={M.l - 8} y={Y(v) + 4} textAnchor="end" fontSize={11} fill={CHART.axis}>{formatTick(v)}</text>
              </g>
            ))}
            {curve.map((c) => (
              <g key={c.x}>
                <line x1={X(c.x)} x2={X(c.x)} y1={M.t} y2={bottom} stroke="#F3F6FA" />
                <text x={X(c.x)} y={bottom + 16} textAnchor="middle" fontSize={10.5} fill={CHART.axis}>{c.label}</text>
                {c.sub && <text x={X(c.x)} y={bottom + 29} textAnchor="middle" fontSize={9} fill="#9FB0C9">{c.sub}</text>}
              </g>
            ))}
            {hasOuter && <path d={band('high', 'low')} fill={BAND_OUTER} opacity={0.8} />}
            <path d={band('p75', 'p25')} fill={BAND_INNER} opacity={0.75} />
            <path d={path(series('p50'))} fill="none" stroke={CHART.firm} strokeWidth={2.5} />
            {hasTarget && <path d={path(series('target'))} fill="none" stroke={CHART.tmp} strokeWidth={1.75} strokeDasharray="5 4" />}
            {curve.map((c, i) => {
              const from = i ? (X(curve[i - 1]!.x) + X(c.x)) / 2 : M.l;
              const to = i < curve.length - 1 ? (X(c.x) + X(curve[i + 1]!.x)) / 2 : W - M.r;
              return (
                <rect
                  key={c.x}
                  x={from}
                  y={M.t}
                  width={Math.max(to - from, 0)}
                  height={bottom - M.t}
                  fill="transparent"
                  onMouseEnter={() => setTip({ x: X(c.x), y: Y(c.high ?? c.p75 ?? c.p50!), body: levelTip(c) })}
                />
              );
            })}
            {placed.map(({ dt, cx, cy }) => (
              <circle
                key={dt.id}
                data-band-dot
                cx={cx}
                cy={cy}
                r={r}
                fill={dotColor ?? dotColorFor(dt)}
                stroke="#ffffff"
                strokeWidth={crowded ? 1 : 2}
                onMouseEnter={() =>
                  setTip({
                    x: cx,
                    y: cy,
                    body: (
                      <>
                        <b>{dt.title}</b>
                        <div>{format(dt.value)}{dt.p50 != null && <> · P50 {format(dt.p50)}</>}</div>
                        {dt.p50 ? <div>Compa {(dt.value / dt.p50).toFixed(2)}</div> : null}
                      </>
                    ),
                  })
                }
              />
            ))}
            {axisLabel && <text x={M.l} y={height - 3} fontSize={10} letterSpacing={1} fill={CHART.axis}>{axisLabel}</text>}
          </svg>
          {tip && (
            <div
              className="pointer-events-none absolute z-10 whitespace-nowrap rounded-lg bg-navy-900 px-2.5 py-2 text-[0.72rem] leading-snug text-white shadow-pop"
              style={{
                left: Math.min(Math.max(tip.x, 80), W - 80),
                top: tip.y,
                // Flip below the mark when there is no room above it.
                transform: tip.y > 130 ? 'translate(-50%, calc(-100% - 10px))' : 'translate(-50%, 12px)',
              }}
            >
              {tip.body}
            </div>
          )}
        </div>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 px-1 text-[0.72rem] text-muted">
        {hasOuter && <Swatch color={BAND_OUTER} shape="box">P{extremes[0]}–P{extremes[1]}</Swatch>}
        <Swatch color={BAND_INNER} shape="box">P25–P75</Swatch>
        <Swatch color={CHART.firm} shape="line">Median (P50)</Swatch>
        {hasTarget && (
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-0 w-4 border-t-2 border-dashed" style={{ borderColor: CHART.tmp }} />
            Target ({targetLabel})
          </span>
        )}
        {dots.length > 0 &&
          (dotColor ? (
            <Swatch color={dotColor} shape="dot">{dotLabel}</Swatch>
          ) : (
            <>
              <span>{dotLabel}:</span>
              <Swatch color={CHART.green} shape="dot">At/above P50</Swatch>
              <Swatch color={CHART.amber} shape="dot">P25–P50</Swatch>
              <Swatch color={CHART.red} shape="dot">Below P25</Swatch>
            </>
          ))}
        <span className="ml-auto font-medium text-muted/80">Units: {unitLabel}</span>
      </div>
    </div>
  );
}

function Swatch({ color, shape, children }: { color: string; shape: 'box' | 'line' | 'dot'; children: ReactNode }) {
  const cls = { box: 'h-3 w-3 rounded-[3px]', line: 'h-[3px] w-4', dot: 'h-2.5 w-2.5 rounded-full' }[shape];
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`inline-block ${cls}`} style={{ background: color }} />
      {children}
    </span>
  );
}
