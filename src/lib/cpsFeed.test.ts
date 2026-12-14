import { describe, expect, it } from 'vitest';
import { createHmac } from 'node:crypto';
import { upsertIndex, validateBundle, verifyCpsSignature, type FeedBundle } from './cpsFeed';

const secret = 'test-secret';
const nodeSign = (body: string, t: number) =>
  `t=${t},v1=${createHmac('sha256', secret).update(`${t}.${body}`).digest('hex')}`;

const bundle: FeedBundle = {
  schema: 'cps.platform.cycle-bundle/1',
  source: 'cps-benchmark-module',
  cycleId: 'Q4-2026',
  catalogVersion: '1.0',
  agedTo: '2026-12-01',
  publishedAt: '2026-12-01T00:00:00Z',
  synthetic: true,
  currency: 'USD',
  periodicity: 'annual',
  suppressedCellsOmitted: 2,
  dashboards: [
    {
      schema: 'cps.platform.summary-dashboard/1',
      cycleId: 'Q4-2026',
      catalogVersion: '1.0',
      lens: 'record',
      country: null,
      component: 'Basic Salary',
      weighting: 'firm',
      participatingFirms: 8,
      marketIncumbents: 120,
      careerLevels: ['Manager'],
      sublevels: [
        { sublevel: 'P4', careerLevel: 'Manager', spine: 13, market: { min: 90, p25: 100, median: 110, p75: 120, max: 130, average: 111 }, samples: { firms: 8, incumbents: 120 } },
      ],
    },
  ],
};

describe('CPS feed', () => {
  it('accepts signatures made by the module (Node HMAC) and rejects tampering, replay and wrong secrets', async () => {
    const body = JSON.stringify(bundle);
    const now = 1_800_000_000;
    expect(await verifyCpsSignature(secret, nodeSign(body, now), body, now)).toBe(true);
    expect(await verifyCpsSignature(secret, nodeSign(body, now), body + ' ', now)).toBe(false);
    expect(await verifyCpsSignature(secret, nodeSign(body, now - 301), body, now)).toBe(false);
    expect(await verifyCpsSignature('other', nodeSign(body, now), body, now)).toBe(false);
    expect(await verifyCpsSignature(secret, null, body, now)).toBe(false);
    expect(await verifyCpsSignature('', nodeSign(body, now), body, now)).toBe(false);
  });

  it('validates the bundle shape', () => {
    expect(validateBundle(bundle)).toBeNull();
    expect(validateBundle({ ...bundle, schema: 'x' })).toBe('unknown schema');
    expect(validateBundle({ ...bundle, cycleId: '../../etc' })).toMatch(/cycleId/);
    expect(validateBundle({ ...bundle, dashboards: [] })).toBe('no dashboards');
    const pulse = { ...bundle.dashboards[0]!, lens: 'pulse' as const };
    expect(validateBundle({ ...bundle, dashboards: [pulse] })).toBe('pulse lens carries extremes');
  });

  it('keeps one index entry per cycle, newest first', () => {
    const a = { cycleId: 'Q3', receivedAt: '1', synthetic: false, dashboards: 6, publishedAt: null };
    const b = { cycleId: 'Q4', receivedAt: '2', synthetic: true, dashboards: 6, publishedAt: null };
    const idx = upsertIndex(upsertIndex(upsertIndex([], a), b), { ...a, receivedAt: '3' });
    expect(idx.map((e) => e.cycleId)).toEqual(['Q3', 'Q4']);
    expect(idx[0]!.receivedAt).toBe('3');
  });
});
