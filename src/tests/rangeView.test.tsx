import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { ExecutiveSummary } from '@/modules/summary/ExecutiveSummary';
import { Dashboard } from '@/modules/dashboard/Dashboard';
import { axisTicks, dotColorFor } from '@/components/charts/PercentileBandChart';
import { CHART } from '@/components/charts/chartTheme';
import { slottedPay, spineCurve } from '@/lib/cpsMarket';
import type { FeedDashboard } from '@/lib/cpsFeed';
import { cpsJob, CPS_JOBS } from '@/lib/cps';
import type { Employee, JobArchitecture } from '@/domain/employee';
import { useAppStore } from '@/store/useAppStore';

describe('market range chart view', () => {
  beforeEach(() => useAppStore.setState({ rangeView: 'whisker', weighting: 'FIRM' }));

  it('switches the Executive Summary boxes to dots and back', () => {
    const { container } = render(<MemoryRouter><ExecutiveSummary /></MemoryRouter>);
    expect(container.querySelectorAll('[data-band-chart]')).toHaveLength(0);
    fireEvent.click(screen.getByRole('radio', { name: 'Dots' }));
    expect(container.querySelectorAll('[data-band-chart]').length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('radio', { name: 'Whisker' }));
    expect(container.querySelectorAll('[data-band-chart]')).toHaveLength(0);
  });

  it('shares the choice with the other range charts', () => {
    useAppStore.setState({ rangeView: 'dots' });
    const { container } = render(<MemoryRouter><Dashboard /></MemoryRouter>);
    expect(container.querySelectorAll('[data-band-dot]')).toHaveLength(15); // rungs only, no roll-ups
    expect(screen.getByRole('radio', { name: 'Dots' })).toBeChecked();
    expect(screen.getByText(/5th–95th and 25th–75th bands, median line/)).toBeInTheDocument();
  });
});

describe('percentile band chart', () => {
  it('colours dots by position against the market, as on the feedback report', () => {
    expect(dotColorFor({ value: 100, p25: 80, p50: 100 })).toBe(CHART.green);
    expect(dotColorFor({ value: 80, p25: 80, p50: 100 })).toBe(CHART.amber);
    expect(dotColorFor({ value: 79, p25: 80, p50: 100 })).toBe(CHART.red);
  });

  it('uses round ticks from zero', () => {
    expect(axisTicks(430)).toEqual([0, 100, 200, 300, 400]);
  });

  const cell = (sublevel: string, spine: number, m: number) => ({
    sublevel, spine, careerLevel: null,
    market: { min: m * 0.8, p25: m * 0.9, median: m, p75: m * 1.1, max: m * 1.2, average: m },
    samples: { firms: 5, incumbents: 20 },
  });

  it('orders the market curve by spine and averages levels sharing a step', () => {
    const dash = { sublevels: [cell('P4', 13, 100), cell('P5', 15, 150), cell('M2', 13, 120), cell('P3', 11, 80)] } as FeedDashboard;
    const c = spineCurve(dash);
    expect(c.map((s) => s.spine)).toEqual([11, 13, 15]);
    expect(c[1]!.levels).toEqual(['P4', 'M2']);
    expect(c[1]!.market.median).toBe(110);
  });

  it('plots only employees in slotted roles with a published level', () => {
    const job = cpsJob(CPS_JOBS[0]!.code)!;
    const dash = { sublevels: [cell(job.lvl, 11, 80000)] } as FeedDashboard;
    const ja = [{ id: 'a', jobFamily: 'Tech', level: 'An', grade: 'G1', geography: 'HQ', benchmarkJobCode: job.code, benchmarkMatchConfidence: { value: 0.8, provenance: 'MEASURED' } }] as JobArchitecture[];
    const emp = (id: string, jobFamily: string) => ({ id, displayName: id, jobFamily, level: 'An', basePay: 50 }) as Employee;
    const out = slottedPay([emp('1', 'Tech'), emp('2', 'Risk')], ja, dash, 'GND', 2);
    expect(out.map((e) => [e.id, e.payUsd])).toEqual([['1', 100000]]);
  });
});
