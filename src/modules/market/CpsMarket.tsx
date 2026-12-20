/**
 * CryptoPayScale Market — published cuts received from the Benchmark
 * Collection & Job Slotting Module via "Send to platform".
 *
 * Shown natively: USD, the CPS career grid on the x-axis with platform display
 * labels, one lens at a time (Benchmark of Record default; Market Pulse always
 * badged, P25/P50/P75 only). Nothing here is blended with the GND survey
 * dataset that powers the other benchmarking modules.
 */

import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import { ModuleShell } from '@/components/layout/ModuleShell';
import { Card } from '@/components/ui/Card';
import { KpiStrip, type KpiItem } from '@/components/ui/Kpi';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { Segmented } from '@/components/ui/Segmented';
import { Select } from '@/components/ui/Select';
import { Table, TableScroll, TBody, TD, TH, THead, TR } from '@/components/ui/Table';
import { RangeChart, type RangePoint } from '@/components/charts/RangeChart';
import { RangeViewToggle } from '@/components/charts/RangeViewToggle';
import { PercentileBandChart } from '@/components/charts/PercentileBandChart';
import { CpsLevelChip } from '@/components/cps/CpsChips';
import { formatCount } from '@/lib/format';
import type { FeedDashboard, FeedLens } from '@/lib/cpsFeed';
import { useCpsMarket } from '@/lib/useCpsMarket';
import { firmVsMarket, payForComponent, slottedPay, spineCurve } from '@/lib/cpsMarket';
import { FirmVsMarketTable, FxNote } from '@/components/cps/CpsMarketBits';
import { useEmployeeStore } from '@/store/employeeStore';
import { useAppStore } from '@/store/useAppStore';
import { useInputsStore } from '@/store/inputsStore';
import { isFxModeled } from '@/lib/cpsMarket';
import { DEFAULT_ASSUMPTIONS } from '@/lib/assumptions';

const LENS_LABEL: Record<FeedLens, string> = { record: 'Benchmark of Record', pulse: 'Market Pulse' };

const usd = (v: number | null | undefined) =>
  v == null ? '—' : new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(v);
const k = (v: number | null | undefined) => (v == null ? null : Math.round(v / 100) / 10);

function fmtDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

export function CpsMarket() {
  const [cycle, setCycle] = useState<string | null>(null);
  const [reload, setReload] = useState(0);
  const [lens, setLens] = useState<FeedLens>('record');
  const [component, setComponent] = useState<string>('Basic Salary');
  const state = useCpsMarket(cycle, reload);
  const empDataset = useEmployeeStore((s) => s.dataset);
  const currency = useAppStore((s) => s.dataset.meta.currency);
  const rangeView = useAppStore((s) => s.rangeView);
  const fxToUsd = useInputsStore((s) => s.assumptions.fxToUsd);

  const feed = state.kind === 'ready' ? state.data.feed : null;
  const bundle = feed?.bundle ?? null;
  const lensesAvailable = useMemo(() => new Set(bundle?.dashboards.map((d) => d.lens) ?? []), [bundle]);
  const componentsForLens = useMemo(
    () => [...new Set(bundle?.dashboards.filter((d) => d.lens === lens).map((d) => d.component) ?? [])],
    [bundle, lens],
  );
  const activeLens: FeedLens = lensesAvailable.has(lens) ? lens : lensesAvailable.has('record') ? 'record' : 'pulse';
  const activeComponent = componentsForLens.includes(component) ? component : (componentsForLens[0] ?? component);
  const dash: FeedDashboard | undefined = bundle?.dashboards.find((d) => d.lens === activeLens && d.component === activeComponent);
  const isPulse = activeLens === 'pulse';

  const firmRows = useMemo(
    () => firmVsMarket(empDataset.employees, empDataset.jobArchitecture, dash, currency, fxToUsd, payForComponent(activeComponent)),
    [empDataset, dash, currency, fxToUsd, activeComponent],
  );
  const firmByLevel = useMemo(() => new Map(firmRows.map((r) => [r.cpsLevel, r.firmMedianUsd])), [firmRows]);
  const showFirm = !/tdc|total direct/i.test(activeComponent); // equity is not held per employee

  const curve = useMemo(() => spineCurve(dash), [dash]);
  const employeePay = useMemo(
    () => (showFirm ? slottedPay(empDataset.employees, empDataset.jobArchitecture, dash, currency, fxToUsd, payForComponent(activeComponent)) : []),
    [showFirm, empDataset, dash, currency, fxToUsd, activeComponent],
  );

  const points = useMemo<RangePoint[]>(
    () =>
      (dash?.sublevels ?? []).map((s) => ({
        name: s.sublevel,
        min: isPulse ? null : k(s.market.min),
        q1: k(s.market.p25),
        median: k(s.market.median),
        q3: k(s.market.p75),
        max: isPulse ? null : k(s.market.max),
        firm: showFirm ? k(firmByLevel.get(s.sublevel)) : null,
        tmp: null,
        rag: null,
      })),
    [dash, isPulse, firmByLevel, showFirm],
  );

  const refreshBtn = (
    <button
      type="button"
      onClick={() => setReload((n) => n + 1)}
      className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium text-ink-soft hover:border-navy-500/40 hover:text-navy-700"
    >
      <RefreshCw size={13} /> Refresh
    </button>
  );

  const index = state.kind === 'ready' ? state.data.index : [];

  return (
    <ModuleShell
      title="CryptoPayScale Market"
      subtitle="Published cuts sent from the Benchmark Collection & Job Slotting Module — aggregated, threshold-checked, never records or employer names."
      controls={
        bundle ? (
          <>
            {index.length > 1 && (
              <Select
                ariaLabel="Cycle"
                value={bundle.cycleId}
                onChange={setCycle}
                options={index.map((e) => ({ value: e.cycleId, label: `${e.cycleId}${e.synthetic ? ' (demo)' : ''}` }))}
              />
            )}
            <Segmented<FeedLens>
              ariaLabel="Lens"
              size="sm"
              value={activeLens}
              onChange={setLens}
              options={(['record', 'pulse'] as const).map((l) => ({ value: l, label: LENS_LABEL[l], disabled: !lensesAvailable.has(l) }))}
            />
            <Segmented<string>
              ariaLabel="Component"
              size="sm"
              value={activeComponent}
              onChange={setComponent}
              options={componentsForLens.map((c) => ({ value: c, label: c }))}
            />
            {refreshBtn}
          </>
        ) : undefined
      }
    >
      {state.kind === 'loading' && <EmptyState message="Loading CryptoPayScale market data…" />}
      {state.kind === 'error' && (
        <Card>
          <EmptyState message={state.message} />
          <div className="flex justify-center pb-2">{refreshBtn}</div>
        </Card>
      )}
      {state.kind === 'ready' && !state.data.configured && (
        <Card>
          <EmptyState message="The market feed isn't connected yet: the platform needs its Blob store and CPS_SHARED_SECRET configured in Vercel." />
        </Card>
      )}
      {state.kind === 'ready' && state.data.configured && !bundle && (
        <Card>
          <EmptyState message="No market data received yet. In the Benchmark Module, open Admin → Cycles & platform and press “Send to platform” on a published cycle." />
          <div className="flex justify-center pb-2">{refreshBtn}</div>
        </Card>
      )}

      {bundle && feed && (
        <>
          <div className="flex flex-wrap items-center gap-2 text-[0.78rem] text-ink-soft">
            <Badge variant="navy">Cycle {bundle.cycleId}</Badge>
            {bundle.synthetic && (
              <Badge variant="amber" title="Generated demo market from the Benchmark Module — not survey data">
                Synthetic demo data
              </Badge>
            )}
            {isPulse && <Badge variant="amber">Market Pulse</Badge>}
            <span>Catalog v{bundle.catalogVersion}</span>
            <span>· Aged to {bundle.agedTo ?? '—'}</span>
            <span>· Published {fmtDate(bundle.publishedAt)}</span>
            <span>· Received {fmtDate(feed.receivedAt)}</span>
            {bundle.suppressedCellsOmitted > 0 && (
              <span title="Cells below the publication thresholds or over the dominance cap are never sent">
                · {bundle.suppressedCellsOmitted} suppressed cells withheld
              </span>
            )}
          </div>

          <KpiStrip
            className="xl:grid-cols-4"
            items={
              [
                isPulse
                  ? { label: 'Lens', value: 'Market Pulse', sub: 'Individuals (T2 + T3) · employer never published', accent: 'navy' }
                  : { label: 'Participating organizations', value: formatCount(dash?.participatingFirms ?? 0), sub: 'Max per published cell', accent: 'navy' },
                { label: 'Incumbents', value: formatCount(dash?.marketIncumbents ?? 0), sub: `${activeComponent} · ${LENS_LABEL[activeLens]}`, accent: 'navy' },
                { label: 'Published levels', value: formatCount(dash?.sublevels.length ?? 0), sub: (dash?.careerLevels ?? []).join(' · ') || '—', accent: 'navy' },
                { label: 'Currency', value: bundle.currency, sub: `${bundle.periodicity}, aged to ${bundle.agedTo ?? '—'}`, accent: 'navy' },
              ] satisfies KpiItem[]
            }
          />

          <Card
            title={`Market range by CPS level — ${activeComponent}`}
            subtitle={
              isPulse
                ? `Market Pulse: ${rangeView === 'dots' ? '25th–75th band and median line, with employees in slotted roles as dots' : '25th–75th box with median tick'}. No extremes are published on this lens.`
                : `Benchmark of Record: ${rangeView === 'dots' ? '10th–90th and 25th–75th bands and median line, with employees in slotted roles as dots' : '10th–90th whisker, 25th–75th box, median tick'}.`
            }
            right={<>{isPulse && <Badge variant="amber">Market Pulse</Badge>}<RangeViewToggle /></>}
          >
            {dash && points.length && rangeView === 'dots' ? (
              <>
                <PercentileBandChart
                  ariaLabel="Employee pay versus market percentile bands by CPS level"
                  points={curve.map((c) => ({
                    x: c.spine,
                    label: c.levels.join('/'),
                    sub: String(c.spine),
                    low: isPulse ? null : c.market.min,
                    p25: c.market.p25,
                    p50: c.market.median,
                    p75: c.market.p75,
                    high: isPulse ? null : c.market.max,
                  }))}
                  dots={employeePay.map((e) => ({
                    id: e.id,
                    x: e.cell.spine,
                    value: e.payUsd,
                    p25: e.cell.market.p25,
                    p50: e.cell.market.median,
                    title: `${e.name} · ${e.cpsLevel}`,
                  }))}
                  extremes={[10, 90]}
                  format={usd}
                  formatTick={(v) => (v >= 1e6 ? `${(v / 1e6).toFixed(1)}M` : v ? `${Math.round(v / 1000)}k` : '0')}
                  unitLabel="USD / yr"
                  dotLabel="Employees"
                  axisLabel="CPS LEVEL (SPINE) →"
                  height={440}
                  minWidth={720}
                />
                {showFirm && employeePay.length === 0 && (
                  <p className="mt-2 px-1 text-[0.75rem] text-muted">
                    No employee dots yet — slot roles onto CPS codes in{' '}
                    <Link to="/employees" className="font-medium text-navy-700 underline-offset-2 hover:underline">Employees</Link> to plot them here.
                  </p>
                )}
              </>
            ) : dash && points.length ? (
              <RangeChart data={points} unit="GND_K" unitLabel="USD k / yr" marketOnly extremes={[10, 90]} firmLabel={firmRows.length && showFirm ? 'Your firm median (slotted roles)' : undefined} />
            ) : (
              <EmptyState message={`No ${LENS_LABEL[activeLens]} cells for ${activeComponent} in ${bundle.cycleId}.`} />
            )}
          </Card>

          <Card
            title={`Your firm vs market — ${activeComponent}`}
            subtitle={
              showFirm ? (
                <>Employees in roles slotted onto CPS codes, grouped by the slotted CPS level. <FxNote cmp={{ state, bundle, dash, currency, fxToUsd, fxModeled: isFxModeled(currency), fxDefault: fxToUsd === DEFAULT_ASSUMPTIONS.fxToUsd }} /></>
              ) : (
                'Total direct compensation includes equity, which is not held per employee — compare on Basic Salary or TCC.'
              )
            }
            flush
          >
            {showFirm ? <FirmVsMarketTable rows={firmRows} /> : <EmptyState compact title="Not comparable on TDC" message="Switch the component to Basic Salary or TCC." />}
          </Card>

          <Card title="Published cells" subtitle="Level-wide cuts only; roll-ups and suppression were applied in the Benchmark Module before sending." flush>
            {dash ? (
              <TableScroll>
                <Table caption="Published cells">
                  <THead sticky>
                    <TR>
                      <TH>CPS level</TH>
                      {!isPulse && <TH align="right">P10</TH>}
                      <TH align="right">P25</TH>
                      <TH align="right">Median</TH>
                      <TH align="right">P75</TH>
                      {!isPulse && <TH align="right">P90</TH>}
                      <TH align="right">Average</TH>
                      {!isPulse && <TH align="right" className="border-l border-border">Orgs</TH>}
                      <TH align="right" className={isPulse ? 'border-l border-border' : undefined}>Incumbents</TH>
                    </TR>
                  </THead>
                  <TBody>
                    {dash.sublevels.map((s) => (
                      <TR key={s.sublevel}>
                        <TD><CpsLevelChip level={s.sublevel} /></TD>
                        {!isPulse && <TD align="right" className="tabular-nums">{usd(s.market.min)}</TD>}
                        <TD align="right" className="tabular-nums">{usd(s.market.p25)}</TD>
                        <TD align="right" className="font-semibold tabular-nums text-ink">{usd(s.market.median)}</TD>
                        <TD align="right" className="tabular-nums">{usd(s.market.p75)}</TD>
                        {!isPulse && <TD align="right" className="tabular-nums">{usd(s.market.max)}</TD>}
                        <TD align="right" className="tabular-nums text-muted">{usd(s.market.average)}</TD>
                        {!isPulse && <TD align="right" className="border-l border-border/60 tabular-nums">{formatCount(s.samples.firms)}</TD>}
                        <TD align="right" className={isPulse ? 'border-l border-border/60 tabular-nums' : 'tabular-nums'}>{formatCount(s.samples.incumbents)}</TD>
                      </TR>
                    ))}
                  </TBody>
                </Table>
              </TableScroll>
            ) : (
              <EmptyState compact message="No cells for this selection." />
            )}
          </Card>
        </>
      )}
    </ModuleShell>
  );
}
