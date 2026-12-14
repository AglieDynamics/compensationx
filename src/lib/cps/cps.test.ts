import { describe, expect, it } from 'vitest';
import {
  CPS_JOBS,
  CPS_LEVELS,
  cpsLevelsFor,
  deriveLevel,
  levelChipLabel,
  levelsAgree,
  matchRole,
  parseCpsCode,
  platformLevelOf,
  searchText,
} from './index';

describe('CPS job architecture', () => {
  it('loads the v1.0 catalog and 21-level grid', () => {
    expect(CPS_JOBS.length).toBe(502);
    expect(CPS_LEVELS.length).toBe(21);
    expect(CPS_JOBS.every((j) => parseCpsCode(j.code)?.level === j.lvl)).toBe(true);
  });

  it('maps grid levels onto the platform display labels (design §3)', () => {
    expect(platformLevelOf('P1')).toBe('An');
    expect(platformLevelOf('P3')).toBe('As');
    expect(platformLevelOf('M2')).toBe('M');
    expect(platformLevelOf('M5')).toBe('SM');
    expect(platformLevelOf('M6')).toBe('Pr');
    expect(platformLevelOf('E2')).toBeNull();
    expect(cpsLevelsFor('M')).toEqual(expect.arrayContaining(['P4', 'M1', 'M2', 'M3']));
    expect(levelChipLabel('P4')).toBe('P4 · Manager');
  });

  it('scores descriptions with the 75% gate and refuses thin input', () => {
    expect(matchRole('engineer')).toEqual([]);
    const r = matchRole(
      'Designs, implements and tests smart contracts for core protocol functionality in Solidity or Rust; deploys to mainnet.',
    );
    expect(r[0]?.job.code).toMatch(/^CPS-DAS\.EN\.SCPC\./);
    expect(r[0]?.band).toBe('auto');
  });

  it('keeps content first but lists candidates on the preferred grid levels', () => {
    const desc = 'Develops corporate strategy analysis, market sizing and business cases for leadership.';
    const plain = matchRole(desc);
    const r = matchRole(desc, { preferLevels: ['M5'] });
    expect(r[0]?.job.code).toBe(plain[0]?.job.code);
    expect(r.some((m) => m.job.lvl === 'M5')).toBe(true);
    expect(r).toHaveLength(5);
  });

  it('searches across punctuation', () => {
    expect(searchText('Smart-Contract · Protocol Core')).toContain('smart contract');
  });

  it('derives levels and checks agreement within two spine steps', () => {
    expect(deriveLevel([3, 3, 3, 3, 1, 3])).toBe('P2');
    expect(levelsAgree('P4', 'P4')).toBe(true);
    expect(levelsAgree('P1', 'P6')).toBe(false);
  });
});
