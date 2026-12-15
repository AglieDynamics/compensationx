/**
 * CPS Job Architecture (Module Design §3): the versioned catalog, the
 * five-stream career grid beneath the platform's display labels, and slotting
 * at the 75% gate. One CPS code per record is the join key across the
 * Benchmark Module, Job Pricing, Ranges Designer and the dashboards.
 */

import { Fragment, useMemo, useState } from 'react';
import { ModuleShell } from '@/components/layout/ModuleShell';
import { Card } from '@/components/ui/Card';
import { KpiStrip, type KpiItem } from '@/components/ui/Kpi';
import { Select } from '@/components/ui/Select';
import { Tabs } from '@/components/ui/Tabs';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { Table, TableScroll, TBody, TD, TH, THead, TR } from '@/components/ui/Table';
import { CpsCode, CpsLevelChip, MatchBandBadge } from '@/components/cps/CpsChips';
import { SlotPanel, type SlotResult } from '@/components/cps/SlotPanel';
import {
  CPS_CATALOG_VERSION,
  CPS_CURRENCY,
  CPS_JOBS,
  CPS_LEVELS,
  CPS_MODULES,
  CPS_STREAMS,
  DISPLAY_LABELS,
  displayLevelOf,
  MATCH_BANDS,
  searchText,
} from '@/lib/cps';
import { LEVELS } from '@/domain/levels';
import { formatCount } from '@/lib/format';

const ROW_LIMIT = 80;
/** Benchmark Module (Render) — set VITE_BENCHMARK_MODULE_URL in Vercel to show the link. */
const BENCHMARK_MODULE_URL: string | undefined = import.meta.env.VITE_BENCHMARK_MODULE_URL || undefined;

export function CpsArchitecture() {
  const fns = useMemo(() => [...new Set(CPS_JOBS.map((j) => j.fn))].sort(), []);
  const kpis: KpiItem[] = [
    { label: 'Catalog version', value: `v${CPS_CATALOG_VERSION}`, sub: `Pay data in ${CPS_CURRENCY}`, accent: 'navy' },
    { label: 'Benchmark jobs', value: formatCount(CPS_JOBS.length), sub: `${Object.keys(CPS_MODULES).length} modules · ${fns.length} functions`, accent: 'navy' },
    { label: 'Career grid', value: `${CPS_LEVELS.length} levels`, sub: 'Executive · Management · Professional · Support', accent: 'navy' },
    { label: 'Auto-confirm gate', value: `≥${MATCH_BANDS.AUTO}%`, sub: `${MATCH_BANDS.REVIEW}–${MATCH_BANDS.AUTO - 1}% reviewed · <${MATCH_BANDS.REVIEW}% leveling-first`, accent: 'navy' },
  ];

  return (
    <ModuleShell
      title="CPS Job Architecture"
      subtitle="One CPS benchmark code per record — CPS-MMM.FF.AAFF.LL — on a factor-defined career grid beneath the platform's display levels."
    >
      <KpiStrip items={kpis} className="xl:grid-cols-4" />
      <Card>
        <Tabs
          ariaLabel="CPS job architecture"
          items={[
            { value: 'catalog', label: 'Job catalog', content: <CatalogTab fns={fns} /> },
            { value: 'grid', label: 'Career grid & display mapping', content: <GridTab /> },
            { value: 'slot', label: 'Slot a role', content: <SlotTab /> },
          ]}
        />
      </Card>
    </ModuleShell>
  );
}

function CatalogTab({ fns }: { fns: string[] }) {
  const [q, setQ] = useState('');
  const [mod, setMod] = useState('all');
  const [fn, setFn] = useState('all');
  const [lvl, setLvl] = useState('all');
  const [open, setOpen] = useState<string | null>(null);

  const rows = useMemo(() => {
    const needle = searchText(q).trim();
    return CPS_JOBS.filter(
      (j) =>
        (mod === 'all' || j.mod === mod) &&
        (fn === 'all' || j.fn === fn) &&
        (lvl === 'all' || j.lvl === lvl || displayLevelOf(j.lvl) === lvl) &&
        (!needle || searchText(`${j.code} ${j.title} ${j.area} ${j.desc}`).includes(needle)),
    );
  }, [q, mod, fn, lvl]);

  const levelOptions = [
    { value: 'all', label: 'All levels' },
    ...[...LEVELS, 'Ex' as const, 'Su' as const].map((d) => ({ value: d, label: `${DISPLAY_LABELS[d]} (display)` })),
    ...CPS_LEVELS.map((l) => ({ value: l.id, label: `${l.id} — ${l.name}` })),
  ];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search title, code or description…"
          aria-label="Search catalog"
          className="h-8 min-w-[16rem] flex-1 rounded-lg border border-border bg-card px-2.5 text-[0.82rem] text-ink placeholder:text-muted/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-navy-500/30"
        />
        <Select ariaLabel="Module" value={mod} onChange={setMod} options={[{ value: 'all', label: 'All modules' }, ...Object.entries(CPS_MODULES).map(([k, v]) => ({ value: k, label: `${k} · ${v}` }))]} />
        <Select ariaLabel="Function" value={fn} onChange={setFn} options={[{ value: 'all', label: 'All functions' }, ...fns.map((f) => ({ value: f, label: f }))]} />
        <Select ariaLabel="Level" value={lvl} onChange={setLvl} options={levelOptions} />
        <span className="text-[0.75rem] text-muted">{formatCount(rows.length)} jobs</span>
      </div>
      {rows.length === 0 ? (
        <EmptyState compact message="No catalog jobs match these filters." />
      ) : (
        <TableScroll className="max-h-[560px]">
          <Table caption="CPS catalog">
            <THead sticky>
              <TR>
                <TH>CPS code</TH>
                <TH>Title</TH>
                <TH>Module</TH>
                <TH>Function · Area</TH>
                <TH>Level</TH>
              </TR>
            </THead>
            <TBody>
              {rows.slice(0, ROW_LIMIT).map((j) => (
                <Fragment key={j.code}>
                  <TR className="cursor-pointer" onClick={() => setOpen(open === j.code ? null : j.code)}>
                    <TD><CpsCode code={j.code} /></TD>
                    <TD className="font-medium text-ink">{j.title}</TD>
                    <TD className="text-ink-soft">{CPS_MODULES[j.mod] ?? j.mod}</TD>
                    <TD className="text-ink-soft">{j.fn} · {j.area}</TD>
                    <TD><CpsLevelChip level={j.lvl} /></TD>
                  </TR>
                  {open === j.code && (
                    <TR>
                      <TD colSpan={5} className="bg-bg/60 text-[0.78rem] leading-relaxed text-ink-soft">{j.desc}</TD>
                    </TR>
                  )}
                </Fragment>
              ))}
            </TBody>
          </Table>
          {rows.length > ROW_LIMIT && (
            <p className="px-3 py-2 text-[0.72rem] text-muted">Showing {ROW_LIMIT} of {formatCount(rows.length)} — narrow the search to see more.</p>
          )}
        </TableScroll>
      )}
    </div>
  );
}

function GridTab() {
  const displayCols = [...LEVELS, 'Ex' as const];
  return (
    <div className="space-y-4">
      <p className="max-w-3xl text-[0.8rem] leading-relaxed text-ink-soft">
        Each level is defined by six factors — knowledge, complexity, discretion & impact, collaboration, supervision and experience —
        so a P4 means the same thing in every participating firm. The platform's labels stay: dashboards keep their familiar axis and the grid beneath gains precision.
      </p>
      <TableScroll>
        <Table caption="Career grid display mapping">
          <THead>
            <TR>
              <TH>Stream</TH>
              {displayCols.map((d) => (
                <TH key={d} align="center">{DISPLAY_LABELS[d]}</TH>
              ))}
              <TH align="center">Off-axis</TH>
            </TR>
          </THead>
          <TBody>
            {CPS_STREAMS.map((s) => (
              <TR key={s.id}>
                <TD className="font-medium text-ink">{s.label}</TD>
                {[...displayCols, 'Su' as const].map((d) => {
                  const ids = CPS_LEVELS.filter((l) => l.stream === s.id && displayLevelOf(l.id) === d);
                  return (
                    <TD key={d} align="center">
                      <div className="flex flex-wrap justify-center gap-1">
                        {ids.map((l) => (
                          <span key={l.id} title={l.name} className="rounded border border-navy-500/25 bg-navy-500/[0.06] px-1.5 py-0.5 font-mono text-[0.7rem] font-semibold text-navy-700">
                            {l.id}
                          </span>
                        ))}
                      </div>
                    </TD>
                  );
                })}
              </TR>
            ))}
          </TBody>
        </Table>
      </TableScroll>
      <p className="text-[0.75rem] text-muted">
        Executive (E1–E3) and Support (S1–S5) jobs are catalogued and benchmarked in the Benchmark Module but sit outside the platform's five-level pricing axis.
      </p>
      <TableScroll>
        <Table caption="Career grid levels">
          <THead>
            <TR>
              <TH>Level</TH>
              <TH>Definition</TH>
              <TH align="right">Spine</TH>
              <TH>Platform label</TH>
              <TH align="right">Catalog jobs</TH>
            </TR>
          </THead>
          <TBody>
            {[...CPS_LEVELS].sort((a, b) => b.spine - a.spine || a.id.localeCompare(b.id)).map((l) => {
              const d = displayLevelOf(l.id);
              return (
                <TR key={l.id}>
                  <TD className="font-mono font-semibold text-navy-700">{l.id}</TD>
                  <TD className="text-ink-soft">{l.name}</TD>
                  <TD align="right" className="tabular-nums">{l.spine}</TD>
                  <TD>{d ? DISPLAY_LABELS[d] : '—'}</TD>
                  <TD align="right" className="tabular-nums">{CPS_JOBS.filter((j) => j.lvl === l.id).length}</TD>
                </TR>
              );
            })}
          </TBody>
        </Table>
      </TableScroll>
    </div>
  );
}

function SlotTab() {
  const [result, setResult] = useState<SlotResult | null>(null);
  const [key, setKey] = useState(0);
  return (
    <div className="space-y-4">
      <p className="max-w-3xl text-[0.8rem] leading-relaxed text-ink-soft">
        The two-test gate. Test one — content match: the description is scored against every catalog job description and you pick the job that
        covers ≥{MATCH_BANDS.AUTO}% of the role ({MATCH_BANDS.REVIEW}–{MATCH_BANDS.AUTO - 1}% review band, below {MATCH_BANDS.REVIEW}% leveling-first).
        Test two — the six-factor leveling check, always required: it must agree with the matched job within two spine steps, otherwise the slot is flagged for review.
      </p>
      {result ? (
        <div className="space-y-3 rounded-lg border border-brand-green/30 bg-brand-green/[0.05] p-4">
          <div className="flex flex-wrap items-center gap-2">
            {result.flagged ? <Badge variant="amber">Slotted with flag</Badge> : <Badge variant="green">Slotted</Badge>}
            <span className="text-[0.9rem] font-semibold text-ink">{result.job.title}</span>
            <CpsCode code={result.job.code} />
            <CpsLevelChip level={result.job.lvl} />
            <MatchBandBadge pct={result.pct} band={result.band} />
            <span className="text-[0.75rem] text-muted">
              derived <span className="font-mono">{result.derivedLevel}</span> · {result.levelDistance} spine step{result.levelDistance === 1 ? '' : 's'}
            </span>
            {result.flagged && <Badge variant="amber">Flagged for review — levels disagree</Badge>}
          </div>
          <p className="text-[0.78rem] text-ink-soft">{result.job.desc}</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setResult(null);
                setKey((k) => k + 1);
              }}
              className="rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium text-ink-soft hover:text-navy-700"
            >
              Slot another role
            </button>
            {BENCHMARK_MODULE_URL && (
            <a
              href={BENCHMARK_MODULE_URL}
              className="rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium text-ink-soft hover:text-navy-700"
            >
              Submit pay data in the Benchmark Module →
            </a>
            )}
          </div>
        </div>
      ) : (
        <SlotPanel key={key} onConfirm={setResult} />
      )}
    </div>
  );
}
