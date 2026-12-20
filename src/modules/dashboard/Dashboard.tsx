import { useMemo } from 'react';
import { ModuleShell } from '@/components/layout/ModuleShell';
import {
  ComponentSegmented,
  LevelChips,
  PeriodToggle,
  TargetPercentileControl,
  WeightingToggle,
} from '@/components/layout/Filters';
import { Card } from '@/components/ui/Card';
import { KpiStrip, type KpiItem } from '@/components/ui/Kpi';
import { EmptyState } from '@/components/ui/EmptyState';
import { Badge, DerivedTag, IllustrativeTag } from '@/components/ui/Badge';
import { Segmented } from '@/components/ui/Segmented';
import { Table, TableScroll, TBody, TD, TH, THead, TR } from '@/components/ui/Table';
import { RangeChart, type RangePoint } from '@/components/charts/RangeChart';
import { RangeViewToggle } from '@/components/charts/RangeViewToggle';
import { SublevelBandChart } from '@/components/charts/SublevelBandChart';
import { DistributionBars } from '@/components/charts/DistributionBars';
import { PercentileTable } from './PercentileTable';
import { LEVEL_LABELS_SHORT, LEVELS, subLevelLabel, subLevelsOf, type SubLevel } from '@/domain/levels';
import { COMPONENT_LABELS } from '@/domain/components';
import {
  deviationPct,
  overallCompaRatio,
  quartileBox,
  ragStatus,
  tmpAt,
} from '@/lib/benchmark';
import { formatCompaRatio, formatCount, formatPercentileLabel, formatValue } from '@/lib/format';
import { DIVERGENCE_THRESHOLD, lensDivergence, pulseValueAt, resolvePulse, type DivergenceRow } from '@/lib/lens';
import type { ComponentTable } from '@/domain/types';
import { useActiveTable, useAppStore, type Lens } from '@/store/useAppStore';
import { useEmployeeStore } from '@/store/employeeStore';
import { useCpsComparison } from '@/lib/useCpsComparison';
import { firmVsMarket, payForComponent, slottingCoverage } from '@/lib/cpsMarket';
import { FirmVsMarketTable, FxNote, feedProblem } from '@/components/cps/CpsMarketBits';
import { Link } from 'react-router-dom';

export function Dashboard() {
  const meta = useAppStore((s) => s.dataset.meta);
  const distribution = useAppStore((s) => s.dataset.distribution);
  const weighting = useAppStore((s) => s.weighting);
  const period = useAppStore((s) => s.period);
  const component = useAppStore((s) => s.component);
  const levels = useAppStore((s) => s.levels);
  const tmp = useAppStore((s) => s.targetPercentile);
  const recordTable = useActiveTable();
  const dataset = useAppStore((s) => s.dataset);
  const source = useAppStore((s) => s.source);
  const lens = useAppStore((s) => s.lens);
  const setLens = useAppStore((s) => s.setLens);
  const rangeView = useAppStore((s) => s.rangeView);
  const pulse = useMemo(() => resolvePulse(dataset, source, period, component), [dataset, source, period, component]);
  const isPulse = lens === 'PULSE';
  const table: ComponentTable | undefined = isPulse ? pulse?.table : recordTable;
  // Your Firm always comes from the firm's own data (the record table), whichever lens prices the market.
  const firmTable = recordTable ?? table;

  const subLevels = useMemo<SubLevel[]>(
    () => LEVELS.filter((l) => levels.includes(l)).flatMap((l) => [...subLevelsOf(l)]),
    [levels],
  );

  const rangeData = useMemo<RangePoint[]>(() => {
    if (!table) return [];
    return subLevels
      .map((sl) => {
        const row = table.rows[sl];
        if (!row) return null;
        const box = isPulse
          ? { min: null, q1: pulseValueAt(row, 0.25), median: pulseValueAt(row, 0.5), q3: pulseValueAt(row, 0.75), max: null }
          : quartileBox(row);
        const firm = firmTable?.rows[sl]?.firm.median ?? row.firm.median;
        const tmpVal = isPulse ? pulseValueAt(row, tmp) : tmpAt(row, tmp);
        return {
          name: subLevelLabel(sl),
          min: box.min,
          q1: box.q1,
          median: box.median,
          q3: box.q3,
          max: box.max,
          firm,
          tmp: tmpVal,
          rag: ragStatus(deviationPct(firm, tmpVal)),
        } satisfies RangePoint;
      })
      .filter((d): d is RangePoint => d !== null);
  }, [table, firmTable, subLevels, tmp, isPulse]);

  const overall = !isPulse && table ? overallCompaRatio(table, tmp) : null;
  const divergence = useMemo(
    () => (pulse && recordTable ? lensDivergence(recordTable, pulse.table, subLevels) : []),
    [pulse, recordTable, subLevels],
  );
  const flagged = divergence.filter((d) => d.signal && d.signal !== 'aligned').length;

  const kpis: KpiItem[] = [
    isPulse
      ? { label: 'Lens', value: 'Market Pulse', sub: 'Individuals (T2 + T3) · employer never published', accent: 'navy' }
      : { label: 'Participating firms', value: formatCount(meta.participatingFirms), accent: 'navy' },
    { label: 'Market incumbents', value: formatCount(meta.marketIncumbents), accent: 'navy' },
    { label: 'Your Firm incumbents', value: formatCount(meta.yourFirmIncumbents), accent: 'navy' },
    { label: 'Target percentile', value: formatPercentileLabel(tmp), accent: 'navy' },
    {
      label: 'Overall compa-ratio',
      value: overall != null ? formatCompaRatio(overall) : '—',
      sub: isPulse ? 'Record lens only' : overall != null ? `vs market ${formatPercentileLabel(tmp)}` : 'Headcount-weighted',
      // Informational ratio, not a RAG signal — keep it brand-navy (avoid amber overload).
      accent: 'navy',
    },
  ];

  const distRows = LEVELS.map((l) => ({
    label: LEVEL_LABELS_SHORT[l],
    firm: distribution.firm[l],
    market: distribution.market[l],
  }));

  const componentLabel = COMPONENT_LABELS[component];
  const subtitle = `${isPulse ? 'Market Pulse' : 'Benchmark of Record'} · ${componentLabel} · ${isPulse || weighting === 'INCUMBENT' ? 'Incumbent-weighted' : 'Firm-weighted'} · ${period === 'TARGET' ? `${meta.reportYear} target` : `${meta.reportYear - 1} actual`}`;

  return (
    <ModuleShell
      title="Summary Dashboard"
      subtitle={subtitle}
      module={1}
      controls={
        <>
          <Segmented<Lens>
            ariaLabel="Benchmark lens"
            size="sm"
            value={lens}
            onChange={setLens}
            options={[
              { value: 'RECORD', label: 'Benchmark of Record', title: 'Organizations (T1) + verified individuals (T2). Default lens.' },
              { value: 'PULSE', label: 'Market Pulse', title: 'Verified + attested individuals (T2 + T3). P25/P50/P75 only.' },
            ]}
          />
          {!isPulse && <WeightingToggle />}
          <PeriodToggle />
          <ComponentSegmented />
          <LevelChips />
          <TargetPercentileControl />
        </>
      }
    >
      <KpiStrip items={kpis} />

      {isPulse && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-[#e0a93b]/40 bg-[#e0a93b]/[0.08] px-3 py-2 text-[0.78rem] text-ink-soft">
          <Badge variant="amber">Market Pulse</Badge>
          {pulse?.illustrative && <IllustrativeTag />}
          <span>
            Individual-sourced lens: incumbent-weighted, P25/P50/P75 only, no extremes. Shown beside — never merged into — the Benchmark of Record.
            {pulse?.illustrative && ' Demo shaping until live pulse cells are released from the Benchmark Module.'}
          </span>
        </div>
      )}

      <Card
        title={`Market range by sublevel — ${componentLabel}`}
        subtitle={
          isPulse
            ? `Market Pulse ${rangeView === 'dots' ? '25th–75th band and median line' : 'box (25th–75th, median tick)'} with Your Firm overlaid. Target percentile shown only inside P25–P75.`
            : `Market range (${rangeView === 'dots' ? '5th–95th and 25th–75th bands, median line' : 'min–max whisker, 25th–75th box, median tick'}) with Your Firm and target percentile overlaid.`
        }
        right={
          <>
            {isPulse ? (
              <span className="flex gap-1"><Badge variant="amber">Market Pulse</Badge>{pulse?.illustrative && <IllustrativeTag />}</span>
            ) : table?.derived ? (
              <DerivedTag title={table.note} />
            ) : null}
            <RangeViewToggle />
          </>
        }
      >
        {table && rangeView === 'dots' ? (
          <SublevelBandChart data={rangeData} unit={table.unit} targetLabel={formatPercentileLabel(tmp)} />
        ) : table ? (
          <RangeChart data={rangeData} unit={table.unit} targetLabel={formatPercentileLabel(tmp)} />
        ) : (
          <EmptyState message={isPulse ? `No Market Pulse cells for ${componentLabel} (${period.toLowerCase()}). Pulse cells arrive from the Benchmark Module once a cell reaches 15 verified-or-corroborated individuals.` : `No ${componentLabel} data for ${weighting === 'FIRM' ? 'firm' : 'incumbent'}-weighted ${period.toLowerCase()}. Ingest the source workbook to populate this combination.`} />
        )}
      </Card>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        {isPulse ? (
          <Card
            className="xl:col-span-2"
            title="Lens divergence — Pulse vs Record median"
            subtitle={`Cells where the lenses differ by ${(DIVERGENCE_THRESHOLD * 100).toFixed(0)}% or more are flagged: the market is moving faster than the last cycle captured.`}
            right={flagged > 0 ? <Badge variant="amber">{flagged} signal{flagged === 1 ? '' : 's'}</Badge> : undefined}
            flush
          >
            <DivergenceTable rows={divergence} unit={table?.unit ?? 'GND_K'} />
          </Card>
        ) : (
        <Card
          className="xl:col-span-2"
          title="Percentile-differentiated benchmark"
          subtitle="Your Firm max/median/min against the market percentile curve."
          right={flagged > 0 ? <Badge variant="amber" title="Switch to Market Pulse to see the divergence detail">{flagged} pulse divergence signal{flagged === 1 ? '' : 's'}</Badge> : undefined}
        >
          {table && subLevels.length > 0 ? (
            <PercentileTable table={table} subLevels={subLevels} targetPercentile={tmp} />
          ) : (
            <EmptyState compact message="No data for this selection." />
          )}
        </Card>
        )}

        <Card
          title="Incumbent distribution"
          subtitle="Your Firm vs market headcount by level."
        >
          <DistributionBars rows={distRows} />
        </Card>
      </div>

      <CpsFirmVsMarketCard lens={isPulse ? 'pulse' : 'record'} component={component === 'TCC' ? 'TCC' : 'Basic Salary'} />
    </ModuleShell>
  );
}

/** Slotted roles vs the CryptoPayScale market (USD), by CPS level — follows the dashboard lens. */
function CpsFirmVsMarketCard({ lens, component }: { lens: 'record' | 'pulse'; component: string }) {
  const cmp = useCpsComparison(lens, component);
  const emp = useEmployeeStore((s) => s.dataset);
  const cov = useMemo(() => slottingCoverage(emp.jobArchitecture, emp.employees), [emp]);
  const rows = useMemo(
    () => firmVsMarket(emp.employees, emp.jobArchitecture, cmp.dash, cmp.currency, cmp.fxToUsd, payForComponent(component)),
    [emp, cmp.dash, cmp.currency, cmp.fxToUsd, component],
  );
  const problem = feedProblem(cmp);
  const shownLens = cmp.dash?.lens ?? lens;
  return (
    <Card
      title={`Your firm vs CryptoPayScale market — ${component}`}
      subtitle={
        <>
          Roles slotted onto CPS benchmark codes, priced against the latest CryptoPayScale cycle at their CPS level (USD / yr). {cov.slotted} of {cov.roles} roles slotted
          {cov.flagged ? ` (${cov.flagged} flagged for review)` : ''} · {formatCount(cov.employeesSlotted)} of {formatCount(cov.employees)} employees covered.{' '}
          {!problem && <FxNote cmp={cmp} />}
        </>
      }
      right={
        <span className="flex flex-wrap gap-1">
          {cmp.bundle && <Badge variant="navy">Cycle {cmp.bundle.cycleId}</Badge>}
          {cmp.bundle?.synthetic && <Badge variant="amber">Synthetic demo data</Badge>}
          {cmp.dash && <Badge variant={shownLens === 'pulse' ? 'amber' : 'outline'}>{shownLens === 'pulse' ? 'Market Pulse' : 'Benchmark of Record'}</Badge>}
          <Link to="/market" className="text-[0.72rem] font-medium text-navy-700 underline-offset-2 hover:underline">Open market →</Link>
        </span>
      }
      flush
    >
      {problem ? <EmptyState compact title="No CryptoPayScale comparison yet" message={problem} /> : <FirmVsMarketTable rows={rows} />}
    </Card>
  );
}

const SIGNAL_LABEL: Record<NonNullable<DivergenceRow['signal']>, { text: string; variant: 'amber' | 'red' | 'green' }> = {
  'pulse-above': { text: 'Pulse above record', variant: 'amber' },
  'pulse-below': { text: 'Pulse below record', variant: 'red' },
  aligned: { text: 'Aligned', variant: 'green' },
};

function DivergenceTable({ rows, unit }: { rows: DivergenceRow[]; unit: ComponentTable['unit'] }) {
  if (!rows.length) return <EmptyState compact message="No record and pulse cells to compare for this selection." />;
  return (
    <TableScroll>
      <Table caption="Lens divergence">
        <THead>
          <TR>
            <TH>Sublevel</TH>
            <TH align="right">Record median</TH>
            <TH align="right">Pulse median</TH>
            <TH align="right">Δ</TH>
            <TH>Signal</TH>
          </TR>
        </THead>
        <TBody>
          {rows.map((r) => (
            <TR key={r.subLevel}>
              <TD className="font-medium text-ink">{subLevelLabel(r.subLevel)}</TD>
              <TD align="right" className="tabular-nums">{r.recordMedian != null ? formatValue(r.recordMedian, unit) : '—'}</TD>
              <TD align="right" className="tabular-nums">{r.pulseMedian != null ? formatValue(r.pulseMedian, unit) : '—'}</TD>
              <TD align="right" className="tabular-nums">{r.deltaPct != null ? `${r.deltaPct >= 0 ? '+' : ''}${(r.deltaPct * 100).toFixed(1)}%` : '—'}</TD>
              <TD>{r.signal ? <Badge variant={SIGNAL_LABEL[r.signal].variant}>{SIGNAL_LABEL[r.signal].text}</Badge> : '—'}</TD>
            </TR>
          ))}
        </TBody>
      </Table>
    </TableScroll>
  );
}
