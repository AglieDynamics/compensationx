/**
 * Everything a module needs to compare slotted roles with the CryptoPayScale
 * market: the latest feed dashboard, the firm currency and the FX rate.
 */

import { useMemo } from 'react';
import type { FeedBundle, FeedDashboard, FeedLens } from '@/lib/cpsFeed';
import { CPS_DEFAULT_COMPONENT, isFxModeled, pickDashboard } from '@/lib/cpsMarket';
import { useCpsMarket, type CpsMarketState } from '@/lib/useCpsMarket';
import { DEFAULT_ASSUMPTIONS } from '@/lib/assumptions';
import { useAppStore } from '@/store/useAppStore';
import { useInputsStore } from '@/store/inputsStore';

export interface CpsComparison {
  state: CpsMarketState;
  bundle: FeedBundle | null;
  dash: FeedDashboard | undefined;
  currency: string;
  fxToUsd: number;
  /** The USD figures depend on the entered rate (dataset is not USD). */
  fxModeled: boolean;
  /** The rate is still the sample default, not one the user entered. */
  fxDefault: boolean;
}

export function useCpsComparison(lens: FeedLens = 'record', component: string = CPS_DEFAULT_COMPONENT): CpsComparison {
  const state = useCpsMarket();
  const currency = useAppStore((s) => s.dataset.meta.currency);
  const fxToUsd = useInputsStore((s) => s.assumptions.fxToUsd);
  const bundle = state.kind === 'ready' ? (state.data.feed?.bundle ?? null) : null;
  const dash = useMemo(() => pickDashboard(bundle, lens, component), [bundle, lens, component]);
  return {
    state,
    bundle,
    dash,
    currency,
    fxToUsd,
    fxModeled: isFxModeled(currency),
    fxDefault: fxToUsd === DEFAULT_ASSUMPTIONS.fxToUsd,
  };
}
