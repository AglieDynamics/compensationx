/**
 * Slot a role onto a CPS benchmark code (Module Design §5).
 *
 * Test one — content match: the description is scored against catalog job
 * descriptions, title-agnostic. ≥75% auto-confirms; 60–74% needs a reviewer to
 * pick from the top candidates; <60% resolves leveling-first.
 * Test two — level verification: six factor answers derive a stream-level that
 * must agree with the slotted job's level within two spine steps.
 */

import { useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { CpsCode, CpsLevelChip, MatchBandBadge } from './CpsChips';
import {
  CPS_MODULES,
  DISPLAY_LABELS,
  platformLevelOf,
  deriveLevel,
  LEVELING_FACTORS,
  levelsAgree,
  matchRole,
  MIN_DESCRIPTION_CHARS,
  type CpsJob,
  type CpsMatch,
} from '@/lib/cps';
import { cn } from '@/lib/cn';
import type { Level } from '@/domain/levels';

export interface SlotResult {
  job: CpsJob;
  pct: number;
  band: CpsMatch['band'];
  derivedLevel: string | null;
  levelAgrees: boolean | null;
}

interface SlotPanelProps {
  /** Grid levels to rank first (e.g. those behind the row's platform level). */
  preferLevels?: string[];
  /** The platform level the record is held at; a slot that displays differently is flagged. */
  expectLevel?: Level;
  initialDescription?: string;
  initialTitle?: string;
  confirmLabel?: string;
  onConfirm: (r: SlotResult) => void;
  onCancel?: () => void;
  className?: string;
}

const inputCls =
  'w-full rounded-lg border border-border bg-card px-2.5 py-1.5 text-[0.82rem] text-ink placeholder:text-muted/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-navy-500/30';

export function SlotPanel({
  preferLevels,
  expectLevel,
  initialDescription = '',
  initialTitle = '',
  confirmLabel = 'Confirm slot',
  onConfirm,
  onCancel,
  className,
}: SlotPanelProps) {
  const [desc, setDesc] = useState(initialDescription);
  const [title, setTitle] = useState(initialTitle);
  const [picked, setPicked] = useState<string | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>(() => LEVELING_FACTORS.map(() => null));
  const [showLeveling, setShowLeveling] = useState(false);

  const matches = useMemo(() => matchRole(desc, { titleHint: title, topN: 5, preferLevels }), [desc, title, preferLevels]);
  const top = matches[0];
  const chosen = matches.find((m) => m.job.code === picked) ?? (top?.band === 'auto' ? top : undefined);
  const needsLeveling = top ? top.band === 'leveling' : false;
  const derived = answers.every((a) => a != null) ? deriveLevel(answers as number[]) : null;
  const agrees = chosen && derived ? levelsAgree(chosen.job.lvl, derived) : null;
  const tooShort = desc.trim().length < MIN_DESCRIPTION_CHARS;
  const levelingOpen = showLeveling || needsLeveling;
  const canConfirm = !!chosen && (!needsLeveling || derived != null) && agrees !== false;

  return (
    <div className={cn('space-y-4', className)}>
      <div className="grid gap-3 md:grid-cols-[1fr_2fr]">
        <label className="flex flex-col gap-1">
          <span className="text-[0.68rem] font-semibold uppercase tracking-wide text-muted">Internal title (a hint, never the test)</span>
          <input className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Senior Protocol Engineer" aria-label="Internal title" />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[0.68rem] font-semibold uppercase tracking-wide text-muted">Role description — what the job does</span>
          <textarea
            className={cn(inputCls, 'min-h-[76px]')}
            value={desc}
            onChange={(e) => {
              setDesc(e.target.value);
              setPicked(null);
            }}
            placeholder="Describe the work, scope and deliverables. Matching is content-based, so the description decides the slot."
            aria-label="Role description"
          />
          {tooShort && (
            <span className="text-[0.7rem] text-muted">
              At least {MIN_DESCRIPTION_CHARS} characters ({desc.trim().length}/{MIN_DESCRIPTION_CHARS}).
            </span>
          )}
        </label>
      </div>

      {matches.length > 0 && (
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2 text-[0.75rem] text-muted">
            <span className="font-semibold text-ink-soft">Top catalog matches</span>
            {top?.band === 'auto' && <span>Top match clears the 75% gate and auto-confirms.</span>}
            {top?.band === 'review' && <span>60–74%: pick the right job from the candidates (review).</span>}
            {top?.band === 'leveling' && <span>Below 60%: answer the leveling check first, then pick.</span>}
          </div>
          <ul className="divide-y divide-border rounded-lg border border-border">
            {matches.map((m) => {
              const isChosen = chosen?.job.code === m.job.code;
              return (
                <li key={m.job.code}>
                  <button
                    type="button"
                    onClick={() => setPicked(m.job.code)}
                    aria-pressed={isChosen}
                    className={cn(
                      'flex w-full flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2 text-left transition-colors hover:bg-navy-500/[0.04]',
                      isChosen && 'bg-navy-500/[0.07]',
                    )}
                  >
                    <span className={cn('flex h-4 w-4 items-center justify-center rounded-full border', isChosen ? 'border-navy-500 bg-navy-500 text-white' : 'border-border')}>
                      {isChosen && <Check size={11} />}
                    </span>
                    <span className="min-w-[12rem] flex-1">
                      <span className="block text-[0.82rem] font-medium text-ink">{m.job.title}</span>
                      <span className="block text-[0.7rem] text-muted">
                        {CPS_MODULES[m.job.mod] ?? m.job.mod} · {m.job.fn} · {m.job.area}
                      </span>
                    </span>
                    <CpsCode code={m.job.code} />
                    <CpsLevelChip level={m.job.lvl} />
                    <MatchBandBadge pct={m.pct} band={m.band} />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div className="rounded-lg border border-border bg-bg/60 p-3">
        <button
          type="button"
          className="text-[0.78rem] font-semibold text-navy-700 hover:underline disabled:no-underline"
          onClick={() => setShowLeveling((v) => !v)}
          disabled={needsLeveling}
        >
          {levelingOpen ? 'Leveling check — six factors' : 'Add the leveling check (six factors)'}
        </button>
        {levelingOpen && (
          <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {LEVELING_FACTORS.map((f, i) => (
              <label key={f.f} className="flex flex-col gap-1">
                <span className="text-[0.7rem] font-semibold text-ink-soft">{f.f}</span>
                <select
                  className={inputCls}
                  value={answers[i] ?? ''}
                  onChange={(e) => setAnswers((a) => a.map((x, j) => (j === i ? (e.target.value === '' ? null : Number(e.target.value)) : x)))}
                  aria-label={f.f}
                >
                  <option value="">Choose…</option>
                  {f.opts.map(([label, v]) => (
                    <option key={label} value={v}>{label}</option>
                  ))}
                </select>
              </label>
            ))}
          </div>
        )}
        {derived && (
          <div className="mt-3 flex flex-wrap items-center gap-2 text-[0.78rem]">
            <span className="text-muted">Derived level</span>
            <CpsLevelChip level={derived} />
            {agrees === true && <Badge variant="green">Agrees with slotted level</Badge>}
            {agrees === false && (
              <Badge variant="red">More than two spine steps from {chosen?.job.lvl} — pick a job at the derived level</Badge>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={!canConfirm}
          onClick={() =>
            chosen &&
            onConfirm({ job: chosen.job, pct: chosen.pct, band: chosen.band, derivedLevel: derived, levelAgrees: agrees })
          }
          className="inline-flex items-center gap-1.5 rounded-md bg-navy-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy-900 disabled:cursor-not-allowed disabled:bg-muted/40"
        >
          <Check size={13} /> {confirmLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium text-ink-soft hover:text-navy-700">
            Cancel
          </button>
        )}
        {chosen && expectLevel && platformLevelOf(chosen.job.lvl) !== expectLevel && (
          <Badge variant="amber" title="The slotted job prices at a different platform level than this record.">
            {chosen.job.lvl} displays as {(() => { const p = platformLevelOf(chosen.job.lvl); return p ? DISPLAY_LABELS[p] : 'off-axis'; })()}, record is {DISPLAY_LABELS[expectLevel]}
          </Badge>
        )}
        {chosen && (
          <span className="text-[0.75rem] text-muted">
            Slotting to <span className="font-mono">{chosen.job.code}</span>
            {chosen.band !== 'auto' && ' — reviewer-confirmed'}
          </span>
        )}
      </div>
    </div>
  );
}
