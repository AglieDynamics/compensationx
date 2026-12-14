import { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { CPS_JOBS, CPS_MODULES, cpsJob, searchText, type CpsJob } from '@/lib/cps';
import { CpsCode, CpsLevelChip } from './CpsChips';

interface CpsJobPickerProps {
  value?: string;
  onChange: (job: CpsJob | null) => void;
  /** Grid levels to list first while searching. */
  preferLevels?: string[];
}

/** Search-and-pick a CPS catalog job by title, code or description. */
export function CpsJobPicker({ value, onChange, preferLevels }: CpsJobPickerProps) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const selected = cpsJob(value);

  const results = useMemo(() => {
    const needle = searchText(q).trim();
    if (needle.length < 2) return [];
    const prefer = new Set(preferLevels ?? []);
    return CPS_JOBS.filter((j) => searchText(`${j.code} ${j.title} ${j.area} ${j.fn}`).includes(needle))
      .sort((a, b) => Number(prefer.has(b.lvl)) - Number(prefer.has(a.lvl)))
      .slice(0, 8);
  }, [q, preferLevels]);

  if (selected) {
    return (
      <div className="flex min-h-8 flex-wrap items-center gap-1.5 rounded-lg border border-navy-500/30 bg-navy-500/[0.04] px-2 py-1">
        <span className="text-[0.8rem] font-medium text-ink">{selected.title}</span>
        <CpsCode code={selected.code} />
        <CpsLevelChip level={selected.lvl} />
        <button type="button" aria-label="Clear CPS job" onClick={() => onChange(null)} className="ml-auto rounded p-0.5 text-muted hover:text-navy-700">
          <X size={13} />
        </button>
      </div>
    );
  }

  return (
    <div className="relative">
      <input
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        placeholder="Search the CPS catalog, e.g. smart contract"
        aria-label="CPS benchmark job"
        className="h-8 w-full rounded-lg border border-border bg-card px-2.5 text-[0.82rem] text-ink placeholder:text-muted/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-navy-500/30"
      />
      {open && results.length > 0 && (
        <ul className="absolute z-30 mt-1 max-h-72 w-full min-w-[22rem] overflow-auto rounded-lg border border-border bg-card py-1 shadow-lg">
          {results.map((j) => (
            <li key={j.code}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  onChange(j);
                  setQ('');
                  setOpen(false);
                }}
                className="flex w-full flex-col gap-0.5 px-3 py-1.5 text-left hover:bg-navy-500/[0.05]"
              >
                <span className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[0.8rem] font-medium text-ink">{j.title}</span>
                  <CpsLevelChip level={j.lvl} />
                </span>
                <span className="text-[0.68rem] text-muted">
                  <CpsCode code={j.code} className="text-[0.68rem]" /> · {CPS_MODULES[j.mod] ?? j.mod} · {j.area}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
