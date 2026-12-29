import { expect, it, vi } from 'vitest';
import { emptySession, loadSession, makeRecord, removeSession, saveSession, sessionKey } from '../../src/storage/careerSessionStorage';
import { IndustryRegistry } from '../../src/registry';

const qa = makeRecord({
  aiTriggered: false, releaseDecision: 'APPROVE_RELEASE', flaggedNodes: {}, flaggedOrders: {},
  elapsedSeconds: 12, rapidClicksCount: 0, tabSwitchCount: 1, bugReportNote: 'private',
}, 0, { data: 'EXCITED' });
const log = makeRecord({
  aiTriggered: true, allocation: IndustryRegistry.getLogisticsScenario().aiCopilotTrapAllocation,
  estimatedDamageMillionVnd: null, editCount: 2, elapsedSeconds: 10, rapidClicksCount: 1,
  contingencyPlanText: 'private',
}, 76);
function seed(row: unknown, schemaVersion = 1) {
  sessionStorage.setItem(sessionKey, JSON.stringify({
    schemaVersion, records: { IND_LOG_COLDCHAIN: log, IND_QA_DATA: row, unknown: qa },
    selectedProgramId: 'unknown', revealedProgramId: 'unknown',
  }));
  return loadSession();
}

it('replays two results including zero, keeps partial answers and drops stale selection', () => {
  const state = seed(qa);
  expect(state.profile?.average).toBe(38);
  expect(state.profile?.experiences.find(e => e.id === qa.missionId)?.answers).toEqual({ data: 'EXCITED' });
  expect(state.matched).toHaveLength(10);
  expect(state.selectedProgramId).toBeNull();
  expect(state.isRevealed).toBe(false);
  const selectedProgramId = state.matched[0].program.id;
  for (const isRevealed of [false, true]) {
    const next = { ...state, selectedProgramId, isRevealed };
    expect(saveSession(next)).toBe(true);
    expect(loadSession()).toEqual(next);
    expect(sessionStorage.getItem(sessionKey)).not.toMatch(/private|elapsedSeconds|matched|profile|average|programs/);
  }
});

it('ignores malformed JSON, incompatible versions and invalid allocation', () => {
  expect(loadSession()).toEqual(emptySession());
  sessionStorage.setItem(sessionKey, '{');
  expect(loadSession()).toEqual(emptySession());
  expect(seed(qa, 2)).toEqual(emptySession());
  sessionStorage.setItem(sessionKey, JSON.stringify({ schemaVersion: 1, records: {
    IND_LOG_COLDCHAIN: { ...log, allocation: {} },
  } }));
  expect(loadSession()).toEqual(emptySession());
});

it.each([
  { score: -1 }, { score: 101 }, { score: null }, { score: '0' }, { score: 10 },
  { missionId: 'unknown' }, { flaggedNodes: { fake: 'bad' } },
  { flaggedOrders: { 'ORD-13': 'bad' } }, { releaseDecision: null },
])('rejects only damaged evidence %j', patch => {
  const state = seed({ ...qa, ...patch });
  expect(state.profile?.experiences.map(e => e.score)).toEqual([76]);
});

it('drops malformed and out-of-scope answers', () => {
  for (const answers of [null, [], { data: 'bad', cost: 'EXCITED' }]) {
    expect(seed({ ...qa, answers }).records.IND_QA_DATA?.answers).toEqual({});
  }
});

it('handles denied access and quota errors', () => {
  const denied = () => { throw new DOMException('blocked'); };
  const get = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(denied);
  const set = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(denied);
  const remove = vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(denied);
  try {
    expect(loadSession()).toEqual(emptySession());
    expect(saveSession(emptySession())).toBe(false);
    expect(removeSession()).toBe(false);
  } finally { get.mockRestore(); set.mockRestore(); remove.mockRestore(); }
});

it('rejects an obsolete Logistics score on replay while retaining QA', () => {
  const allocation = structuredClone(IndustryRegistry.getLogisticsScenario().aiCopilotTrapAllocation);
  Object.assign(allocation.LOT_A, { TRUCK_20FT: 12, COLD_STORAGE_HP: 1, NEXT_DAY_PORT: 2 });
  sessionStorage.setItem(sessionKey, JSON.stringify({
    schemaVersion: 1, records: { IND_LOG_COLDCHAIN: { ...log, allocation, score: 53 }, IND_QA_DATA: qa },
  }));
  expect(loadSession().records).toEqual({ IND_QA_DATA: qa });
});
