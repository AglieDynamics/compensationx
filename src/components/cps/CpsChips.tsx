import { Badge } from '@/components/ui/Badge';
import { BAND_LABELS, levelChipLabel, type MatchBand } from '@/lib/cps';
import { cn } from '@/lib/cn';

/** "P4 · Manager": grid level with its platform display label. */
export function CpsLevelChip({ level, className }: { level: string; className?: string }) {
  return (
    <span
      title="CPS career-grid level · platform display label"
      className={cn(
        'inline-flex items-center rounded-md border border-navy-500/25 bg-navy-500/[0.06] px-1.5 py-0.5 font-mono text-[0.68rem] font-semibold text-navy-700',
        className,
      )}
    >
      {levelChipLabel(level)}
    </span>
  );
}

const BAND_VARIANT: Record<MatchBand, 'green' | 'amber' | 'red'> = { auto: 'green', review: 'amber', leveling: 'red' };

/** Content-match score with its 75% / 60% band. */
export function MatchBandBadge({ pct, band }: { pct: number; band: MatchBand }) {
  return (
    <Badge variant={BAND_VARIANT[band]} title={BAND_LABELS[band]}>
      {pct}% · {band === 'auto' ? 'Auto' : band === 'review' ? 'Review' : 'Leveling'}
    </Badge>
  );
}

export function CpsCode({ code, className }: { code: string; className?: string }) {
  return <span className={cn('whitespace-nowrap font-mono text-[0.72rem] text-ink-soft', className)}>{code}</span>;
}
