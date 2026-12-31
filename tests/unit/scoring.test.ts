import { describe, it, expect } from 'vitest';
import { ScoringEngine } from '../../src/engine/ScoringEngine';
import { evaluateLogisticsMission, evaluateQaDataMission } from '../../src/engine/MissionEvaluators';

describe('ScoringEngine Unified Profile Builder Suite (v2.0)', () => {
  it('keeps the latest valid logistics result without invented traits', () => {
    const logEval = evaluateLogisticsMission({
      allocation: {
        LOT_A: { TRUCK_20FT: 15, VAN_1: 1, VAN_2: 0, VAN_3: 0, COLD_STORAGE_HP: 2, NEXT_DAY_PORT: 0 },
        LOT_B: { TRUCK_20FT: 0, VAN_1: 4, VAN_2: 5, VAN_3: 5, COLD_STORAGE_HP: 0, NEXT_DAY_PORT: 0 },
        LOT_C: { TRUCK_20FT: 0, VAN_1: 0, VAN_2: 0, VAN_3: 0, COLD_STORAGE_HP: 10, NEXT_DAY_PORT: 0 },
      },
      estimatedDamageMillionVnd: 72,
      contingencyPlanText: 'Cứu 14t trái cây tránh hỏng 160tr, chấp nhận phạt SLA 72tr 2t bơ sữa.',
      aiTriggered: false,
      elapsedSeconds: 300,
      editCount: 12,
      rapidClicksCount: 0,
    });

    const profile = ScoringEngine.buildCompetencyProfile(logEval);
    expect(profile.average).toBe(100);
    expect(profile.riasec).toEqual({});
    expect(ScoringEngine.buildCompetencyProfile(logEval, profile)).toEqual(profile);
    expect(profile).not.toHaveProperty('confidence_level');
  });

  it('records optional QA interest independently of performance', () => {
    const qaEval = evaluateQaDataMission({
      flaggedOrders: {
        'ORD-02': 'INVALID_DATE',
        'ORD-04': 'NEGATIVE_OR_MATH_ERROR',
        'ORD-06': 'MISSING_OR_CORRUPT_FIELD',
        'ORD-08': 'NEGATIVE_OR_MATH_ERROR',
        'ORD-10': 'DUPLICATE_RECORD',
        'ORD-11': 'INVALID_DATE',
        'ORD-13': 'MISSING_OR_CORRUPT_FIELD',
        'ORD-14': 'DUPLICATE_RECORD',
      },
      flaggedNodes: { NODE_3: 'N3_CORRECT', NODE_5: 'N5_CORRECT' },
      releaseDecision: 'BLOCK_RELEASE',
      bugReportNote: 'Chặn release do 8 lỗi dữ liệu ngày 30/02 và 2 lỗi logic Bước 3 âm tiền, Bước 5 trừ ví không hoàn.',
      aiTriggered: true,
      elapsedSeconds: 350,
      tabSwitchCount: 2,
      rapidClicksCount: 0,
    });

    const profile = ScoringEngine.buildCompetencyProfile(qaEval, undefined, {flow:'NOT_NOW'});
    expect(profile.average).toBe(100);
    expect(profile.riasec).toEqual({});
    expect(profile.experiences[0].answers.flow).toBe('NOT_NOW');
    expect(profile.experiences).toHaveLength(1);
  });
});
