/**
 * CryptoPayScale Benchmark Module → platform feed ("Send to platform").
 *
 * The module (Render) POSTs a signed bundle of PUBLISHED, aggregated cells for
 * one cycle to /api/cps/ingest. Only cuts that passed the publication rules
 * ever arrive — never records, never employer names. Lenses arrive as separate
 * dashboards and are never blended.
 *
 * Contract (module repo docs/PLATFORM_INTEGRATION.md):
 *   X-CPS-Signature: t=<unix>,v1=<hex hmac_sha256(secret, "<t>.<raw body>")>
 *   Idempotency-Key: <cycleId>:<content hash>
 *
 * Dependency-free (Web Crypto only) so the edge functions in /api and the app
 * share one implementation.
 */

export const BUNDLE_SCHEMA = 'cps.platform.cycle-bundle/1';
export const DASHBOARD_SCHEMA = 'cps.platform.summary-dashboard/1';
export const SIGNATURE_TOLERANCE_SEC = 300;
/** Bundles are a few dozen KB; anything near this is not a module delivery. */
export const MAX_BUNDLE_BYTES = 2_000_000;

export type FeedLens = 'record' | 'pulse';

export interface FeedSublevel {
  sublevel: string; // CPS grid level, e.g. "P4"
  careerLevel: string | null; // platform display label, e.g. "Manager"
  spine: number;
  market: {
    min: number | null; // P10 (record only)
    p25: number | null;
    median: number | null;
    p75: number | null;
    max: number | null; // P90 (record only)
    average: number | null;
  };
  samples: { firms: number; incumbents: number };
  yourFirmMedian?: number | null;
}

export interface FeedDashboard {
  schema: typeof DASHBOARD_SCHEMA;
  cycleId: string;
  catalogVersion: string;
  lens: FeedLens;
  country: string | null;
  component: string; // "Basic Salary" | "TCC" | "TDC"
  weighting: string;
  participatingFirms: number;
  marketIncumbents: number;
  careerLevels: string[];
  sublevels: FeedSublevel[];
}

export interface FeedBundle {
  schema: typeof BUNDLE_SCHEMA;
  source: string;
  cycleId: string;
  catalogVersion: string;
  agedTo: string | null;
  publishedAt: string | null;
  synthetic: boolean;
  currency: string;
  periodicity: string;
  suppressedCellsOmitted: number;
  sentAt?: string;
  dashboards: FeedDashboard[];
}

/** What the platform stores per received cycle. */
export interface StoredFeed {
  receivedAt: string;
  deliveryId: string | null;
  bundle: FeedBundle;
}

function hex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function hmacHex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  return hex(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message)));
}

/** Verify X-CPS-Signature over the RAW body (never re-serialized JSON). */
export async function verifyCpsSignature(
  secret: string,
  header: string | null,
  rawBody: string,
  nowSec: number = Math.floor(Date.now() / 1000),
  toleranceSec: number = SIGNATURE_TOLERANCE_SEC,
): Promise<boolean> {
  if (!secret || !header) return false;
  const parts = Object.fromEntries(
    header.split(',').map((kv) => {
      const i = kv.indexOf('=');
      return [kv.slice(0, i).trim(), kv.slice(i + 1).trim()];
    }),
  );
  const t = Number(parts.t);
  const v1 = parts.v1 ?? '';
  if (!Number.isFinite(t) || t <= 0 || !/^[0-9a-f]{64}$/.test(v1)) return false;
  if (Math.abs(nowSec - t) > toleranceSec) return false;
  return constantTimeEqual(await hmacHex(secret, `${t}.${rawBody}`), v1);
}

const isNumOrNull = (v: unknown) => v === null || (typeof v === 'number' && Number.isFinite(v));

/** Shape check before storing. Returns an error message, or null when valid. */
export function validateBundle(b: unknown): string | null {
  const x = b as Partial<FeedBundle> | null;
  if (!x || x.schema !== BUNDLE_SCHEMA) return 'unknown schema';
  if (typeof x.cycleId !== 'string' || !/^[A-Za-z0-9._-]{1,64}$/.test(x.cycleId)) return 'missing or invalid cycleId';
  if (!Array.isArray(x.dashboards) || x.dashboards.length === 0) return 'no dashboards';
  for (const d of x.dashboards) {
    if (d?.schema !== DASHBOARD_SCHEMA) return 'bad dashboard schema';
    if (d.lens !== 'record' && d.lens !== 'pulse') return 'bad lens';
    if (!Array.isArray(d.sublevels)) return 'bad sublevels';
    for (const s of d.sublevels) {
      if (typeof s?.sublevel !== 'string' || !s.market) return 'bad sublevel';
      const m = s.market;
      if (![m.min, m.p25, m.median, m.p75, m.max].every(isNumOrNull)) return 'bad market values';
      // Pulse publishes P25/P50/P75 only — extremes must never arrive on that lens.
      if (d.lens === 'pulse' && (m.min != null || m.max != null)) return 'pulse lens carries extremes';
    }
  }
  return null;
}

/** Storage keys (Vercel Blob pathnames). */
export const feedKeys = {
  cycle: (cycleId: string) => `cps-feed/cycles/${cycleId}.json`,
  latest: 'cps-feed/latest.json',
  index: 'cps-feed/index.json',
};

export interface FeedIndexEntry {
  cycleId: string;
  receivedAt: string;
  synthetic: boolean;
  dashboards: number;
  publishedAt: string | null;
}

/** Add/replace a cycle in the index, newest first. */
export function upsertIndex(index: FeedIndexEntry[], entry: FeedIndexEntry): FeedIndexEntry[] {
  return [entry, ...index.filter((e) => e.cycleId !== entry.cycleId)].slice(0, 50);
}
