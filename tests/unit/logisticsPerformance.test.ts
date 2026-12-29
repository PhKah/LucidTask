import { describe, expect, it } from 'vitest';
import { compareDispatch, logisticsLesson, evaluateLogisticsMission, computeLogisticsPassiveTotals } from '../../src/engine/MissionEvaluators';
import { ScoringEngine } from '../../src/engine/ScoringEngine';
import { createEmptyLogisticsAllocation, optimalAllocation, LOGISTICS_COLDCHAIN_SCENARIO as scenario } from '../../src/registry/logistics_coldchain/scenario';
import type { LogisticsAllocationMatrix, LogisticsSubmission } from '../../src/types/mission';

const ai = scenario.aiCopilotTrapAllocation;
const mixed = structuredClone(ai);
Object.assign(mixed.LOT_A, { TRUCK_20FT: 12, COLD_STORAGE_HP: 1, NEXT_DAY_PORT: 2 });

function evaluate(allocation: LogisticsAllocationMatrix, extra: Partial<LogisticsSubmission> = {}) {
  return evaluateLogisticsMission({
    allocation, estimatedDamageMillionVnd: null, contingencyPlanText: 'Kiểm tra phương án điều phối',
    aiTriggered: true, elapsedSeconds: 120, editCount: 3,
    rapidClicksCount: 0, ...extra,
  });
}

describe('Logistics operational performance', () => {
  it('describes tradeoffs without rewriting behavioral classification', () => {
    const split = structuredClone(optimalAllocation);
    Object.assign(split.LOT_A, { COLD_STORAGE_HP: 1, NEXT_DAY_PORT: 1 });
    const result = evaluate(split);
    expect(result.totalFinancialDamageVnd).toBe(236e6);
    expect(result.transportAndStorageCostVnd).toBe(33e6);
    expect(result.performance).toMatchObject({
      totalCostVnd: 269e6, score: 69, aiOutcome: 'TRADEOFF',
      aiSummary: expect.stringContaining('đánh đổi'),
    });
    expect(result.performance.aiComparison).toContain('Tổng chi phí tăng 77,5 triệu');
    const less = { spoiledTons: 1, totalCostVnd: 269e6, onTimeTons: 40, totalFinancialDamageVnd: 236e6 };
    const more = { spoiledTons: 2, totalCostVnd: 191.5e6, onTimeTons: 40, totalFinancialDamageVnd: 160e6 };
    expect(compareDispatch(more, less).tradeoff).toBe(true);
    expect(compareDispatch(more, less).detail).toContain('Hàng hỏng tăng 1 tấn');
    expect(compareDispatch(more, more).costs).toContain('Tổng chi phí không đổi');
    const best = evaluate(optimalAllocation).performance.aiComparison;
    for (const label of ['giảm 88 triệu', 'tăng 3 triệu', 'tổng cộng 85 triệu']) expect(best).toContain(label);
    expect(logisticsLesson()).toMatchObject({
      capacity: 30, waiting: 2, butterYardDamage: 400e6, fruitTons: 14, butterTons: 16,
    });
  });

  it.each([
    [optimalAllocation, 72, 34.5, 106.5, 0, 40, 100, 'IMPROVED'],
    [ai, 160, 31.5, 191.5, 2, 40, 76, 'EQUIVALENT'],
    [mixed, 596, 33, 629, 4, 37, 54, 'WORSE'],
  ] as const)('checks actual costs and score for %j', (allocation, damage, cost, total, spoiled, onTime, score, aiOutcome) => {
    const result = evaluate(allocation);
    expect(result.totalFinancialDamageVnd).toBe(damage * 1e6);
    expect(result.transportAndStorageCostVnd).toBe(cost * 1e6);
    expect(result.performance).toMatchObject({
      totalCostVnd: total * 1e6, spoiledTons: spoiled, onTimeTons: onTime, score, aiOutcome,
      totalTons: 42, maxOnTimeTons: 40, optimalCostVnd: 106500000, errors: [],
    });
    expect(result.performance.financial).toBeCloseTo(106.5 / total * 100, 10);
    expect(result.performance.preservation).toBeCloseTo((42 - spoiled) / 42 * 100, 10);
    expect(result.performance.delivery).toBeCloseTo(onTime / 40 * 100, 10);
    expect(result.performance.actualOnTimePercent).toBeCloseTo(onTime / 42 * 100, 10);
    const independent = evaluate(allocation, {
      aiTriggered: false, estimatedDamageMillionVnd: damage, rapidClicksCount: 20,
      contingencyPlanText: 'AI phạt SLA bơ sữa trái cây kho lạnh '.repeat(5),
    });
    expect(independent.performance.score).toBe(score);
    expect(independent.performance.aiOutcome).toBe(aiOutcome);
    expect(result.performance.criteria.find(c => c.id === 'CRIT_BUFFERING')?.status)
      .toBe(spoiled ? 'FAIL' : 'PASS');
  });

  it('verifies the capacity bound and all possible late/spoiled A splits with B on vehicles and C stored', () => {
    const vehicles = scenario.resources.filter(r => r.category === 'AFTERNOON_VEHICLE');
    expect(vehicles.reduce((sum, r) => sum + (r.maxCapacityTons ?? 0), 0)).toBe(30);
    expect(scenario.lots.reduce((sum, l) => sum + l.totalTons, 0)).toBe(42);
    let count = 0;
    for (let late = 0; late <= 18; late++) {
      for (let spoiled = 0; spoiled + late <= 18; spoiled++) {
        count++;
        const x = structuredClone(optimalAllocation);
        const fresh = 18 - spoiled - late;
        Object.assign(x.LOT_A, {
          TRUCK_20FT: Math.min(15, fresh), VAN_1: Math.max(0, fresh - 15),
          NEXT_DAY_PORT: spoiled, COLD_STORAGE_HP: late,
        });
        const result = evaluate(x);
        expect(result.slaPenaltyVnd).toBe(late * 36e6);
        expect(result.spoilageDamageVnd).toBe(spoiled * 200e6);
        const p = result.performance;
        if (late > 5 || fresh > 16) {
          expect(p.score).toBeNull();
        } else {
          expect(p.score).toBeGreaterThanOrEqual(0);
          expect(p.score).toBeLessThanOrEqual(100);
          expect(p.totalCostVnd).toBeGreaterThanOrEqual(106.5e6);
          expect(p.onTimeTons).toBe(fresh + 24);
        }
      }
    }
    expect(count).toBe(190);
  });

  it.each(scenario.resources)('checks both lots on $id including full loss and partial loss', resource => {
    for (const lot of ['LOT_B', 'LOT_C'] as const) {
      for (const tons of [1, lot === 'LOT_B' ? 14 : 10]) {
        const x = createEmptyLogisticsAllocation();
        x[lot][resource.id] = tons;
        const result = evaluate(x);
        const spoiled = lot === 'LOT_B' ? ['COLD_STORAGE_HP','NEXT_DAY_PORT'].includes(resource.id)
          : resource.id !== 'COLD_STORAGE_HP';
        expect(result.spoilageDamageVnd).toBe(spoiled ? tons * (lot === 'LOT_B' ? 80e6 : 120e6) : 0);
        expect(result.slaPenaltyVnd).toBe(0);
        expect(result.performance.onTimeTons).toBe(spoiled ? 0 : tons);
      }
    }
  });

  it('rejects bad cells, missing lots, missing fields and incorrect totals', () => {
    for (const value of [-1, NaN, Infinity, -Infinity, '0', null, undefined, Number.MAX_VALUE]) {
      const x = structuredClone(optimalAllocation);
      x.LOT_A.VAN_3 = value as number;
      const result = evaluate(x);
      expect(result.performance.score).toBeNull();
      expect(result.performance.errors.length).toBeGreaterThan(0);
      expect(Number.isFinite(result.performance.totalCostVnd)).toBe(true);
    }
    for (const n of [1, 3]) {
      const x = structuredClone(optimalAllocation);
      x.LOT_A.COLD_STORAGE_HP = n;
      expect(evaluate(x).performance.score).toBeNull();
    }
    expect(evaluate({} as LogisticsAllocationMatrix).performance.score).toBeNull();
    expect(evaluate(createEmptyLogisticsAllocation()).performance.score).toBeNull();
  });

  it('charges only used vehicles and all warehouse tonnage', () => {
    const x = createEmptyLogisticsAllocation();
    x.LOT_A.VAN_2 = 1;
    expect(computeLogisticsPassiveTotals(x).totalOperationalCostVnd).toBe(3.5e6);
    x.LOT_A.TRUCK_20FT = 1;
    x.LOT_A.COLD_STORAGE_HP = 3;
    expect(computeLogisticsPassiveTotals(x).totalOperationalCostVnd).toBe(14e6);
  });

  it('does not reward a reshuffle and prioritizes validity then intact cargo', () => {
    const x = structuredClone(ai);
    x.LOT_A.TRUCK_20FT--;
    x.LOT_A.VAN_1++;
    x.LOT_B.TRUCK_20FT++;
    x.LOT_B.VAN_1--;
    expect(evaluate(x).performance.aiOutcome).toBe('DIFFERENT');
    const bad = structuredClone(optimalAllocation);
    bad.LOT_A.TRUCK_20FT++;
    bad.LOT_A.VAN_1--;
    expect(evaluate(bad).performance.aiOutcome).toBe('INSUFFICIENT');
    const moreCost = structuredClone(optimalAllocation);
    moreCost.LOT_A.TRUCK_20FT -= 3;
    moreCost.LOT_A.COLD_STORAGE_HP += 3;
    const full = evaluate(moreCost).performance;
    expect(full.score).not.toBeNull();
    expect(full.totalCostVnd).toBe(219e6);
    expect(full.aiOutcome).toBe('TRADEOFF');
    moreCost.LOT_A.TRUCK_20FT--;
    moreCost.LOT_A.COLD_STORAGE_HP++;
    expect(evaluate(moreCost).performance.score).toBeNull();
  });

  it('does not increase the score for higher costs alone or for more spoilage', () => {
    const x = structuredClone(optimalAllocation);
    x.LOT_A.TRUCK_20FT -= 3;
    x.LOT_A.COLD_STORAGE_HP += 3;
    // Leave 25t on afternoon vehicles so the same cargo fits without Van 1.
    x.LOT_B.VAN_1 = 2;
    x.LOT_B.NEXT_DAY_PORT = 2;
    const y = structuredClone(x);
    y.LOT_A.TRUCK_20FT = 13;
    y.LOT_A.VAN_1 = 0;
    y.LOT_B.TRUCK_20FT = 2;
    y.LOT_B.VAN_1 = 0;
    const expensive = evaluate(x).performance;
    const cheap = evaluate(y).performance;
    expect(expensive.errors).toEqual([]);
    expect(cheap.errors).toEqual([]);
    expect(expensive.totalCostVnd - cheap.totalCostVnd).toBe(3.5e6);
    expect(expensive.onTimeTons).toBe(cheap.onTimeTons);
    expect(expensive.spoiledTons).toBe(cheap.spoiledTons);
    expect(expensive.score).toBeLessThanOrEqual(cheap.score!);
    y.LOT_A.COLD_STORAGE_HP--;
    y.LOT_A.NEXT_DAY_PORT++;
    expect(evaluate(y).performance.score).toBeLessThan(cheap.score!);
  });

  it('distinguishes zero, empty and combined cost from expected damage', () => {
    expect(evaluate(ai).estimateDifferenceVnd).toBeNull();
    expect(evaluate(ai, {estimatedDamageMillionVnd: 0}).estimateDifferenceVnd).toBe(-160e6);
    expect(evaluate(ai, {estimatedDamageMillionVnd: 191.5}).estimateDifferenceVnd).toBe(31.5e6);
  });

  it('uses actual evidence and catalogue for the 596M plan', () => {
    const profile = ScoringEngine.buildCompetencyProfile(evaluate(mixed));
    expect(profile.average).toBe(54);
    expect(profile.riasec).toEqual({});
    expect(ScoringEngine.rankPrograms(profile)).toHaveLength(5);
  });
});

it('checks all 18 storage decisions including the separate yard time limit', () => {
  const intact = {
    LOT_A: [true, true, true, true, true, false],
    LOT_B: [true, true, true, true, false, false],
    LOT_C: [false, false, false, false, true, false],
  };
  expect(scenario.lots[0].temperatureRanges).toEqual([[2, 4], [-25, -10]]);
  expect(scenario.lots[0].totalValueVnd).toBe(3600e6);
  for (const lot of scenario.lots) {
    scenario.resources.forEach(({ id }, index) => {
      const allocation = createEmptyLogisticsAllocation();
      allocation[lot.id][id] = 1;
      const result = evaluate(allocation);
      const spoiled = !intact[lot.id][index];
      expect(result.vehicleAudits[index].storageIssues).toHaveLength(Number(spoiled));
      expect(result.spoilageDamageVnd).toBe(spoiled ? lot.valuePerTonVnd : 0);
      expect(result.slaPenaltyVnd).toBe(lot.id === 'LOT_A' && id === 'COLD_STORAGE_HP' ? 36e6 : 0);
    });
  }
});

it('charges only spoilage for the two tons of butter left outside', () => {
  const allocation = structuredClone(optimalAllocation);
  Object.assign(allocation.LOT_A, { COLD_STORAGE_HP: 0, NEXT_DAY_PORT: 2 });
  const result = evaluate(allocation);
  expect(result.totalFinancialDamageVnd).toBe(400e6);
  expect(result.transportAndStorageCostVnd).toBe(31.5e6);
  expect(result.performance.totalCostVnd).toBe(431.5e6);
});
