/**
 * Loads the CryptoPayScale market feed (/api/cps/market) once per session and
 * shares it across modules. The Market page passes a cycle to browse history;
 * everyone else reads the latest cycle from the shared cache.
 */

import { useEffect, useState } from 'react';
import type { FeedIndexEntry, StoredFeed } from '@/lib/cpsFeed';

export interface MarketResponse {
  configured: boolean;
  index: FeedIndexEntry[];
  feed: StoredFeed | null;
}

export type CpsMarketState =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'ready'; data: MarketResponse };

const cache = new Map<string, Promise<MarketResponse>>();

function load(cycle: string | null, force: boolean): Promise<MarketResponse> {
  const key = cycle ?? '';
  if (!force && cache.has(key)) return cache.get(key)!;
  const p = fetch(`/api/cps/market${cycle ? `?cycle=${encodeURIComponent(cycle)}` : ''}`, { credentials: 'same-origin' }).then(async (res) => {
    const ct = res.headers.get('content-type') ?? '';
    if (!ct.includes('application/json')) throw new Error('The platform API is not available here (it runs on Vercel).');
    if (res.status === 401) throw new Error('Your session has expired — sign in again to load market data.');
    if (!res.ok) throw new Error(`The platform API responded ${res.status}.`);
    return (await res.json()) as MarketResponse;
  });
  cache.set(key, p);
  p.catch(() => cache.delete(key));
  return p;
}

/** `reload` > 0 forces a fresh fetch (refresh button). */
export function useCpsMarket(cycle: string | null = null, reload = 0): CpsMarketState {
  const [state, setState] = useState<CpsMarketState>({ kind: 'loading' });
  useEffect(() => {
    let cancelled = false;
    setState({ kind: 'loading' });
    load(cycle, reload > 0)
      .then((data) => !cancelled && setState({ kind: 'ready', data }))
      .catch((e: unknown) => !cancelled && setState({ kind: 'error', message: e instanceof Error ? e.message : String(e) }));
    return () => {
      cancelled = true;
    };
  }, [cycle, reload]);
  return state;
}
