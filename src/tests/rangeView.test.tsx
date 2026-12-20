import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { ExecutiveSummary } from '@/modules/summary/ExecutiveSummary';
import { Dashboard } from '@/modules/dashboard/Dashboard';
import { useAppStore } from '@/store/useAppStore';

describe('market range chart view', () => {
  beforeEach(() => useAppStore.setState({ rangeView: 'whisker', weighting: 'FIRM' }));

  it('switches the Executive Summary boxes to dots and back', () => {
    const { container } = render(<MemoryRouter><ExecutiveSummary /></MemoryRouter>);
    expect(container.querySelectorAll('[data-range-dots]')).toHaveLength(0);
    fireEvent.click(screen.getByRole('radio', { name: 'Dots' }));
    expect(container.querySelectorAll('[data-range-dots]').length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('radio', { name: 'Whisker' }));
    expect(container.querySelectorAll('[data-range-dots]')).toHaveLength(0);
  });

  it('shares the choice with the other range charts', () => {
    useAppStore.setState({ rangeView: 'dots' });
    render(<MemoryRouter><Dashboard /></MemoryRouter>);
    expect(screen.getByRole('radio', { name: 'Dots' })).toBeChecked();
    expect(screen.getByText(/dots at min, 25th, median, 75th and max/)).toBeInTheDocument();
  });
});
