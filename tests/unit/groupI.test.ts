import { expect, it } from 'vitest';
import { evaluateLogisticsMission, evaluateQaDataMission, logisticsScore } from '../../src/engine/MissionEvaluators';
import { ScoringEngine } from '../../src/engine/ScoringEngine';
import { createEmptyLogisticsAllocation, optimalAllocation } from '../../src/registry/logistics_coldchain/scenario';
import { QA_DATA_CLEANING_SCENARIO as scenario, QA_DUPLICATE_PAIRS } from '../../src/registry/qa_data_cleaning/scenario';
import { loadSession, makeRecord, sessionKey } from '../../src/storage/careerSessionStorage';
import type { LogisticsAllocationMatrix, QaSubmission } from '../../src/types/mission';
import type { Answers } from '../../src/types/state';
import type { Activity } from '../../src/types/program';

const common = { elapsedSeconds: 120, rapidClicksCount: 0, aiTriggered: false };
const { buildCompetencyProfile: profile, rankPrograms: rank } = ScoringEngine;
function log(allocation: LogisticsAllocationMatrix, estimate: number | null = null, hintCount = 0) {
  return evaluateLogisticsMission({
    ...common, allocation, hintCount, aiTriggered: !!hintCount, contingencyPlanText: '',
    estimatedDamageMillionVnd: estimate, editCount: 0,
  });
}
const qa = (changes: Partial<QaSubmission> = {}) => evaluateQaDataMission({
  ...common, flaggedOrders: {}, flaggedNodes: {}, releaseDecision: 'BLOCK_RELEASE',
  bugReportNote: '', tabSwitchCount: 1, ...changes,
});

const trucks = ['TRUCK_20FT','VAN_1','VAN_2','VAN_3'] as const;
const lots = ['LOT_A','LOT_B','LOT_C'] as const;
function plan(rows: number[][]) {
  const matrix = createEmptyLogisticsAllocation();
  const keys = [...trucks, 'COLD_STORAGE_HP', 'NEXT_DAY_PORT'] as const;
  rows.forEach((row,i) => lots.forEach((lot,j) => { matrix[lot][keys[i]] = row[j]; }));
  return matrix;
}

// Send the remaining A and B on the afternoon fleet, filling vans first.
function split(late: number, yardA = 0, yardB = 0, coldB = 0, yardC = 0) {
  const matrix = createEmptyLogisticsAllocation();
  let a = 18 - late - yardA, b = 14 - yardB - coldB;
  for (const slot of [...trucks].reverse()) {
    const cap = slot === 'TRUCK_20FT' ? 15 : 5;
    const fruit = Math.min(cap,b);
    const butter = Math.min(cap-fruit,a);
    matrix.LOT_A[slot] = butter;
    matrix.LOT_B[slot] = fruit;
    a -= butter;
    b -= fruit;
  }
  Object.assign(matrix.LOT_A, {COLD_STORAGE_HP:late, NEXT_DAY_PORT:yardA});
  Object.assign(matrix.LOT_B, {COLD_STORAGE_HP:coldB, NEXT_DAY_PORT:yardB});
  Object.assign(matrix.LOT_C, {COLD_STORAGE_HP:10-yardC, NEXT_DAY_PORT:yardC});
  return matrix;
}
const yard = split(0,18,14,0,10);
const mixed = plan([[12,0,3],[0,3,2],[2,2,1],[0,4,1],[1,2,2],[3,3,1]]);
const halfA = plan([[3,9,3],[0,0,1],[0,0,0],[0,0,0],[12,2,0],[3,3,6]]);
const halfB = plan([[5,10,0],[0,2,3],[0,0,1],[0,0,0],[8,1,1],[5,1,5]]);

it.each([
  [split(2),72,34.5,106.5,100], [split(3),108,36,144,87],
  [split(4),144,37.5,181.5,79], [split(5),180,39,219,73],
  [split(0,0,2),160,31.5,191.5,76], [split(0,0,0,2),160,34.5,194.5,76],
  [split(1,0,1),116,33,149,85], [split(1,1),236,33,269,69],
  [split(0,2),400,31.5,431.5,61], [split(4,0,0,0,2),384,34.5,418.5,60],
  [split(1,2,2),596,33,629,54], [yard,5920,0,5920,1], [mixed,1996,24,2020,34],
] as const)('checks group I economics and all hints for %j', (allocation,damage,operations,total,score) => {
  for (let hints=0; hints<=3; hints++) {
    const result = log(allocation,null,hints);
    expect(result.totalFinancialDamageVnd).toBe(damage*1e6);
    expect(result.transportAndStorageCostVnd).toBe(operations*1e6);
    expect(result.performance).toMatchObject({totalCostVnd:total*1e6,score});
  }
});

it('preserves exact half points and only restores an old score that can be reproduced', () => {
  for (const [allocation, cost, score] of [[halfA,2662.5,27],[halfB,2556,31]] as const) {
    const p = log(allocation).performance;
    expect(p.totalCostVnd).toBe(cost*1e6);
    expect(p.score).toBe(score);
    expect(logisticsScore(cost*1e6+1,p.intactTons,p.onTimeTons)).toBe(score-1);
    expect(logisticsScore(cost*1e6-1,p.intactTons,p.onTimeTons)).toBe(score);
    const record = makeRecord({...common, allocation, contingencyPlanText:'',editCount:0,estimatedDamageMillionVnd:null}, score-1);
    const replay = (row: unknown) => {
      sessionStorage.setItem(sessionKey, JSON.stringify({schemaVersion:1, records:{IND_LOG_COLDCHAIN:row}}));
      return loadSession().profile?.average;
    };
    expect(replay(record)).toBeUndefined();
    expect(replay({...record,scoringVersion:undefined})).toBe(score);
    expect(replay({...record,scoringVersion:undefined,score:score-2})).toBeUndefined();
    expect(replay({...record,scoringVersion:undefined,score:99,allocation:optimalAllocation})).toBeUndefined();
  }
});

it('recognises all 215 optimal whole-ton loads including equivalent van orders', () => {
  let count = 0;
  const expected = profile(log(optimalAllocation));
  for (let x=0;x<=5;x++) for (let y=0;y<=5;y++) for (let z=0;z<=5;z++) {
    const t = 16-x-y-z;
    if (t>15) continue;
    const allocation = plan([[t,15-t,0],[x,5-x,0],[y,5-y,0],[z,5-z,0],[2,0,10]]);
    expect(log(allocation).isOptimal).toBe(true);
    expect(profile(log(allocation))).toEqual(expected);
    count++;
  }
  expect(count).toBe(215);
});

it('charges all 16 fleet subsets once and separates load, storage, schedule and cost', () => {
  for (let mask=0;mask<16;mask++) {
    const a = structuredClone(yard);
    let paid = 0;
    trucks.forEach((truck,i) => {
      if (mask & (1<<i)) { a.LOT_C[truck]++; a.LOT_C.NEXT_DAY_PORT--; paid += i ? 3.5 : 6; }
    });
    const ev = log(a);
    expect(ev.transportAndStorageCostVnd).toBe(paid*1e6);
    expect(ev.performance.score).toBe(1);
    expect(profile(ev).experiences[0].observations.map(o=>o.level))
      .toEqual(['practice',mask ? 'practice':'unknown','practice','practice']);
  }
  const levels = (a: LogisticsAllocationMatrix) => profile(log(a)).experiences[0].observations.map(o=>o.level);
  expect(levels(split(0,0,2))).toEqual(['partial','strong','partial','strong']);
  expect(levels(split(3))).toEqual(['partial','partial','strong','partial']);
  expect(levels(split(0,18,9,0,10))[1]).toBe('partial');
  expect(levels(split(0,18,13,0,10))[2]).toBe('practice');
  expect(levels(split(0,9))[2]).toBe('partial');
  expect(levels(split(0,10))[2]).toBe('practice');
  expect(levels(split(0,7))[3]).toBe('partial');
  expect(levels(split(0,8))[3]).toBe('practice');
  const ev = log(mixed);
  expect(ev.lotAudits.map(l=>[l.spoiledTons,l.lateTons])).toEqual([[3,1],[5,0],[8,0]]);
  expect(levels(mixed)[1]).toBe('strong');
  expect(profile(ev).experiences[0].observations[2].fact).toMatch(/kho quá lạnh.*13 giờ.*xe không đủ lạnh/);
});

it('rejects multiple overloads even with a coincident temperature error and a matching estimate', () => {
  const a = structuredClone(optimalAllocation);
  a.LOT_C.TRUCK_20FT++;
  a.LOT_C.VAN_1++;
  a.LOT_C.COLD_STORAGE_HP-=2;
  const ev = log(a,312);
  expect(ev.overloadViolationsCount).toBe(2);
  expect(ev.temperatureViolations).toHaveLength(2);
  expect(ev.estimateDifferenceVnd).toBeNull();
  expect(profile(ev).experiences).toEqual([]);
  expect(log(split(6)).overloadViolationsCount).toBe(1);
});

it('acknowledges an accurate loss estimate independently of plan quality', () => {
  const row = profile(log(optimalAllocation,5920)).experiences[0];
  expect(row.score).toBe(100);
  expect(row.observations[0].level).toBe('strong');
  expect(row.evidence[0]).toContain('5.848.000.000');
  expect(profile(log(yard,5920)).experiences[0].evidence[0]).toMatch(/dự toán đúng.*giảm tổng chi phí/);
});

it('distinguishes locations, causes and reliable evidence for release', () => {
  const flags = {NODE_3:'N3_CORRECT',NODE_5:'N5_CORRECT'};
  const wrong = qa({flaggedNodes:{NODE_3:'N3_WRONG1',NODE_5:'N5_WRONG1'}});
  expect(wrong.flowBugsCaught).toBe(2);
  expect(wrong.performance.flow).toBe(50);
  expect(profile(wrong).experiences[0].observations[1].fact).toMatch(/Đúng vị trí 2\/2.*đúng nguyên nhân 0\/2/);
  const release = (opts: Partial<QaSubmission>) => profile(qa(opts)).experiences[0].observations[2];
  expect(release({}).level).toBe('partial');
  expect(release({flaggedNodes:{NODE_3:flags.NODE_3}}).level).toBe('strong');
  expect(release({flaggedNodes:flags}).level).toBe('strong');
  expect(release({flaggedNodes:flags,releaseDecision:'APPROVE_RELEASE'}).level).toBe('practice');
  const noisy = {flaggedNodes:{NODE_3:'N3_CORRECT',...Object.fromEntries(scenario.flowNodes
    .filter(n=>!n.hasLogicBug).map(n=>[n.id,n.bugOptions[0].id]))}};
  expect(qa(noisy).performance.score).toBe(20);
  expect(release(noisy)).toMatchObject({level:'partial',fact:expect.stringMatching(/1\/2 nguyên nhân và báo nhầm 5 bước/)});
});

it('credits either side once, keeping every selected tag on its actual order', () => {
  const tag = 'DUPLICATE_RECORD', wrong = 'INVALID_DATE';
  for (const [a,b] of QA_DUPLICATE_PAIRS) {
    for (const x of [null,tag,wrong] as const) for (const y of [null,tag,wrong] as const) {
      const flags = {...(x ? {[a]:x} : {}), ...(y ? {[b]:y} : {})};
      const result = qa({flaggedOrders:flags});
      const exact = x === tag || y === tag;
      expect(result.dataBugsCaughtExact).toBe(Number(exact));
      expect(result.dataBugsWrongCategory).toBe(Number(!exact && !!(x || y)));
      expect(result.dataFalsePositives).toBe(Number(!!x && !!y && (x === wrong || y === wrong)));
      for (const id of [a,b]) {
        const code = scenario.orders.find(o=>o.id === id)!.orderCode;
        expect(result.orderAudits.find(o=>o.orderCode === code)?.userFlagged).toBe(flags[id] ?? null);
      }
    }
  }
  const flags = {'ORD-05':tag,'ORD-10':wrong,'ORD-12':tag,'ORD-14':wrong} as const;
  expect(qa({flaggedOrders:flags})).toMatchObject({dataBugsCaughtExact:2,dataFalsePositives:2});
});

it('checks all 6,561 flow and decision combinations', () => {
  let count = 0;
  for (let mask=0;mask<3**7;mask++) {
    const flaggedNodes: Record<string,string> = {};
    let exact=0, partial=0, fp=0;
    scenario.flowNodes.forEach((node,i)=>{
      const option = Math.floor(mask / 3**i) % 3;
      if (!option) return;
      flaggedNodes[node.id] = node.bugOptions[option-1].id;
      if (i !== 2 && i !== 4) fp++;
      else if (option === 1) exact++;
      else partial++;
    });
    for (const releaseDecision of [null,'BLOCK_RELEASE','APPROVE_RELEASE'] as const) {
      const result = qa({flaggedNodes,releaseDecision});
      const flow = Math.max(0,50*exact+25*partial-20*fp);
      const decision = releaseDecision==='BLOCK_RELEASE' ? (exact ? 20 : 10) : 0;
      const expected = releaseDecision ? Math.round(flow*0.35+decision) : null;
      if (result.performance.score!==expected || result.performance.flow!==flow ||
          result.flowBugsCaught!==exact+partial || result.flowFalsePositives!==fp)
        throw Error(JSON.stringify({mask,releaseDecision,expected,flow}));
      count++;
    }
  }
  expect(count).toBe(6561);
}, 30000);

it('checks all 32,768 subsets with one fixed category per order', () => {
  const ids = scenario.orders.map(o=>o.id);
  let count = 0;
  for (let mask=0;mask<32768;mask++) {
    const flaggedOrders = Object.fromEntries(scenario.orders.flatMap((o,i)=>
      mask & (1<<i) ? [[o.id, o.expectedDefect ?? 'DUPLICATE_RECORD']] : []));
    const has = (n:number) => !!flaggedOrders[ids[n-1]];
    const hits = [2,4,6,8,11,13].filter(has).length + Number(has(5)||has(10)) + Number(has(12)||has(14));
    const falseAlarms = [1,3,7,9,15].filter(has).length;
    const result = qa({flaggedOrders});
    const data = Math.max(0,Math.round(100*(hits/8-falseAlarms/7)));
    if (result.dataBugsCaughtExact!==hits || result.dataFalsePositives!==falseAlarms ||
        result.dataBugsWrongCategory || result.performance.data!==data) throw Error(String(mask));
    count++;
  }
  expect(count).toBe(32768);
}, 30000);

it('checks interest precedence and ties for all 16,384 sets of answers, in both mission orders', () => {
  const keys: Activity[] = ['cost','load','storage','schedule','data','flow','release'];
  const preferences = ['NOT_NOW',undefined,'UNSURE','EXCITED'] as const;
  const l = log(yard), q = qa({flowOpened:false});
  let count = 0;
  for (let mask=0;mask<4**7;mask++) {
    const a: Answers = {}, b: Answers = {};
    keys.forEach((key,i) => {
      const answer = preferences[Math.floor(mask/4**i)%4];
      if (answer) (i<4 ? a : b)[key]=answer;
    });
    const forward = rank(profile(q,profile(l,undefined,a),b));
    const reverse = rank(profile(l,profile(q,undefined,b),a));
    const answers = {...a,...b};
    let previous = Infinity, lastRank = 0;
    forward.forEach((item,i) => {
      const key = item.program.activity!;
      const priority = preferences.indexOf(answers[key])*2 + Number(key==='release');
      if (priority>previous || (priority===previous)!==(lastRank===item.rank) ||
          item.program.id!==reverse[i].program.id || item.rank!==reverse[i].rank) throw Error(String(mask));
      previous=priority;
      lastRank=item.rank;
    });
    if (forward.length!==10) throw Error('lost a programme');
    count++;
  }
  expect(count).toBe(16384);
}, 30000);

it('rechecks both the legacy and the current duplicate counts during replay', () => {
  const record = makeRecord({
    ...common, flaggedOrders:{'ORD-05':'DUPLICATE_RECORD','ORD-10':'INVALID_DATE','ORD-02':'INVALID_DATE'},
    flaggedNodes:{}, releaseDecision:'BLOCK_RELEASE', bugReportNote:'', tabSwitchCount:1,
  }, 12);
  // Old: one exact, one partial and one false alarm. New: two exact, one false alarm.
  for (const [score, expected] of [[12,15],[15,15],[13,undefined]] as const) {
    sessionStorage.setItem(sessionKey,JSON.stringify({schemaVersion:1,records:{
      IND_QA_DATA:{...record,scoringVersion:undefined,score},
    }}));
    expect(loadSession().profile?.average).toBe(expected);
  }
});

it('reports an unobserved cold chain on an empty board and numbers the four audit items in order', () => {
  const { performance } = log(createEmptyLogisticsAllocation());
  expect(performance.score).toBeNull();
  expect(performance.criteria.map(item => item.id)).toEqual([
    'CRIT_BUFFERING', 'CRIT_DAMAGE_MATH', 'CRIT_CAPACITY', 'CRIT_AI_TRAP',
  ]);
  expect(performance.criteria[0]).toMatchObject({
    status: 'UNOBSERVED',
    detail: 'Chưa có hàng được phân bổ để đánh giá điều kiện bảo quản.',
  });
});
