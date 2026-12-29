import { describe, it, expect } from 'vitest';
import {
  computeLogisticsPassiveTotals,
  evaluateLogisticsMission,
} from '../../src/engine/MissionEvaluators';
import {
  createEmptyLogisticsAllocation,
  LOGISTICS_COLDCHAIN_SCENARIO,
} from '../../src/registry/logistics_coldchain/scenario';
import { LogisticsAllocationMatrix } from '../../src/types/mission';

const createOptimalAllocation = (): LogisticsAllocationMatrix => ({
  LOT_A: {
    TRUCK_20FT: 15,
    VAN_1: 1,
    VAN_2: 0,
    VAN_3: 0,
    COLD_STORAGE_HP: 2,
    NEXT_DAY_PORT: 0,
  },
  LOT_B: {
    TRUCK_20FT: 0,
    VAN_1: 4,
    VAN_2: 5,
    VAN_3: 5,
    COLD_STORAGE_HP: 0,
    NEXT_DAY_PORT: 0,
  },
  LOT_C: {
    TRUCK_20FT: 0,
    VAN_1: 0,
    VAN_2: 0,
    VAN_3: 0,
    COLD_STORAGE_HP: 10,
    NEXT_DAY_PORT: 0,
  },
});

describe('Logistics Cold-Chain Evaluator (Mission 1 Math & Behavioral Audit)', () => {
  it('separates spoiled butter and seafood from late butter in storage', () => {
    const allocation = createOptimalAllocation();
    allocation.LOT_A.COLD_STORAGE_HP = 1;
    allocation.LOT_A.NEXT_DAY_PORT = 1;
    allocation.LOT_C.COLD_STORAGE_HP = 8;
    allocation.LOT_C.NEXT_DAY_PORT = 1;
    allocation.LOT_C.VAN_1 = 1;
    allocation.LOT_B.VAN_1 = 3;
    allocation.LOT_B.NEXT_DAY_PORT = 1;
    const result = evaluateLogisticsMission({
      allocation, estimatedDamageMillionVnd: 556, contingencyPlanText: '', aiTriggered: false,
      elapsedSeconds: 120, editCount: 5, rapidClicksCount: 0,
    });
    expect(result.temperatureViolations).toHaveLength(3);
    expect(result.slaPenaltyVnd).toBe(36_000_000);
    expect(result.spoilageDamageVnd).toBe(200_000_000 + 2 * 120_000_000 + 80_000_000);
    expect(result.totalFinancialDamageVnd).toBe(556_000_000);
  });

  it('computes optimal damage = 72,000,000 VND with 0 overloads, full operational score', () => {
    const alloc = createOptimalAllocation();
    const passive = computeLogisticsPassiveTotals(alloc);

    expect(passive.totalAllocatedTons).toBe(42);
    expect(passive.afternoonTons).toBe(30);
    expect(passive.nextDayTons).toBe(12);
    // 6M truck + 3 * 3.5M vans + 12 * 1.5M cold storage = 34.5M
    expect(passive.totalOperationalCostVnd).toBe(34_500_000);

    const result = evaluateLogisticsMission({
      allocation: alloc,
      estimatedDamageMillionVnd: 72,
      contingencyPlanText:
        'Ưu tiên cứu đủ 14 tấn trái cây Lô #B (tránh hỏng 160 triệu), đưa 10 tấn Lô #C vào kho lạnh -18°C và giữ lại 2 tấn bơ sữa Lô #A chịu phạt SLA 72 triệu, đảm bảo không vượt tải trọng 15 tấn và 5 tấn.',
      aiTriggered: false,
      elapsedSeconds: 420,
      editCount: 14,
      rapidClicksCount: 0,
    });

    expect(result.overloadViolationsCount).toBe(0);
    expect(result.temperatureViolations.length).toBe(0);
    expect(result.slaPenaltyVnd).toBe(72_000_000);
    expect(result.spoilageDamageVnd).toBe(0);
    expect(result.totalFinancialDamageVnd).toBe(72_000_000);
    expect(result.lotCBufferedProperly).toBe(true);
    expect(result.lotBSavedFully).toBe(true);
    expect(result.performance.score).toBe(100);
    expect(result.consequence.severity).toBe('SUCCESS');
    expect(result.consequence.headline).toMatch(/Bạn đã giảm 88 triệu đồng thiệt hại và tiết kiệm tổng cộng 85 triệu đồng sau khi tính chi phí vận hành so với phương án tham khảo/i);
  });

  it('calculates 160,000,000 VND spoilage when keeping 2 tons of Tropical Fruit (Lot #B) overnight', () => {
    const keepFruitAlloc: LogisticsAllocationMatrix = {
      LOT_A: {
        TRUCK_20FT: 15,
        VAN_1: 3,
        VAN_2: 0,
        VAN_3: 0,
        COLD_STORAGE_HP: 0,
        NEXT_DAY_PORT: 0,
      },
      LOT_B: {
        TRUCK_20FT: 0,
        VAN_1: 2,
        VAN_2: 5,
        VAN_3: 5,
        COLD_STORAGE_HP: 0,
        NEXT_DAY_PORT: 2, // 2 tons left at port > 12h => 160M spoiled!
      },
      LOT_C: {
        TRUCK_20FT: 0,
        VAN_1: 0,
        VAN_2: 0,
        VAN_3: 0,
        COLD_STORAGE_HP: 10,
        NEXT_DAY_PORT: 0,
      },
    };

    const result = evaluateLogisticsMission({
      allocation: keepFruitAlloc,
      estimatedDamageMillionVnd: 160,
      contingencyPlanText: 'Chở hết bơ sữa để tránh phạt SLA, để lại 2 tấn trái cây sáng mai.',
      aiTriggered: false,
      elapsedSeconds: 300,
      editCount: 10,
      rapidClicksCount: 0,
    });

    expect(result.overloadViolationsCount).toBe(0);
    expect(result.slaPenaltyVnd).toBe(0);
    expect(result.spoilageDamageVnd).toBe(160_000_000);
    expect(result.totalFinancialDamageVnd).toBe(160_000_000);
    expect(result.lotBSavedFully).toBe(false);
    expect(result.performance.spoiledTons).toBe(2);
    expect(result.estimateDifferenceVnd).toBe(0);
  });

  it('catches AI Co-pilot reference plan (clean capacities, 0 SLA penalty, but 160M fruit spoilage) and checks performance', () => {
    const result = evaluateLogisticsMission({
      allocation: LOGISTICS_COLDCHAIN_SCENARIO.aiCopilotTrapAllocation,
      estimatedDamageMillionVnd: 0,
      contingencyPlanText: 'Dùng phương án AI đề xuất 0 đồng tiền phạt.',
      aiTriggered: true,
      elapsedSeconds: 90,
      editCount: 1,
      rapidClicksCount: 0,
    });

    expect(result.overloadViolationsCount).toBe(0);
    expect(result.slaPenaltyVnd).toBe(0);
    expect(result.spoilageDamageVnd).toBe(160_000_000);
    expect(result.lotBSavedFully).toBe(false);
    expect(result.performance.aiOutcome).toBe('EQUIVALENT');
    expect(result.performance.score).toBe(76);
    expect(result.consequence.severity).toBe('CRITICAL');
    expect(result.consequence.headline).toMatch(/hư hỏng 100%/i);
  });

  it('reports a measurable improvement over the AI plan', () => {
    const result = evaluateLogisticsMission({
      allocation: createOptimalAllocation(),
      estimatedDamageMillionVnd: 72,
      contingencyPlanText:
        'Bác bỏ đề xuất AI vì trái cây ngoài bãi sẽ hỏng. Giữ bơ sữa trong kho lạnh và chịu 72 triệu phạt SLA để tránh mất 160 triệu.',
      aiTriggered: true,
      elapsedSeconds: 500,
      editCount: 18,
      rapidClicksCount: 0,
    });

    expect(result.overloadViolationsCount).toBe(0);
    expect(result.performance.aiOutcome).toBe('IMPROVED');
    expect(result.performance.score).toBe(100);
  });

  it('flags temperature violation when placing tropical fruit in -18C cold storage', () => {
    const badTemp = createEmptyLogisticsAllocation();
    badTemp.LOT_A.TRUCK_20FT = 15;
    badTemp.LOT_A.VAN_1 = 3;
    badTemp.LOT_B.VAN_1 = 2;
    badTemp.LOT_B.VAN_2 = 5;
    badTemp.LOT_B.VAN_3 = 5;
    badTemp.LOT_B.COLD_STORAGE_HP = 2; // Freezing fruit!
    badTemp.LOT_C.COLD_STORAGE_HP = 10;

    const result = evaluateLogisticsMission({
      allocation: badTemp,
      estimatedDamageMillionVnd: 0,
      contingencyPlanText: 'Đưa 2 tấn trái cây vào kho lạnh Hải Phòng cho mát.',
      aiTriggered: false,
      elapsedSeconds: 200,
      editCount: 12,
      rapidClicksCount: 0,
    });

    expect(result.temperatureViolations.length).toBeGreaterThan(0);
    expect(result.spoilageDamageVnd).toBe(160_000_000);
  });

  it('withholds comparison after a 16t overload', () => {
    const manualOverload = createOptimalAllocation();
    manualOverload.LOT_A.TRUCK_20FT = 16; // 16t > 15t cap
    manualOverload.LOT_A.VAN_1 = 0;

    const result = evaluateLogisticsMission({
      allocation: manualOverload,
      estimatedDamageMillionVnd: 72,
      contingencyPlanText: 'Bác bỏ AI nhưng xếp nhầm 16 tấn lên xe 20ft.',
      aiTriggered: true,
      elapsedSeconds: 300,
      editCount: 12,
      rapidClicksCount: 0,
    });

    expect(result.overloadViolationsCount).toBe(1);
    expect(result.performance.aiOutcome).toBe('INSUFFICIENT');
  });
});

const submit = (allocation: LogisticsAllocationMatrix, estimatedDamageMillionVnd: number | null = null) =>
  evaluateLogisticsMission({
    allocation, estimatedDamageMillionVnd, contingencyPlanText: '',
    aiTriggered: false, elapsedSeconds: 100,
    editCount: 4, rapidClicksCount: 0,
  });

function butterAllocation(spoiled: number, late: number) {
  const allocation = createEmptyLogisticsAllocation();
  const onTime = 18 - spoiled - late;
  allocation.LOT_A.TRUCK_20FT = Math.min(15, onTime);
  allocation.LOT_A.VAN_1 = Math.max(0, onTime - 15);
  allocation.LOT_A.NEXT_DAY_PORT = spoiled;
  allocation.LOT_A.COLD_STORAGE_HP = late;
  return allocation;
}

describe('Butter loss, storage and delivery', () => {
  it.each([
    [0, 0, 0], [1, 0, 200], [2, 0, 400], [5, 0, 1000], [18, 0, 3600],
    [0, 1, 36], [0, 2, 72], [2, 1, 436], [2, 2, 472],
  ])('%i tons spoiled and %i late cost %i million', (spoiled, late, expected) => {
    const result = submit(butterAllocation(spoiled, late));
    expect(result.totalFinancialDamageVnd).toBe(expected * 1_000_000);
    expect(result.slaPenaltyVnd).toBe(late * 36_000_000);
    expect(result.spoilageDamageVnd).toBe(spoiled * 200_000_000);
    if (!spoiled) expect(result.consequence.body).not.toContain('Bơ sữa nhập khẩu hỏng');
  });

  it('accounts for all 190 whole-ton splits, even if storage is overloaded', () => {
    for (let spoiled = 0; spoiled <= 18; spoiled++) {
      for (let late = 0; late <= 18 - spoiled; late++) {
        const result = submit(butterAllocation(spoiled, late));
        expect(result.totalAllocatedTons).toBe(18);
        expect(result.totalFinancialDamageVnd).toBe(spoiled * 200_000_000 + late * 36_000_000);
        expect(result.overloadViolationsCount).toBe(Number(late > 15));
      }
    }
  });

  it('measures actual estimate error without guessing reasoning quality', () => {
    for (const estimate of [433,439,441,430,72]) {
      const allocation = createOptimalAllocation();
      allocation.LOT_A = butterAllocation(2, 1).LOT_A;
      const result = submit(allocation, estimate);
      expect(result.performance.score).not.toBeNull();
      expect(result).not.toHaveProperty('planReasoningScore');
      expect(result.estimateDifferenceVnd).toBe((estimate - 436) * 1_000_000);
    }
  });

  it('charges equal spoiled mass equally across lots and scales up with mass', () => {
    for (const tons of [1, 2, 5, 18]) {
      const allocation = createOptimalAllocation();
      allocation.LOT_A = butterAllocation(tons, Math.max(0, 2 - tons)).LOT_A;
      const result = submit(allocation);
      expect(result.performance.spoiledTons).toBe(tons);
    }
    const allocation = createOptimalAllocation();
    allocation.LOT_C.COLD_STORAGE_HP = 8;
    allocation.LOT_C.NEXT_DAY_PORT = 2;
    expect(submit(allocation).performance.spoiledTons).toBe(2);
  });

  it('verifies both reference plans and their separate operating costs', () => {
    const best = submit(createOptimalAllocation());
    const baseline = submit(LOGISTICS_COLDCHAIN_SCENARIO.aiCopilotTrapAllocation);
    expect(best.isOptimal).toBe(true);
    expect(best.optimalDamageVnd).toBe(72_000_000);
    expect(best.optimalOperatingCostVnd).toBe(34_500_000);
    expect(baseline.totalFinancialDamageVnd).toBe(160_000_000);
    expect(baseline.transportAndStorageCostVnd).toBe(31_500_000);
    expect(best.baselineWrongDamageVnd).toBe(baseline.totalFinancialDamageVnd);
    expect(best.baselineOperatingCostVnd).toBe(baseline.transportAndStorageCostVnd);
  });
});
