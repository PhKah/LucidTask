import { expect, it } from 'vitest';
import { evaluateLogisticsMission, evaluateQaDataMission } from '../../src/engine/MissionEvaluators';
import { ScoringEngine } from '../../src/engine/ScoringEngine';
import { optimalAllocation, LOGISTICS_COLDCHAIN_SCENARIO } from '../../src/registry/logistics_coldchain/scenario';
import { QA_DATA_CLEANING_SCENARIO as scenario } from '../../src/registry/qa_data_cleaning/scenario';
import { emptySession, loadSession, makeRecord, saveSession, sessionKey } from '../../src/storage/careerSessionStorage';
import type { LogisticsSubmission, QaSubmission } from '../../src/types/mission';

const reference = LOGISTICS_COLDCHAIN_SCENARIO.aiCopilotTrapAllocation;
const expensive = structuredClone(reference);
Object.assign(expensive.LOT_A, { TRUCK_20FT: 12, COLD_STORAGE_HP: 1, NEXT_DAY_PORT: 2 });
const tradeoff = structuredClone(optimalAllocation);
Object.assign(tradeoff.LOT_A, { COLD_STORAGE_HP: 1, NEXT_DAY_PORT: 1 });
const common = { aiTriggered: false, rapidClicksCount: 0, elapsedSeconds: 90 };
const qa: QaSubmission = {
  ...common, flaggedOrders: {}, flaggedNodes: {}, releaseDecision: 'BLOCK_RELEASE', flowOpened: true,
  tabSwitchCount: 1, bugReportNote: 'Kiểm tra trước khi mở bán',
};
const flaggedOrders = Object.fromEntries(scenario.orders.flatMap(o => o.expectedDefect ? [[o.id, o.expectedDefect]] : []));
const flaggedNodes = { NODE_3: 'N3_CORRECT', NODE_5: 'N5_CORRECT' };

function verify(base: LogisticsSubmission | QaSubmission, score: number) {
  const run = (hintCount: number) => {
    const sub = { ...base, hintCount, aiTriggered: hintCount > 0 };
    const ev = 'allocation' in sub ? evaluateLogisticsMission(sub) : evaluateQaDataMission(sub);
    expect(ev.performance.score).toBe(score);
    const profile = ScoringEngine.buildCompetencyProfile(ev);
    const matched = ScoringEngine.rankPrograms(profile);
    expect(saveSession({ ...emptySession(), records: { [ev.missionId]: makeRecord(sub, score) } })).toBe(true);
    const saved = loadSession();
    expect(saved.profile).toEqual(profile);
    expect(saved.matched).toEqual(matched);
    expect(profile.experiences[0].advice).toBe(`Đã sử dụng ${hintCount}/3 gợi ý.`);
    const { advice, ...experience } = profile.experiences[0];
    return { performance: ev.performance, consequence: ev.consequence, matched, profile: { ...profile, experiences: [experience] } };
  };
  const baseline = run(0);
  for (const count of [1, 2, 3]) expect(run(count)).toEqual(baseline);
}

it.each([
  [100, optimalAllocation], [76, reference], [69, tradeoff], [54, expensive],
] as const)('preserves Logistics costs, evidence and ranking at %i points for all counts', (score, allocation) => {
  verify({ ...common, allocation, estimatedDamageMillionVnd: null, contingencyPlanText: '', editCount: 3 }, score);
});

it.each([
  [0, { releaseDecision: 'APPROVE_RELEASE' }], [10, {}], [38, { flaggedNodes: { NODE_5: 'N5_CORRECT' } }],
  [80, { flaggedOrders, flaggedNodes, releaseDecision: 'APPROVE_RELEASE' }], [100, { flaggedOrders, flaggedNodes }],
] as const)('preserves QA evidence and ranking at %i points for all counts', (score, patch) => {
  verify({ ...qa, ...patch }, score);
});

it('keeps the score without inventing a count for old or corrupted sessions', () => {
  for (const hintCount of [undefined, null, 4, -1, 0.5, '2', 1]) {
    sessionStorage.setItem(sessionKey, JSON.stringify({ schemaVersion: 1, records: {
      IND_QA_DATA: { ...makeRecord(qa, 10), hintCount },
    } }));
    expect(loadSession().profile?.experiences[0]).toMatchObject({
      score: 10, advice: 'Chưa có dữ liệu về số gợi ý đã dùng.',
    });
  }
});
