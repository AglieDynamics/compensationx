/**
 * GET /api/cps/market[?cycle=ID] — the CryptoPayScale market data received
 * from the Benchmark Module, for signed-in platform users only.
 * Returns { configured, index, feed } where feed is the requested (or latest) cycle.
 */
import { get } from '@vercel/blob';
import { feedKeys, type FeedIndexEntry, type StoredFeed } from '../../src/lib/cpsFeed.js';
import { isSignedIn } from '../_lib/session.js';

const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'private, no-store' } });

async function readJson<T>(pathname: string): Promise<T | null> {
  const r = await get(pathname, { access: 'private' }).catch(() => null);
  if (!r || r.statusCode !== 200) return null;
  try {
    return JSON.parse(await new Response(r.stream).text()) as T;
  } catch {
    return null;
  }
}

export default {
  async fetch(req: Request): Promise<Response> {
    if (req.method !== 'GET') return json({ error: 'method not allowed' }, 405);
    if (!(await isSignedIn(req))) return json({ error: 'sign in required' }, 401);
    if (!process.env.BLOB_READ_WRITE_TOKEN) return json({ configured: false, index: [], feed: null });

    const cycle = new URL(req.url).searchParams.get('cycle');
    if (cycle && !/^[A-Za-z0-9._-]{1,64}$/.test(cycle)) return json({ error: 'bad cycle' }, 400);
    const [index, feed] = await Promise.all([
      readJson<FeedIndexEntry[]>(feedKeys.index),
      readJson<StoredFeed>(cycle ? feedKeys.cycle(cycle) : feedKeys.latest),
    ]);
    return json({ configured: true, index: index ?? [], feed });
  },
};
