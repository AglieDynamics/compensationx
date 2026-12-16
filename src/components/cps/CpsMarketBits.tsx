/**
 * Small shared pieces for showing slotted roles against the CryptoPayScale
 * market: position badge, FX/provenance note, feed status line and the
 * firm-vs-market by CPS level table (Summary Dashboard, Market page).
 */

import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { Table, TableScroll, TBody, TD, TH, THead, TR } from '@/components/ui/Table';
import { CpsLevelChip } from './CpsChips';
import { formatCompaRatio, formatCount } from '@/lib/format';
import { usdFmt, type FirmLevelRow, type MarketPosition } from '@/lib/cpsMarket';
import type { CpsComparison } from '@/lib/useCpsComparison';

export function PositionBadge({ pos }: { pos: MarketPosition }) {
  if (!pos.band) return <span className="text-[0.72rem] text-muted">—</span>;
  const p = pos.percentile != null ? ` · ~P${pos.percentile}` : '';
  if (pos.band === 'below') return <Badge variant="red">Below P25{p}</Badge>;
  if (pos.band === 'above') return <Badge variant="navy">Above P75{p}</Badge>;
  return <Badge variant="green">Within P25–P75{p}</Badge>;
}

/** One-line note on currency conversion and where to change it. */
export function FxNote({ cmp }: { cmp: CpsComparison }) {
  if (!cmp.fxModeled) return <span className="text-[0.72rem] text-muted">Firm pay and market are both USD.</span>;
  return (
    <span className="text-[0.72rem] text-muted">
      Firm pay converted at 1 {cmp.currency} = {cmp.fxToUsd} USD
      {cmp.fxDefault ? (
        <>
          {' '}
          <Badge variant="amber" title="Sample default — enter your rate in Inputs & Assumptions">Assumed rate</Badge>
        </>
      ) : (
        <>
          {' '}
          <Badge variant="outline">Entered rate</Badge>
        </>
      )}{' '}
      ·{' '}
      <Link to="/capital/inputs" className="font-medium text-navy-700 underline-offset-2 hover:underline">
        change
      </Link>
    </span>
  );
}

/** Why there is no comparison yet (feed missing / not loaded). Null when the feed is usable. */
export function feedProblem(cmp: CpsComparison): string | null {
  const s = cmp.state;
  if (s.kind === 'loading') return 'Loading CryptoPayScale market data…';
  if (s.kind === 'error') return s.message;
  if (!s.data.configured) return 'The CryptoPayScale market feed is not connected yet.';
  if (!cmp.bundle) return 'No CryptoPayScale market cycle received yet — send one from the Benchmark Module.';
  if (!cmp.dash) return 'The latest cycle has no cells for this component.';
  return null;
}

export function FirmVsMarketTable({ rows, emptyHint }: { rows: FirmLevelRow[]; emptyHint?: string }) {
  if (!rows.length)
    return (
      <EmptyState
        compact
        title="No roles slotted yet"
        message={
          <>
            {emptyHint ?? 'Slot roles onto CPS benchmark codes to compare them with the CryptoPayScale market.'}{' '}
            <Link to="/employees" className="font-medium text-navy-700 underline-offset-2 hover:underline">
              Slot roles in Employees →
            </Link>
          </>
        }
      />
    );
  return (
    <TableScroll>
      <Table caption="Firm vs CryptoPayScale market by CPS level">
        <THead sticky>
          <TR>
            <TH>CPS level</TH>
            <TH align="right">Roles</TH>
            <TH align="right">Employees</TH>
            <TH align="right" className="border-l border-border">Your firm median</TH>
            <TH align="right">Market P25</TH>
            <TH align="right">Market median</TH>
            <TH align="right">Market P75</TH>
            <TH align="right" className="border-l border-border">Compa-ratio</TH>
            <TH>Position</TH>
          </TR>
        </THead>
        <TBody>
          {rows.map((r) => (
            <TR key={r.cpsLevel}>
              <TD>
                <CpsLevelChip level={r.cpsLevel} />
              </TD>
              <TD align="right" className="tabular-nums">
                {formatCount(r.roles.length)}
                {r.flaggedRoles > 0 && (
                  <Badge variant="amber" className="ml-1" title="Slots whose leveling check disagreed — in review">
                    {r.flaggedRoles} flagged
                  </Badge>
                )}
              </TD>
              <TD align="right" className="tabular-nums">{formatCount(r.employees)}</TD>
              <TD align="right" className="border-l border-border/60 font-semibold tabular-nums text-ink">{usdFmt(r.firmMedianUsd)}</TD>
              <TD align="right" className="tabular-nums">{usdFmt(r.cell?.market.p25)}</TD>
              <TD align="right" className="tabular-nums">{usdFmt(r.cell?.market.median)}</TD>
              <TD align="right" className="tabular-nums">{usdFmt(r.cell?.market.p75)}</TD>
              <TD align="right" className="border-l border-border/60 tabular-nums">
                {r.cell ? formatCompaRatio(r.position.compa) : <span className="text-[0.72rem] text-muted">not published</span>}
              </TD>
              <TD>
                <PositionBadge pos={r.position} />
              </TD>
            </TR>
          ))}
        </TBody>
      </Table>
    </TableScroll>
  );
}
