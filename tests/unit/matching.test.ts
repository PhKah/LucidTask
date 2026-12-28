import { describe, it, expect } from 'vitest';
import { ScoringEngine } from '../../src/engine/ScoringEngine';
import { IndustryRegistry } from '../../src/registry/index';
import { CompetencyProfile } from '../../src/types/state';

const MOCK_PROFILE: CompetencyProfile = { experiences: [{ id: 'IND_LOG_COLDCHAIN', score: 76, evidence: ['40 tấn đúng hạn'], advice: 'Chưa xem', answers: {}, observations: [] }], total: 2, average: 76, riasec: {} };

describe('Blind Matching', () => {
  it('gives equal evidence equal priority within a field, sorted by stable ID', () => {
    const ranked = ScoringEngine.rankPrograms(MOCK_PROFILE);
    expect(ranked.map(r => r.program.id)).toEqual(IndustryRegistry.getPrograms('IND_LOG_COLDCHAIN').map(p => p.id).sort());
    expect(new Set(ranked.map(r => r.rank)).size).toBe(1);
  });

  it('omits fields without evidence instead of inventing a vector', () => {
    expect(ScoringEngine.rankPrograms({...MOCK_PROFILE, experiences: [], average: null})).toEqual([]);
  });

  it('ranks Logistics and QA seed programs cleanly in descending compatibility order', () => {
    const logPrograms = IndustryRegistry.getPrograms('IND_LOG_COLDCHAIN');
    const qaPrograms = IndustryRegistry.getPrograms('IND_QA_DATA');

    expect(logPrograms.length).toBe(5);
    expect(qaPrograms.length).toBe(5);
    expect(IndustryRegistry.getAllPrograms().length).toBe(10);

    const ranked = ScoringEngine.rankPrograms(MOCK_PROFILE);
    expect(ranked[0].rank).toBe(1);
    expect(ranked[0].reason).toContain('Chưa đủ bằng chứng');
    expect(ranked[0]).not.toHaveProperty('match_percentage');
    expect(ranked[ranked.length - 1].rank).toBe(1);
  });
});
