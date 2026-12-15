/**
 * Slot a role onto a CPS benchmark code — the two-test gate, step by step,
 * exactly as in the CryptoPayScale Benchmark MVP (Module Design §5):
 *
 *   1. Describe   — title is a hint; the 2–4 sentence description is what is scored.
 *   2. Match      — test one of two: top five catalog jobs by description
 *                   similarity. The user picks the one that covers ≥75% of the
 *                   job (≥75% good match · 60–74% review band · <60% leveling-first).
 *   3. Leveling   — test two of two, always required: six factors derive a
 *                   stream-level from the career grid.
 *   4. Gate result — content match, derived level and level agreement. A gap of
 *                   more than two spine steps is FLAGGED for human review; it is
 *                   never blocked.
 */

import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { CpsCode, CpsLevelChip } from './CpsChips';
import {
  cpsLevel,
  deriveLevel,
  DISPLAY_LABELS,
  LEVEL_AGREEMENT_MAX_SPINE_STEPS,
  LEVELING_FACTORS,
  matchRole,
  MIN_DESCRIPTION_CHARS,
  platformLevelOf,
  spineDistance,
  type CpsJob,
  type CpsMatch,
} from '@/lib/cps';
import { cn } from '@/lib/cn';
import type { Level } from '@/domain/levels';

export interface SlotResult {
  job: CpsJob;
  pct: number;
  band: CpsMatch['band'];
  derivedLevel: string;
  /** Spine steps between the matched job's level and the derived level. */
  levelDistance: number;
  /** True when the two tests disagree by more than two spine steps — goes to human review. */
  flagged: boolean;
}

interface SlotPanelProps {
  /** The platform level the record is held at; shown for reference in the gate result. */
  expectLevel?: Level;
  initialDescription?: string;
  initialTitle?: string;
  confirmLabel?: string;
  onConfirm: (r: SlotResult) => void;
  onCancel?: () => void;
  className?: string;
}

type Step = 0 | 1 | 2 | 3;
const STEP_NAMES = ['Describe', 'Content match', 'Leveling check', 'Gate result'] as const;

const inputCls =
  'w-full rounded-lg border border-border bg-card px-2.5 py-1.5 text-[0.82rem] text-ink placeholder:text-muted/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-navy-500/30';
const btnPrimary =
  'inline-flex items-center gap-1.5 rounded-md bg-navy-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy-900 disabled:cursor-not-allowed disabled:bg-muted/40';
const btnGhost =
  'inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium text-ink-soft hover:text-navy-700';

function BandPill({ pct, band }: { pct: number; band: CpsMatch['band'] }) {
  if (band === 'auto') return <Badge variant="green" title={`${pct}%`}>≥75% · good match</Badge>;
  if (band === 'review') return <Badge variant="amber" title={`${pct}%`}>60–74% · review band</Badge>;
  return <Badge variant="red" title={`${pct}%`}>&lt;60% · leveling-first</Badge>;
}

export function SlotPanel({
  expectLevel,
  initialDescription = '',
  initialTitle = '',
  confirmLabel = 'Confirm slot',
  onConfirm,
  onCancel,
  className,
}: SlotPanelProps) {
  const [step, setStep] = useState<Step>(0);
  const [title, setTitle] = useState(initialTitle);
  const [desc, setDesc] = useState(initialDescription);
  const [matches, setMatches] = useState<CpsMatch[]>([]);
  const [sel, setSel] = useState<number | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>(() => LEVELING_FACTORS.map(() => null));
  const [derived, setDerived] = useState<string | null>(null);

  const tooShort = desc.trim().length < MIN_DESCRIPTION_CHARS;
  const chosen = sel != null ? matches[sel] : undefined;

  const runMatch = () => {
    setMatches(matchRole(desc, { titleHint: title, topN: 5 }));
    setSel(null);
    setStep(1);
  };

  return (
    <div className={cn('space-y-4', className)}>
      {/* progress bar, one segment per step */}
      <div>
        <div className="grid grid-cols-4 gap-1.5" aria-hidden>
          {STEP_NAMES.map((n, i) => (
            <div key={n} className={cn('h-1.5 rounded-full', i <= step ? 'bg-navy-500' : 'bg-border')} />
          ))}
        </div>
        <div className="mt-1.5 text-[0.72rem] font-medium text-muted">
          Step {step + 1} of 4 — {STEP_NAMES[step]}
        </div>
      </div>

      {step === 0 && (
        <div className="space-y-3">
          <h3 className="text-[0.95rem] font-semibold text-ink">Who is in the role, and what do they do?</h3>
          <label className="flex flex-col gap-1">
            <span className="text-[0.72rem] font-semibold text-ink-soft">Job title (a hint, never the test)</span>
            <input className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Senior Smart Contract Engineer" aria-label="Job title" />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[0.72rem] font-semibold text-ink-soft">
              Describe the role in 2–4 sentences — responsibilities, not buzzwords. This is what the matcher scores.
            </span>
            <textarea
              className={cn(inputCls, 'min-h-[92px]')}
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="What the role builds, decides, owns; who it works with; what breaks if it's wrong."
              aria-label="Role description"
            />
            <span className="text-[0.7rem] text-muted">
              {desc.trim().length} characters{tooShort ? ` — at least ${MIN_DESCRIPTION_CHARS} needed` : ''}
            </span>
          </label>
          <div className="flex items-center gap-2">
            {onCancel && (
              <button type="button" className={btnGhost} onClick={onCancel}>
                Cancel
              </button>
            )}
            <span className="flex-1" />
            <button type="button" className={btnPrimary} disabled={tooShort} onClick={runMatch}>
              Run content match <ArrowRight size={13} />
            </button>
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-3">
          <h3 className="text-[0.95rem] font-semibold text-ink">Content match (test one of two)</h3>
          <p className="text-[0.78rem] text-muted">
            Top candidates by description similarity. Pick the one that covers ≥75% of the job — title is irrelevant.
          </p>
          <div className="space-y-2.5">
            {matches.map((m, i) => (
              <button
                key={m.job.code}
                type="button"
                onClick={() => setSel(i)}
                aria-pressed={sel === i}
                className={cn(
                  'block w-full rounded-xl border bg-card p-4 text-left transition-colors hover:border-navy-500/40',
                  sel === i ? 'border-navy-500 ring-1 ring-navy-500' : 'border-border',
                )}
              >
                <div className="flex flex-wrap items-start gap-x-3 gap-y-1">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[0.88rem] font-semibold text-ink">{m.job.title}</span>
                      <span className="rounded border border-navy-500/30 bg-navy-500/[0.06] px-1.5 py-0.5">
                        <CpsCode code={m.job.code} className="text-navy-700" />
                      </span>
                    </div>
                    <div className="mt-1 text-[0.74rem] text-muted">
                      {m.job.mod} · {m.job.fn} · {m.job.area}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-semibold tabular-nums text-ink">{m.pct}%</div>
                    <BandPill pct={m.pct} band={m.band} />
                  </div>
                </div>
                <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-border">
                  <div className="h-full rounded-full bg-gradient-to-r from-blue-400 to-navy-500" style={{ width: `${m.pct}%` }} />
                </div>
                <p className="mt-2.5 text-[0.78rem] leading-relaxed text-ink-soft">{m.job.desc}</p>
                {sel === i && (
                  <p className="mt-2 text-[0.78rem] text-ink">
                    <b>The 75% question:</b> does this describe at least three-quarters of the actual job?
                  </p>
                )}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button type="button" className={btnGhost} onClick={() => setStep(0)}>
              <ArrowLeft size={13} /> Back
            </button>
            <span className="flex-1" />
            <button type="button" className={btnPrimary} disabled={sel == null} onClick={() => setStep(2)}>
              Confirm match → leveling check
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-3">
          <h3 className="text-[0.95rem] font-semibold text-ink">Six-factor leveling check (test two of two)</h3>
          <p className="text-[0.78rem] text-muted">
            Independent of the match: the answers derive a stream-level from the career grid. It must agree with the matched job
            within {LEVEL_AGREEMENT_MAX_SPINE_STEPS} spine steps; a wider gap is flagged for review.
          </p>
          {LEVELING_FACTORS.map((f, qi) => (
            <fieldset key={f.f} className="mt-2">
              <legend className="text-[0.84rem] font-semibold text-ink">
                {qi + 1}. {f.f}
              </legend>
              <div className="mt-1.5 grid gap-1.5 sm:grid-cols-2">
                {f.opts.map(([label, v]) => (
                  <button
                    key={label}
                    type="button"
                    aria-pressed={answers[qi] === v}
                    onClick={() => setAnswers((a) => a.map((x, j) => (j === qi ? v : x)))}
                    className={cn(
                      'rounded-lg border px-3 py-2 text-left text-[0.78rem] transition-colors',
                      answers[qi] === v ? 'border-navy-500 bg-navy-500/[0.07] text-navy-900' : 'border-border bg-card text-ink-soft hover:border-navy-500/40',
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </fieldset>
          ))}
          <div className="flex items-center gap-2 pt-1">
            <button type="button" className={btnGhost} onClick={() => setStep(1)}>
              <ArrowLeft size={13} /> Back
            </button>
            <span className="text-[0.72rem] text-muted">{answers.filter((a) => a != null).length}/6 answered</span>
            <span className="flex-1" />
            <button
              type="button"
              className={btnPrimary}
              disabled={answers.some((a) => a == null)}
              onClick={() => {
                setDerived(deriveLevel(answers as number[]));
                setStep(3);
              }}
            >
              Derive level <ArrowRight size={13} />
            </button>
          </div>
        </div>
      )}

      {step === 3 && chosen && derived && (
        <GateResult
          match={chosen}
          derived={derived}
          expectLevel={expectLevel}
          confirmLabel={confirmLabel}
          onBack={() => setStep(2)}
          onConfirm={onConfirm}
        />
      )}
    </div>
  );
}

function GateResult({
  match,
  derived,
  expectLevel,
  confirmLabel,
  onBack,
  onConfirm,
}: {
  match: CpsMatch;
  derived: string;
  expectLevel?: Level;
  confirmLabel: string;
  onBack: () => void;
  onConfirm: (r: SlotResult) => void;
}) {
  const dist = spineDistance(match.job.lvl, derived) ?? 0;
  const agree = dist <= LEVEL_AGREEMENT_MAX_SPINE_STEPS;
  const slotDisplay = platformLevelOf(match.job.lvl);
  const kpi = 'rounded-xl border border-border bg-card p-3';
  return (
    <div className="space-y-3">
      <h3 className="text-[0.95rem] font-semibold text-ink">Gate result</h3>
      <div className="grid gap-2.5 sm:grid-cols-3">
        <div className={kpi}>
          <div className="text-xl font-semibold tabular-nums text-ink">{match.pct}%</div>
          <div className="mt-0.5 text-[0.72rem] text-muted">
            Content match · <span className="font-mono">{match.job.code}</span>
          </div>
        </div>
        <div className={kpi}>
          <div className="text-xl font-semibold text-ink">{derived}</div>
          <div className="mt-0.5 text-[0.72rem] text-muted">Derived level · {cpsLevel(derived)?.name ?? ''}</div>
        </div>
        <div className={kpi}>
          <div className={cn('text-xl font-semibold', agree ? 'text-brand-green' : 'text-[#9A7212]')}>{agree ? 'PASS' : 'FLAG'}</div>
          <div className="mt-0.5 text-[0.72rem] text-muted">
            Level agreement — job is {match.job.lvl}, derived {derived} ({dist} spine step{dist === 1 ? '' : 's'})
          </div>
        </div>
      </div>
      {agree ? (
        <p className="text-[0.8rem] text-ink-soft">
          Tests agree. The record slots as <span className="font-mono font-semibold">{match.job.code}</span>{' '}
          <CpsLevelChip level={match.job.lvl} />.
        </p>
      ) : (
        <p className="text-[0.8rem] text-[#9A7212]">
          <b>Flagged:</b> the leveling check disagrees with the matched job by more than {LEVEL_AGREEMENT_MAX_SPINE_STEPS} spine steps. The slot can
          still be saved — it carries the flag into human review.
        </p>
      )}
      {expectLevel && slotDisplay !== expectLevel && (
        <p className="text-[0.75rem] text-muted">
          Note: {match.job.lvl} displays as {slotDisplay ? DISPLAY_LABELS[slotDisplay] : 'off the five-level axis'} on the platform; this record is held
          at {DISPLAY_LABELS[expectLevel]}.
        </p>
      )}
      <div className="flex items-center gap-2">
        <button type="button" className={btnGhost} onClick={onBack}>
          <ArrowLeft size={13} /> Back
        </button>
        <span className="flex-1" />
        <button
          type="button"
          className={btnPrimary}
          onClick={() =>
            onConfirm({ job: match.job, pct: match.pct, band: match.band, derivedLevel: derived, levelDistance: dist, flagged: !agree })
          }
        >
          <Check size={13} /> {confirmLabel}
          {!agree && ' (flagged)'}
        </button>
      </div>
    </div>
  );
}
