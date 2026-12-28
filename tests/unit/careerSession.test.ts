import { expect, it } from 'vitest';
import { evaluateLogisticsMission, evaluateQaDataMission } from '../../src/engine/MissionEvaluators';
import { ScoringEngine } from '../../src/engine/ScoringEngine';
import { LOGISTICS_COLDCHAIN_SCENARIO as scenario, createEmptyLogisticsAllocation, optimalAllocation } from '../../src/registry/logistics_coldchain/scenario';
import type { LogisticsSubmission, QaSubmission } from '../../src/types/mission';

const {buildCompetencyProfile: add, rankPrograms: rank} = ScoringEngine;
const ai = scenario.aiCopilotTrapAllocation;
const common = { aiTriggered: true, elapsedSeconds: 20, rapidClicksCount: 0 };
const log = (extra: Partial<LogisticsSubmission> = {}) => evaluateLogisticsMission({
  ...common, allocation: ai, estimatedDamageMillionVnd: null, contingencyPlanText: '', editCount: 2, ...extra,
});
const qa = (extra: Partial<QaSubmission> = {}) => evaluateQaDataMission({
  ...common, flaggedNodes: {}, flaggedOrders: {}, releaseDecision: 'BLOCK_RELEASE',
  bugReportNote: '', tabSwitchCount: 0, ...extra,
});
const noisy = { rapidClicksCount: 500, elapsedSeconds: 540 };
const vans = ['VAN_1','VAN_2','VAN_3'] as const;

it.each(['012','021','102','120','201','210'])('preserves the whole profile and recommendations for Van permutation %s', order => {
  const allocation = structuredClone(ai);
  for (const {id} of scenario.lots) {
    vans.forEach((van,i) => { allocation[id][van] = ai[id][vans[Number(order[i])]]; });
  }
  const result = log({allocation, ...noisy, editCount: 99, contingencyPlanText: 'xyz'.repeat(100)});
  expect(result.performance).toMatchObject({score:76, totalCostVnd:191.5e6, aiOutcome:'EQUIVALENT'});
  const actual = add(result, undefined, {load:'EXCITED'});
  const baseline = add(log(), undefined, {load:'EXCITED'});
  expect(actual).toEqual(baseline);
  expect(rank(actual)).toEqual(rank(baseline));
});

it('keeps different truck loads distinct even when all three aggregate outcomes tie', () => {
  const allocation = structuredClone(ai);
  allocation.LOT_A.TRUCK_20FT--;
  allocation.LOT_B.TRUCK_20FT++;
  allocation.LOT_A.VAN_1++;
  allocation.LOT_B.VAN_1--;
  expect(log({allocation}).performance).toMatchObject({totalCostVnd:191.5e6,aiOutcome:'DIFFERENT'});
});

it('ignores AI views, long filler, speed, tab and click counts in operational measures', () => {
  expect(qa({...noisy, tabSwitchCount:30, aiTriggered:false, bugReportNote:'đơn trùng '.repeat(80)}).performance).toEqual(qa().performance);
  expect(add(log({aiTriggered:false})).average).toEqual(add(log()).average);
  expect(log({estimatedDamageMillionVnd:160}).estimateDifferenceVnd).toBe(0);
  expect(log({estimatedDamageMillionVnd:170}).estimateDifferenceVnd).toBe(10e6);
  expect(log().estimateDifferenceVnd).toBeNull();
});

it('combines both orders equally and puts the preferred activity first despite lower performance', () => {
  const best = log({allocation: optimalAllocation});
  const a = add(qa(), add(best, undefined, {load:'NOT_NOW'}), {data:'EXCITED'});
  const b = add(best, add(qa(), undefined, {data:'EXCITED'}), {load:'NOT_NOW'});
  expect(a).toEqual(b);
  expect(a.average).toBe(55);
  expect(a.riasec).toEqual({I:['data']});
  expect(rank(a)).toEqual(rank(b));
  expect(rank(a)).toHaveLength(10);
  expect(rank(a)[0].program.id).toBe('PROG_QA_01');
  expect(rank(a)[1].program.id).toBe('PROG_QA_04');
});

it('replaces each field once and never converts missing interest into a score', () => {
  const a = add(qa(), add(log(), undefined, {load:'EXCITED'}));
  const b = add(qa({releaseDecision:'APPROVE_RELEASE'}), add(log({allocation:optimalAllocation}),a));
  expect(b.average).toBe(50);
  expect(b.experiences).toHaveLength(2);
  expect(b.riasec).toEqual({});
  expect(JSON.stringify(rank(b))).not.toMatch(/NaN|Infinity|match_percentage/);
});

it('keeps valid results across invalid retries and handles two invalid missions', () => {
  const bad = log({allocation:createEmptyLogisticsAllocation()});
  const timeout = qa({releaseDecision:null});
  const empty = add(bad,add(timeout));
  expect(empty.average).toBeNull();
  expect(rank(empty)).toEqual([]);
  const a = add(log(),empty,{load:'UNSURE'});
  expect(add(timeout,add(bad,a))).toEqual(a);
  expect(a.riasec).toEqual({});
  expect(a.experiences[0].answers.load).toBe('UNSURE');
  const both = add(qa(),a);
  expect(add(timeout,both)).toEqual(both);
});

it('distinguishes partial diagnosis from a false alarm and awards release once', () => {
  const result = qa({ flaggedOrders: {'ORD-02':'DUPLICATE_RECORD','ORD-07':'INVALID_DATE'} });
  expect(result.dataBugsWrongCategory).toBe(1);
  expect(result.dataFalsePositives).toBe(1);
  expect(result.performance).toMatchObject({data:0, flow:0, score:10});
  const partial = qa({ flaggedOrders: {'ORD-02':'DUPLICATE_RECORD'} });
  expect(partial.performance).toMatchObject({data:6, score:13});
});
