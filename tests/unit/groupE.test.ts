import { describe, it, expect } from 'vitest';
import { detectionScore, qaTotal, evaluateQaDataMission, evaluateLogisticsMission } from '../../src/engine/MissionEvaluators';
import { ScoringEngine, matchProgrammes, guidance } from '../../src/engine/ScoringEngine';
import { IndustryRegistry } from '../../src/registry';
import { optimalAllocation, LOGISTICS_COLDCHAIN_SCENARIO as logistics } from '../../src/registry/logistics_coldchain/scenario';
import { QA_DATA_CLEANING_SCENARIO as scenario } from '../../src/registry/qa_data_cleaning/scenario';
import type { Answers, CompetencyProfile } from '../../src/types/state';
import type { QaSubmission } from '../../src/types/mission';

const {buildCompetencyProfile: add, rankPrograms: rank} = ScoringEngine;
const common = { aiTriggered:false, rapidClicksCount:0, elapsedSeconds:100 };
const log = (allocation = optimalAllocation) => evaluateLogisticsMission({
  ...common, allocation, contingencyPlanText:'', estimatedDamageMillionVnd:null, editCount:0,
});
const orders = Object.fromEntries(scenario.orders.flatMap(o => o.expectedDefect ? [[o.id,o.expectedDefect]] : []));
const nodes = {NODE_3:'N3_CORRECT', NODE_5:'N5_CORRECT'};
const qa = (opts: Partial<QaSubmission> = {}) => evaluateQaDataMission({
  ...common, flaggedOrders:orders, flaggedNodes:nodes, releaseDecision:'BLOCK_RELEASE',
  tabSwitchCount:0, bugReportNote:'', ...opts,
});

describe('QA decision and detection', () => {
  it.each([
    [orders,nodes,100,80], [{},{},10,0], [orders,{},55,45], [{},nodes,55,35],
    [{},{NODE_3:'N3_CORRECT'},38,18], [{},{NODE_3:'wrong'},19,9],
    [orders,{...nodes, NODE_1:'wrong'},93,73],
  ] as const)('checks block and approval for %j %j', (flaggedOrders,flaggedNodes,block,approve) => {
    const options = {flaggedOrders,flaggedNodes};
    expect(qa(options).performance.score).toBe(block);
    expect(qa({...options,releaseDecision:'APPROVE_RELEASE'}).performance).toMatchObject({score:approve,support:0,decision:0});
  });

  it('marks missed critical steps and explains contrary approval', () => {
    expect(qa({flaggedNodes:{}}).performance.critical.map(r=>r.status)).toEqual(['MISSED_BUG','MISSED_BUG']);
    expect(qa({releaseDecision:'APPROVE_RELEASE'}).performance.criteria[2].detail).toContain('vẫn duyệt');
    expect(qa({releaseDecision:null}).performance.score).toBeNull();
  });

  it('never double counts duplicate pairs and resists all flags even with correct diagnoses', () => {
    const duplicates = {...orders, 'ORD-05':'DUPLICATE_RECORD', 'ORD-12':'DUPLICATE_RECORD'} as const;
    expect(qa({flaggedOrders:duplicates}).performance.score).toBe(100);
    const spam = qa({
      flaggedOrders:Object.fromEntries(scenario.orders.map(o=>[o.id, o.expectedDefect ?? 'DUPLICATE_RECORD'])),
      flaggedNodes:Object.fromEntries(scenario.flowNodes.map(n=>[n.id,n.bugOptions.find(o=>o.isCorrect)?.id ?? 'wrong'])),
    });
    expect(spam).toMatchObject({dataBugsCaughtExact:8,dataFalsePositives:5,flowFalsePositives:5});
    expect(spam.performance).toMatchObject({data:29,flow:0,score:33});
    const reversed = Object.fromEntries(Object.entries(orders).reverse());
    expect(qa({flaggedOrders:reversed,aiTriggered:true}).performance).toEqual(qa().performance);
  });

  it('exhausts counts and checks detection monotonicity and total bounds', () => {
    function sweep(bugs:number, clean:number) {
      const values = [];
      for(let e=0;e<=bugs;e++) for(let p=0;p<=bugs-e;p++) for(let f=0;f<=clean;f++) {
        const v = detectionScore(e,p,f,bugs,clean);
        expect(v>=0 && v<=100).toBe(true);
        if (e+p<bugs) expect(detectionScore(e+1,p,f,bugs,clean)).toBeGreaterThanOrEqual(v);
        if (p) expect(detectionScore(e+1,p-1,f,bugs,clean)).toBeGreaterThanOrEqual(v);
        if (f<clean) expect(detectionScore(e,p,f+1,bugs,clean)).toBeLessThanOrEqual(v);
        values.push({v,e});
      }
      return values;
    }
    expect(detectionScore(0,0,0,0,0)).toBe(0);
    const data = sweep(8,7), flow = sweep(2,5);
    let count=0;
    for(const d of data) for(const f of flow) for(const block of [false,true]) {
      const {score}=qaTotal(d.v,f.v,block,f.e>0);
      if (!(score>=0 && score<=100)) throw Error('invalid QA score');
      count++;
    }
    expect(count).toBe(25920);
  });
});

const L = log(), Q = qa(), weak = structuredClone(logistics.aiCopilotTrapAllocation);
Object.assign(weak.LOT_A, {TRUCK_20FT:12,COLD_STORAGE_HP:1,NEXT_DAY_PORT:2});
const like = 'EXCITED', no = 'NOT_NOW';
const dislikeLog: Answers = {load:no,cost:no,storage:no,schedule:no};
const dislikeQa: Answers = {data:no,flow:no,release:no};
const both = (l:Answers,q:Answers) => add(Q,add(L,undefined,l),q);
const cases: [string,CompetencyProfile,string][] = [
  ['cost',add(L,undefined,{cost:like}),'LOG_03'],
  ['load',add(L,undefined,{load:like}),'LOG_01'],
  ['avoid logistics',add(L,undefined,dislikeLog),''],
  ['practice costs',add(log(weak),undefined,{cost:like}),'LOG_03'],
  ['data',add(Q,undefined,{data:like}),'QA_01'],
  ['flow',add(Q,undefined,{flow:like}),'QA_02'],
  ['avoid QA',add(Q,undefined,dislikeQa),''],
  ['practice flow',add(qa({flaggedNodes:{},flaggedOrders:{}}),undefined,{flow:like}),'QA_02'],
  ['prefer logistics',both({storage:like},dislikeQa),'LOG_04'],
  ['prefer QA',both(dislikeLog,{release:like}),'QA_05'],
  ['skip',both({},{}),''],
  ['avoid both',both(dislikeLog,dislikeQa),''],
];

it.each(cases)('matches simulated profile %s', (_,profile,first) => {
  const results = rank(profile);
  if(first) expect(results[0].program.id).toBe('PROG_'+first);
  else expect(results.every(r=>r.group==='Tham khảo')).toBe(true);
  expect(results.every(r=>r.reason && !r.reason.includes('undefined'))).toBe(true);
  expect(results).toHaveLength(profile.experiences.length*5);
  expect(results).toEqual(matchProgrammes([...profile.experiences].reverse(),
    results.map(r=>r.program).reverse()));
  expect(profile).not.toHaveProperty('big_five');
  expect(profile.riasec).not.toHaveProperty('top_code');
});

it('uses local evidence at identical totals with identical likes', () => {
  const answers: Answers = {data:like,flow:like};
  const a = add(qa({flaggedNodes:{}}),undefined,answers);
  const b = add(qa({flaggedOrders:{}}),undefined,answers);
  expect(a.average).toBe(b.average);
  expect(rank(a)[0].program.activity).toBe('data');
  expect(rank(b)[0].program.activity).toBe('flow');
  expect(rank(a)[0].rank).toBe(rank(a)[1].rank);
});

it('handles missing programme focus, missing evidence, neutral answers, and changed IDs', () => {
  const [p] = IndustryRegistry.getPrograms(L.missionId);
  const a = add(L,undefined,{load:like,storage:'UNSURE',cost:no});
  const b = add(L,a,{load:like,storage:'UNSURE'});
  expect(a.average).toBe(b.average);
  const costRank = (profile: CompetencyProfile) => rank(profile).find(x => x.program.activity === 'cost')!.rank;
  expect(costRank(a)).toBeGreaterThan(costRank(b));
  expect(rank(a)[4]?.program.activity).toBe('cost');
  expect(rank(b)[1].reason).toContain('Bình thường');
  expect(rank(b)[2].reason).toContain('Chưa phản hồi');
  const [row] = a.experiences;
  const list = [p,{...p,id:'ZZ'},{...p,id:'AA',activity:undefined}];
  const results = matchProgrammes([{...row,observations:[]}],list);
  expect(results.map(r=>r.rank)).toEqual([1,1,3]);
  expect(results[0].reason).toContain('Chưa đủ');
  expect(results[2].group).toBe('Tham khảo');
  expect(matchProgrammes([],list).every(r=>r.group==='Tham khảo')).toBe(true);
  expect(add(L,add(Q,undefined,dislikeQa),{load:like})).toEqual(both({load:like},dislikeQa));
  expect(guidance(row.observations[1],no)).toContain('làm tốt');
  expect(guidance(row.observations[1],like)).toContain('yêu thích');
  expect(guidance(add(log(weak)).experiences[0].observations[0],no)).toContain('tạm gác');
});

it('distinguishes missing and erroneous estimates and rejects unknown cargo and slots', () => {
  expect(add(L).experiences[0].evidence).toEqual(['Chưa có dự toán hợp lệ để đối chiếu.']);
  const estimate = log();
  estimate.estimateDifferenceVnd = -5e6;
  const row = add(estimate).experiences[0];
  expect(row.evidence[0]).toContain('5.000.000');
  expect(row.observations).toEqual(add(L).experiences[0].observations);
  const bad = structuredClone(optimalAllocation);
  Object.assign(bad.LOT_C,{OTHER:0});
  Object.assign(bad,{LOT_X:{}});
  expect(log(bad).performance.errors).toHaveLength(2);
  expect(add(log(bad),add(L))).toEqual(add(L));
});

it('reports zero intact cargo and contrary release evidence without invented traits', () => {
  const yard = structuredClone(optimalAllocation);
  for(const lot of logistics.lots) {
    for(const slot of logistics.resources) yard[lot.id][slot.id] = 0;
    yard[lot.id].NEXT_DAY_PORT = lot.totalTons;
  }
  const row = add(log(yard)).experiences[0];
  expect(row.observations.slice(2).map(o=>o.level)).toEqual(['practice','practice']);
  expect(add(qa({releaseDecision:'APPROVE_RELEASE'})).experiences[0].observations[2].fact).toContain('vẫn duyệt');
  expect(add(qa({releaseDecision:'APPROVE_RELEASE',flaggedNodes:{}})).experiences[0].observations[2].fact).toContain('rủi ro');
});
