/**
 * POST /api/cps/ingest — receives "Send to platform" deliveries from the
 * CryptoPayScale Benchmark Module (Render).
 *
 * Auth: X-CPS-Signature HMAC over the raw body with CPS_SHARED_SECRET (the
 * module's PLATFORM_SHARED_SECRET). No cookie — this is server-to-server.
 * Storage: private Vercel Blob (BLOB_READ_WRITE_TOKEN from the connected store).
 * Re-sending a cycle replaces it, so retries are idempotent.
 */
import { get, put } from '@vercel/blob';
import {
  feedKeys,
  MAX_BUNDLE_BYTES,
  upsertIndex,
  validateBundle,
  verifyCpsSignature,
  type FeedBundle,
  type FeedIndexEntry,
  type StoredFeed,
} from '../../src/lib/cpsFeed.js';

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

async function readIndex(): Promise<FeedIndexEntry[]> {
  const r = await get(feedKeys.index, { access: 'private', useCache: false }).catch(() => null);
  if (!r || r.statusCode !== 200) return [];
  try {
    const parsed = JSON.parse(await new Response(r.stream).text());
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const putJson = (pathname: string, data: unknown) =>
  put(pathname, JSON.stringify(data), {
    access: 'private',
    contentType: 'application/json',
    addRandomSuffix: false,
    allowOverwrite: true,
    cacheControlMaxAge: 60,
  });

export default {
  async fetch(req: Request): Promise<Response> {
    if (req.method !== 'POST') return json({ ok: false, error: 'method not allowed' }, 405);
    const secret = process.env.CPS_SHARED_SECRET ?? '';
    if (!secret || !process.env.BLOB_READ_WRITE_TOKEN) return json({ ok: false, error: 'platform feed not configured' }, 503);

    const raw = await req.text();
    if (raw.length > MAX_BUNDLE_BYTES) return json({ ok: false, error: 'payload too large' }, 413);
    if (!(await verifyCpsSignature(secret, req.headers.get('x-cps-signature'), raw))) {
      return json({ ok: false, error: 'bad signature' }, 401);
    }

    let bundle: FeedBundle;
    try {
      bundle = JSON.parse(raw) as FeedBundle;
    } catch {
      return json({ ok: false, error: 'bad json' }, 400);
    }
    const invalid = validateBundle(bundle);
    if (invalid) return json({ ok: false, error: invalid }, 422);

    const stored: StoredFeed = {
      receivedAt: new Date().toISOString(),
      deliveryId: req.headers.get('x-cps-delivery'),
      bundle,
    };
    await putJson(feedKeys.cycle(bundle.cycleId), stored);
    await putJson(feedKeys.latest, stored);
    const index = upsertIndex(await readIndex(), {
      cycleId: bundle.cycleId,
      receivedAt: stored.receivedAt,
      synthetic: !!bundle.synthetic,
      dashboards: bundle.dashboards.length,
      publishedAt: bundle.publishedAt ?? null,
    });
    await putJson(feedKeys.index, index);

    return json({ ok: true, cycleId: bundle.cycleId, dashboards: bundle.dashboards.length, receivedAt: stored.receivedAt });
  },
};
