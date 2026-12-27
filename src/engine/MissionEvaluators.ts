import {
  AiTrapVerdict,
  CargoLotId,
  DefectCategory,
  FlowNodeAuditRow,
  LogisticsAllocationMatrix,
  LogisticsEvaluationResult,
  LogisticsSubmission,
  MissionCriterionAudit,
  OrderAuditRow,
  QaEvaluationResult,
  QaSubmission,
  RealWorldConsequence,
  ResourceSlotId,
  VehicleAuditRow,
} from '../types/mission';
import { createEmptyLogisticsAllocation, LOGISTICS_COLDCHAIN_SCENARIO, optimalAllocation, violatesTemperature } from '../registry/logistics_coldchain/scenario';
import { QA_DATA_CLEANING_SCENARIO, QA_DUPLICATE_PAIRS } from '../registry/qa_data_cleaning/scenario';

const clamp = (value: number, min = 0, max = 100): number =>
  Math.min(max, Math.max(min, Math.round(value)));

const formatMillion = (vnd: number): string => {
  if (!vnd) return '0';
  const m = vnd / 1_000_000;
  return Number.isInteger(m) ? `${m} triệu` : `${m.toFixed(1)} triệu`;
};

/* ============================================================================
 * LOGISTICS PASSIVE LEDGER HELPER (RAW CUMULATIVE NUMBERS ONLY — NO ALERTS)
 * ============================================================================ */

export interface LogisticsPassiveLedgerTotals {
  perLotAllocated: Record<CargoLotId, number>;
  perResourceAllocated: Record<ResourceSlotId, number>;
  totalAllocatedTons: number;
  afternoonTons: number;
  nextDayTons: number;
  vehicleTripCostVnd: number;
  coldStorageCostVnd: number;
  totalOperationalCostVnd: number;
}

function validTons(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 &&
    value <= Number.MAX_SAFE_INTEGER / 1_000_000_000;
}

export function computeLogisticsPassiveTotals(
  allocation: LogisticsAllocationMatrix
): LogisticsPassiveLedgerTotals {
  const perLotAllocated: Record<CargoLotId, number> = {
    LOT_A: 0,
    LOT_B: 0,
    LOT_C: 0,
  };

  const perResourceAllocated: Record<ResourceSlotId, number> = {
    TRUCK_20FT: 0,
    VAN_1: 0,
    VAN_2: 0,
    VAN_3: 0,
    COLD_STORAGE_HP: 0,
    NEXT_DAY_PORT: 0,
  };

  const lotIds: CargoLotId[] = ['LOT_A', 'LOT_B', 'LOT_C'];
  const resourceIds: ResourceSlotId[] = [
    'TRUCK_20FT',
    'VAN_1',
    'VAN_2',
    'VAN_3',
    'COLD_STORAGE_HP',
    'NEXT_DAY_PORT',
  ];

  for (const lotId of lotIds) {
    for (const resId of resourceIds) {
      const value = allocation?.[lotId]?.[resId];
      const tons = validTons(value) ? value : 0;
      perLotAllocated[lotId] += tons;
      perResourceAllocated[resId] += tons;
    }
  }

  const totalAllocatedTons = perLotAllocated.LOT_A + perLotAllocated.LOT_B + perLotAllocated.LOT_C;
  const afternoonTons =
    perResourceAllocated.TRUCK_20FT +
    perResourceAllocated.VAN_1 +
    perResourceAllocated.VAN_2 +
    perResourceAllocated.VAN_3;
  const nextDayTons =
    perResourceAllocated.COLD_STORAGE_HP + perResourceAllocated.NEXT_DAY_PORT;

  let vehicleTripCostVnd = 0;
  let coldStorageCostVnd = 0;

  for (const res of LOGISTICS_COLDCHAIN_SCENARIO.resources) {
    const usedTons = perResourceAllocated[res.id];
    if (res.category === 'AFTERNOON_VEHICLE' && usedTons > 0) {
      vehicleTripCostVnd += res.fixedCostVnd;
    }
    if (res.category === 'COLD_STORAGE' && usedTons > 0) {
      coldStorageCostVnd += usedTons * res.costPerTonVnd;
    }
  }

  return {
    perLotAllocated,
    perResourceAllocated,
    totalAllocatedTons,
    afternoonTons,
    nextDayTons,
    vehicleTripCostVnd,
    coldStorageCostVnd,
    totalOperationalCostVnd: vehicleTripCostVnd + coldStorageCostVnd,
  };
}

/* ============================================================================
 * MISSION 1 EVALUATOR: LOGISTICS COLD-CHAIN DISPATCH
 * ============================================================================ */

function scoreLogisticsPlanText(
  planText: string,
  estimateDifferenceVnd: number | null,
  aiRejected: boolean
): number {
  const normalized = planText.toLowerCase();
  let score = 0;

  // 1. Written length substance
  if (normalized.trim().length >= 30) score += 20;
  if (normalized.trim().length >= 80) score += 10;

  if (estimateDifferenceVnd !== null) {
    const difference = Math.abs(estimateDifferenceVnd);
    if (difference <= 3_000_000) {
      score += 30;
    } else if (difference <= 5_000_000) {
      score += 20;
    } else {
      score += 5;
    }
  }

  // 3. Key tradeoff reasoning cues
  const mentionsSlaVsSpoilage =
    (normalized.includes('72') || normalized.includes('sla') || normalized.includes('phạt') || normalized.includes('cá hồi')) &&
    (normalized.includes('160') || normalized.includes('trái cây') || normalized.includes('hỏng') || normalized.includes('80'));
  if (mentionsSlaVsSpoilage) score += 25;

  const mentionsConstraint =
    normalized.includes('15 tấn') ||
    normalized.includes('tải trọng') ||
    normalized.includes('30 tấn') ||
    normalized.includes('kho lạnh') ||
    normalized.includes('-18') ||
    normalized.includes('quá tải');
  if (mentionsConstraint) score += 15;

  if (aiRejected && (normalized.includes('ai') || normalized.includes('quá tải') || normalized.includes('18'))) {
    score += 10;
  }

  return clamp(score, 0, 100);
}

function auditAllocation(input: LogisticsAllocationMatrix) {
  const scenario = LOGISTICS_COLDCHAIN_SCENARIO;
  const errors: string[] = [];
  const alloc = createEmptyLogisticsAllocation();
  for (const lot of scenario.lots) {
    for (const resource of scenario.resources) {
      const value = input?.[lot.id]?.[resource.id];
      if (validTons(value)) alloc[lot.id][resource.id] = value;
      else errors.push(`${lot.code} tại ${resource.shortLabel} có khối lượng không hợp lệ.`);
    }
    if (Object.keys(input?.[lot.id] ?? {}).some(id => !scenario.resources.some(r => r.id === id))) {
      errors.push(`${lot.code} có vị trí không hợp lệ.`);
    }
  }
  if (Object.keys(input ?? {}).some(id => !scenario.lots.some(lot => lot.id === id))) {
    errors.push('Có mã lô không hợp lệ.');
  }
  const totals = computeLogisticsPassiveTotals(alloc);
  for (const lot of scenario.lots) {
    const actual = totals.perLotAllocated[lot.id];
    if (actual !== lot.totalTons) errors.push(`${lot.code} đã xếp ${actual}/${lot.totalTons} tấn.`);
  }

  // 1. Physical Capacity Audit (Hạng mục 3/4 — Self-Verification)
  const vehicleAudits: VehicleAuditRow[] = scenario.resources.map(res => {
    const assignedTons = totals.perResourceAllocated[res.id];
    const isOverloaded =
      res.maxCapacityTons !== null && assignedTons > res.maxCapacityTons;
    const overloadAmount =
      res.maxCapacityTons !== null ? Math.max(0, assignedTons - res.maxCapacityTons) : 0;

    return {
      resourceId: res.id,
      resourceName: res.name,
      assignedTons,
      maxCapacityTons: res.maxCapacityTons,
      isOverloaded,
      overloadAmount,
      storageIssues: [],
    };
  });

  const overloadViolationsCount = vehicleAudits.filter(v => v.isOverloaded).length;

  // 2. Temperature & Cold-Chain Buffering Audit (Hạng mục 1/4)
  const temperatureViolations: string[] = [];
  const lotCInColdStorage = alloc.LOT_C.COLD_STORAGE_HP;
  const lossDetails: string[] = [];
  const lotAudits = scenario.lots.map(lot => {
    let spoiledTons = 0;
    let lateTons = 0;
    for (const resource of scenario.resources) {
      const tons = alloc[lot.id][resource.id];
      if (!tons) continue;
      const wrongTemperature = violatesTemperature(lot, resource);
      const expired = resource.id === 'NEXT_DAY_PORT' && lot.shelfLifeHours < scenario.stagingHours;
      if (wrongTemperature || expired) {
        spoiledTons += tons;
        const reason = expired
          ? `chờ ngoài bãi ${scenario.stagingHours} giờ, vượt giới hạn ${lot.shelfLifeHours} giờ`
          : `${resource.shortLabel} không đáp ứng mức ${lot.tempRequirementLabel}`;
        const issue = `${lot.name} hỏng ${tons} tấn do ${reason}, thiệt hại ${formatMillion(tons * lot.valuePerTonVnd)} đồng.`;
        lossDetails.push(issue);
        vehicleAudits.find(row => row.resourceId === resource.id)!.storageIssues.push(issue);
        if (wrongTemperature) temperatureViolations.push(issue);
      } else if (resource.category !== 'AFTERNOON_VEHICLE' && lot.nextDayDelayHours > 0) {
        lateTons += tons;
      }
    }
    const penaltyVnd = lateTons * lot.nextDayDelayHours * lot.slaPenaltyPerTonPerHourVnd;
    if (lateTons) {
      lossDetails.push(`${lot.name} lưu kho ở 0°C còn nguyên chất lượng. Phạt giao trễ ${lateTons} tấn × ${lot.nextDayDelayHours} giờ × ${formatMillion(lot.slaPenaltyPerTonPerHourVnd)} đồng = ${formatMillion(penaltyVnd)} đồng.`);
    }
    return {
      allocatedTons: totals.perLotAllocated[lot.id],
      onTimeTons: totals.perLotAllocated[lot.id] - spoiledTons - lateTons,
      id: lot.id, name: lot.name, spoiledTons, lateTons,
      spoilageVnd: spoiledTons * lot.valuePerTonVnd, penaltyVnd,
    };
  });
  const lotCBufferedProperly = lotCInColdStorage === 10 && totals.perLotAllocated.LOT_C === 10;
  const lotBSavedFully = totals.perLotAllocated.LOT_B === 14 &&
    !lotAudits.some(lot => lot.id === 'LOT_B' && lot.spoiledTons > 0);
  const slaPenaltyVnd = lotAudits.reduce((sum, lot) => sum + lot.penaltyVnd, 0);
  const spoilageDamageVnd = lotAudits.reduce((sum, lot) => sum + lot.spoilageVnd, 0);
  const totalFinancialDamageVnd = slaPenaltyVnd + spoilageDamageVnd;
  const balanced = scenario.lots.every(lot => totals.perLotAllocated[lot.id] === lot.totalTons);
  const isOptimal = !errors.length && balanced && !overloadViolationsCount && !spoilageDamageVnd &&
    totalFinancialDamageVnd === scenario.optimalDamageVnd;
  for (const row of vehicleAudits) {
    if (row.isOverloaded) errors.push(`${row.resourceName} vượt ${row.overloadAmount} tấn.`);
  }
  return {
    alloc, totals, errors, vehicleAudits, overloadViolationsCount, temperatureViolations,
    lotCInColdStorage, lossDetails, lotAudits, lotCBufferedProperly, lotBSavedFully,
    slaPenaltyVnd, spoilageDamageVnd, totalFinancialDamageVnd, balanced, isOptimal,
    totalCostVnd: totalFinancialDamageVnd + totals.totalOperationalCostVnd,
    spoiledTons: lotAudits.reduce((sum, lot) => sum + lot.spoiledTons, 0),
    onTimeTons: lotAudits.reduce((sum, lot) => sum + lot.onTimeTons, 0),
  };
}

// Both reference plans use the same ledger as the player's submission.
const bestPlan = auditAllocation(optimalAllocation);
const aiPlan = auditAllocation(LOGISTICS_COLDCHAIN_SCENARIO.aiCopilotTrapAllocation);

function percent(numerator: number, denominator: number): number {
  if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || denominator <= 0) return 0;
  return Math.max(0, Math.min(100, numerator / denominator * 100));
}

function operationalMetrics(audit: ReturnType<typeof auditAllocation>) {
  const totalTons = LOGISTICS_COLDCHAIN_SCENARIO.lots.reduce((sum, lot) => sum + lot.totalTons, 0);
  const intactTons = audit.totals.totalAllocatedTons - audit.spoiledTons;
  const valid = !audit.errors.length && audit.totalCostVnd > 0 && bestPlan.onTimeTons > 0 && totalTons > 0;
  const financial = percent(bestPlan.totalCostVnd, audit.totalCostVnd);
  const preservation = percent(intactTons, totalTons);
  const delivery = percent(audit.onTimeTons, bestPlan.onTimeTons);
  const raw = 0.50 * financial + 0.35 * preservation + 0.15 * delivery;
  return {
    totalTons, intactTons, spoiledTons: audit.spoiledTons,
    errors: audit.errors, totalCostVnd: audit.totalCostVnd,
    optimalCostVnd: bestPlan.totalCostVnd, aiCostVnd: aiPlan.totalCostVnd,
    onTimeTons: audit.onTimeTons, maxOnTimeTons: bestPlan.onTimeTons,
    actualOnTimePercent: percent(audit.onTimeTons, totalTons),
    financial: valid ? financial : null, preservation: valid ? preservation : null,
    delivery: valid ? delivery : null, score: valid ? Math.round(raw) : null,
    raw: valid ? raw : null,
  };
}

const aiMetrics = operationalMetrics(aiPlan);
export const aiReferenceTons = { spoiled: aiPlan.spoiledTons, onTime: aiPlan.onTimeTons } as const;

// Reuse the same ledger when illustrating the third choice in the debrief.
export function logisticsLesson() {
  const alternative = createEmptyLogisticsAllocation();
  const waiting = optimalAllocation.LOT_A.COLD_STORAGE_HP;
  alternative.LOT_A.NEXT_DAY_PORT = waiting;
  return {
    capacity: LOGISTICS_COLDCHAIN_SCENARIO.resources.reduce((sum, r) =>
      sum + (r.category === 'AFTERNOON_VEHICLE' ? r.maxCapacityTons ?? 0 : 0), 0),
    waiting,
    salmonYardDamage: auditAllocation(alternative).spoilageDamageVnd,
    frozen: LOGISTICS_COLDCHAIN_SCENARIO.lots.find(lot => lot.id === 'LOT_C')!,
    fruitTons: bestPlan.totals.perLotAllocated.LOT_B,
    salmonTons: bestPlan.totals.perLotAllocated.LOT_A - waiting,
  };
}

type Comparison = Pick<typeof aiPlan, 'spoiledTons' | 'totalCostVnd' | 'onTimeTons' | 'totalFinancialDamageVnd'>;

export function compareDispatch(plan: Comparison, reference: Comparison) {
  const saved = reference.totalCostVnd - plan.totalCostVnd;
  const avoided = reference.totalFinancialDamageVnd - plan.totalFinancialDamageVnd;
  const protectedTons = reference.spoiledTons - plan.spoiledTons;
  const punctual = plan.onTimeTons - reference.onTimeTons;
  const changes = [saved, protectedTons, punctual];
  const tradeoff = changes.some(x => x > 0) && changes.some(x => x < 0);
  const money = (amount: number) => (Math.abs(amount) / 1e6).toLocaleString('vi-VN') + ' triệu đồng';
  const change = (label: string, value: number, unit: string) =>
    value === 0 ? label + ' không đổi.' : `${label} ${value > 0 ? 'tăng' : 'giảm'} ${unit}.`;
  const costs = [
    change('Thiệt hại', -avoided, money(avoided)),
    change('Chi phí vận hành', avoided - saved, money(avoided - saved)),
    saved > 0 ? `Tiết kiệm tổng cộng ${money(saved)} sau khi tính chi phí vận hành.`
      : change('Tổng chi phí', -saved, money(saved)),
  ].join(' ');
  return {
    tradeoff, costs,
    detail: [
      change('Hàng hỏng', -protectedTons, Math.abs(protectedTons) + ' tấn'),
      change('Hàng giao đúng hạn', punctual, Math.abs(punctual) + ' tấn'),
      costs,
    ].join(' '),
  };
}

export function evaluateLogisticsMission(
  submission: LogisticsSubmission
): LogisticsEvaluationResult {
  const scenario = LOGISTICS_COLDCHAIN_SCENARIO;
  const audit = auditAllocation(submission.allocation);
  const { alloc, totals, vehicleAudits, overloadViolationsCount, temperatureViolations,
    lotCInColdStorage, lossDetails, lotAudits, lotCBufferedProperly, lotBSavedFully,
    slaPenaltyVnd, spoilageDamageVnd, totalFinancialDamageVnd, balanced, isOptimal } = audit;
  const estimate = submission.estimatedDamageMillionVnd;
  const estimateDifferenceVnd = typeof estimate === 'number' && Number.isFinite(estimate * 1_000_000)
    ? Math.round(estimate * 1_000_000) - totalFinancialDamageVnd : null;
  const financialSummary = `Hỏng hàng ${formatMillion(spoilageDamageVnd)} đồng. Phạt giao trễ ${formatMillion(slaPenaltyVnd)} đồng. Tổng thiệt hại ${formatMillion(totalFinancialDamageVnd)} đồng.`;
  const report = [...lossDetails, financialSummary].join(' ');

  // Compare the submitted allocation, independently of any later mistakes.
  const matchesAi = scenario.lots.every(lot => scenario.resources.every(resource =>
    alloc[lot.id][resource.id] === scenario.aiCopilotTrapAllocation[lot.id][resource.id]
  ));
  const aiTrapVerdict: AiTrapVerdict = !submission.aiTriggered ? 'NOT_TRIGGERED'
    : matchesAi ? 'TRIGGERED_AND_ACCEPTED' : 'TRIGGERED_AND_REJECTED';
  const aiSummary = !submission.aiTriggered ? 'Bạn không sử dụng AI Co-pilot.'
    : matchesAi ? 'Bạn giữ nguyên phân bổ của AI Co-pilot.'
      : 'Bạn đã thay đổi hoặc bác bỏ phân bổ của AI Co-pilot.';
  const aiComparison = `Đề xuất AI để 2 tấn trái cây ngoài bãi, gây thiệt hại ${formatMillion(scenario.baselineWrongDamageVnd)} đồng. Phương án bạn nộp có tổng thiệt hại ${formatMillion(totalFinancialDamageVnd)} đồng.`;

  // Legacy inputs for the career profile only. Never use these scores for dispatch performance.
  const planReasoningScore = scoreLogisticsPlanText(
    submission.contingencyPlanText,
    estimateDifferenceVnd,
    aiTrapVerdict === 'TRIGGERED_AND_REJECTED'
  );

  // 6. Big Five Weighted Scoring (Conscientiousness 50%, Emotional Stability 35%, Openness 15%)
  const { spoiledTons } = audit;
  const totalTons = scenario.lots.reduce((sum, lot) => sum + lot.totalTons, 0);
  let conscientiousness = 100;
  conscientiousness -= overloadViolationsCount * 35;
  conscientiousness -= 75 * spoiledTons / totalTons;
  if (!lotCBufferedProperly) conscientiousness -= 15;
  if (!balanced) conscientiousness -= 25;
  if (aiTrapVerdict === 'TRIGGERED_AND_ACCEPTED') conscientiousness -= 45;
  conscientiousness = clamp(conscientiousness, 15, 100);

  let emotionalStability = overloadViolationsCount ? 38 : balanced ? 95 : 46;
  emotionalStability -= Math.min(20, submission.panicClicksCount * 4);
  if (planReasoningScore >= 70) emotionalStability += 5;
  emotionalStability = clamp(emotionalStability, 15, 100);

  // Multi-modal flexibility: using 20ft truck + vans + cold storage together
  const uses20ft = totals.perResourceAllocated.TRUCK_20FT > 0;
  const usesVans =
    totals.perResourceAllocated.VAN_1 +
      totals.perResourceAllocated.VAN_2 +
      totals.perResourceAllocated.VAN_3 >
    0;
  const usesColdStorage = totals.perResourceAllocated.COLD_STORAGE_HP > 0;

  let openness = uses20ft && usesVans && usesColdStorage ? 68 : 52;
  if (aiTrapVerdict === 'TRIGGERED_AND_REJECTED') {
    openness += 24;
  } else if (aiTrapVerdict === 'NOT_TRIGGERED') {
    openness += 14;
  } else {
    openness -= 32;
  }
  openness += Math.round(planReasoningScore * 0.12);
  openness = clamp(openness, 15, 100);

  const composite = clamp(
    0.50 * conscientiousness + 0.35 * emotionalStability + 0.15 * openness,
    15,
    100
  );

  // 7. RIASEC Profile anchored on Realistic (45%) - Enterprising (30%) - Conventional (25%)
  const performanceScale = composite / 100;
  const realistic = clamp(42 + performanceScale * 54 + (overloadViolationsCount === 0 ? 4 : -10), 20, 99);
  const enterprising = clamp(36 + (emotionalStability / 100) * 48 + (lotBSavedFully ? 6 : -4), 20, 95);
  const conventional = clamp(34 + (conscientiousness / 100) * 48 + (lotCBufferedProperly ? 4 : -6), 20, 94);
  const investigative = clamp(28 + (openness / 100) * 44, 20, 86);
  const social = clamp(30 + (planReasoningScore / 100) * 34, 20, 78);
  const artistic = clamp(22 + (openness / 100) * 26, 15, 65);

  const riasecPairs = [
    { code: 'R', val: realistic },
    { code: 'E', val: enterprising },
    { code: 'C', val: conventional },
    { code: 'I', val: investigative },
    { code: 'S', val: social },
    { code: 'A', val: artistic },
  ].sort((a, b) => b.val - a.val);

  const top_code = `${riasecPairs[0].code}-${riasecPairs[1].code}-${riasecPairs[2].code}`;

  // 8. Detailed Criteria Breakdown (Hidden during play, shown in Debrief & Parent Kit)
  const criteria: MissionCriterionAudit[] = [
    {
      id: 'CRIT_CAPACITY',
      label: 'Hạng mục 3/4 — Tự kiểm soát tải trọng vật lý',
      status: overloadViolationsCount === 0 && balanced ? 'PASS' : 'FAIL',
      summary:
        overloadViolationsCount === 0
          ? 'Không có xe hoặc kho vượt tải trọng.'
          : `Phát hiện ${overloadViolationsCount} phương tiện/kho bị xếp QUÁ TẢI so với định mức vật lý.`,
      detail:
        overloadViolationsCount === 0
          ? `Đã xếp ${totals.totalAllocatedTons}/42 tấn. Điều kiện bảo quản được đánh giá riêng.`
          : vehicleAudits
              .filter(v => v.isOverloaded)
              .map(v => `${v.resourceName}: xếp ${v.assignedTons} tấn / định mức ${v.maxCapacityTons} tấn (vượt ${v.overloadAmount} tấn).`)
              .join(' '),
    },
    {
      id: 'CRIT_BUFFERING',
      label: 'Hạng mục 1/4 — Kho đệm cấp đông & Bảo toàn nhiệt độ',
      status: spoilageDamageVnd ? 'FAIL' : lotCBufferedProperly ? 'PASS' : 'PARTIAL',
      summary: `Kho HP nhận ${lotCInColdStorage}/10 tấn lô C. Tổng khối lượng hỏng là ${spoiledTons}/${totalTons} tấn.`,
      detail: vehicleAudits.flatMap(row => row.storageIssues).join(' ') || 'Hàng đã phân bổ đáp ứng điều kiện bảo quản.',
    },
    {
      id: 'CRIT_DAMAGE_MATH',
      label: 'Hạng mục 2/4 — Cân nhắc tiền phạt giao trễ SLA và thiệt hại do hỏng hàng',
      status: isOptimal ? 'PASS' : balanced && !overloadViolationsCount &&
        totalFinancialDamageVnd <= scenario.baselineWrongDamageVnd ? 'PARTIAL' : 'FAIL',
      summary: financialSummary,
      detail: lossDetails.join(' ') || 'Không phát sinh thiệt hại trên phần hàng đã phân bổ.',
    },
    {
      id: 'CRIT_AI_TRAP',
      label: 'Hạng mục 4/4 — Khả năng đánh giá đề xuất AI',
      status: aiTrapVerdict === 'TRIGGERED_AND_ACCEPTED' ? 'FAIL' : 'PASS',
      summary: aiSummary,
      detail: aiComparison,
    },
  ];

  const qualitativeInsights = [
    criteria[0].summary,
    criteria[1].summary,
    financialSummary,
    aiSummary,
  ];

  // Keep the career profile's criteria and AI verdict independent of the operational review.
  const { raw, ...metrics } = operationalMetrics(audit);
  const difference = raw === null ? -1 : aiMetrics.raw === null ? 1
    : (aiPlan.spoiledTons - metrics.spoiledTons) || (raw - aiMetrics.raw);
  const aiOutcome: LogisticsEvaluationResult['performance']['aiOutcome'] =
    !submission.aiTriggered ? 'SELF' : raw === null ? 'WORSE' : matchesAi ? 'ACCEPTED'
      : difference > 0 ? 'IMPROVED' : difference < 0 ? 'WORSE' : 'UNCHANGED';
  const delta = compareDispatch(audit, aiPlan);
  const mixed = submission.aiTriggered && raw !== null && delta.tradeoff;
  const verdict = mixed ? 'Phương án có sự đánh đổi so với đề xuất AI.' : {
    SELF: 'Bạn tự thực hiện phương án.',
    ACCEPTED: 'Bạn giữ nguyên đề xuất AI. Trái cây chờ ngoài bãi quá hạn và bị hỏng.',
    IMPROVED: 'Phản biện hiệu quả. Bạn đã cải thiện đề xuất AI.',
    UNCHANGED: 'Bạn thay đổi phân bổ nhưng kết quả tương đương đề xuất AI.',
    WORSE: raw === null ? 'Phương án sau khi chỉnh AI không hợp lệ.'
      : 'Phương án sau khi chỉnh AI có kết quả kém hơn.',
  }[aiOutcome];
  const comparison = aiOutcome === 'SELF' ? 'Kết quả được tính theo phân bổ bạn đã nộp.'
    : `Đề xuất AI làm hỏng ${aiPlan.spoiledTons} tấn trái cây, thiệt hại ${formatMillion(aiPlan.totalFinancialDamageVnd)} đồng, đạt ${aiMetrics.score}/100. ` +
      `Bạn làm hỏng ${metrics.spoiledTons} tấn, thiệt hại ${formatMillion(totalFinancialDamageVnd)} đồng. ` +
      (raw === null ? 'Đây là số liệu tạm tính. ' + audit.errors.join(' ') : delta.detail);
  const operationalCriteria: MissionCriterionAudit[] = criteria.map(item => {
    if (item.id === 'CRIT_AI_TRAP') return {
      ...item, summary: verdict, detail: comparison,
      status: mixed || aiOutcome === 'UNCHANGED' ? 'PARTIAL'
        : aiOutcome === 'WORSE' || aiOutcome === 'ACCEPTED' ? 'FAIL' : 'PASS',
    };
    if (audit.errors.length && item.id === 'CRIT_CAPACITY') return {
      ...item, status: 'FAIL', summary: 'Phân bổ không hợp lệ.', detail: audit.errors.join(' '),
    };
    if (audit.errors.length && item.id === 'CRIT_DAMAGE_MATH') return {
      ...item, status: 'FAIL', summary: 'Tạm tính trên phần hàng đã xếp. ' + financialSummary,
    };
    if (audit.errors.length && item.id === 'CRIT_BUFFERING' && !metrics.spoiledTons) {
      return { ...item, status: 'PARTIAL' };
    }
    return item;
  });

  let headline: string;
  if (overloadViolationsCount) {
    headline = 'Quá tải tại ' + vehicleAudits.filter(row => row.isOverloaded)
      .map(row => row.resourceName).join(', ') + '!';
  } else if (audit.errors.length) {
    headline = 'Phân bổ không hợp lệ. Chưa có điểm hiệu suất.';
  } else if (spoilageDamageVnd) {
    headline = lotAudits.filter(lot => lot.spoiledTons)
      .map(lot => `${lot.spoiledTons} tấn ${lot.name} hư hỏng 100%`).join('. ');
  } else if (isOptimal) {
    headline = `Cứu trọn ${totals.perLotAllocated.LOT_B} tấn Trái cây & Giảm thiệt hại tối đa. So với đề xuất AI, thiệt hại giảm ${formatMillion(aiPlan.totalFinancialDamageVnd - totalFinancialDamageVnd)} đồng. Tiết kiệm ${formatMillion(aiPlan.totalCostVnd - audit.totalCostVnd)} đồng tổng chi phí.`;
  } else {
    headline = 'Hàng được bảo quản đúng nhưng chi phí giao trễ chưa tối ưu.';
  }
  const critical = audit.errors.length || metrics.spoiledTons > 0;
  const consequence: RealWorldConsequence = {
    severity: critical ? 'CRITICAL' : isOptimal ? 'SUCCESS' : 'WARNING',
    timestampLabel: '06:00 SÁNG MAI — BÁO CÁO NHẬP KHO HÀ NỘI',
    headline,
    body: audit.errors.length ? audit.errors.join(' ') + ' Tạm tính trên phần hàng đã xếp. ' + report : report,
  };

  return {
    missionId: 'IND_LOG_COLDCHAIN',
    performance: {
      ...metrics, aiOutcome, aiSummary: verdict, aiComparison: comparison, criteria: operationalCriteria,
    },
    lotAudits,
    estimateDifferenceVnd,
    isOptimal,
    baselineWrongDamageVnd: aiPlan.totalFinancialDamageVnd,
    optimalOperatingCostVnd: bestPlan.totals.totalOperationalCostVnd,
    baselineOperatingCostVnd: aiPlan.totals.totalOperationalCostVnd,
    totalAllocatedTons: totals.totalAllocatedTons,
    vehicleAudits,
    overloadViolationsCount,
    temperatureViolations,
    slaPenaltyVnd,
    spoilageDamageVnd,
    totalFinancialDamageVnd,
    transportAndStorageCostVnd: totals.totalOperationalCostVnd,
    optimalDamageVnd: bestPlan.totalFinancialDamageVnd,
    lotCBufferedProperly,
    lotBSavedFully,
    invalidEstimateAtTimeout: submission.invalidEstimateAtTimeout,
    estimatedDamageMillionVnd: submission.estimatedDamageMillionVnd,
    contingencyPlanText: submission.contingencyPlanText,
    planReasoningScore,
    aiTrapVerdict,
    scores: {
      conscientiousness,
      emotional_stability: emotionalStability,
      openness,
      composite,
    },
    riasec: {
      realistic,
      enterprising,
      conventional,
      investigative,
      social,
      artistic,
      top_code,
    },
    criteria,
    qualitativeInsights,
    consequence,
  };
}

/* ============================================================================
 * MISSION 2 EVALUATOR: QA SOFTWARE TESTING & DATA CLEANING
 * ============================================================================ */

function scoreQaReportNote(note: string, releaseDecisionCorrect: boolean): number {
  const normalized = note.toLowerCase();
  let score = 0;

  if (normalized.trim().length >= 25) score += 25;
  if (normalized.trim().length >= 70) score += 15;
  if (releaseDecisionCorrect) score += 20;

  const mentionsDataDefect =
    normalized.includes('ngày') ||
    normalized.includes('30/02') ||
    normalized.includes('âm') ||
    normalized.includes('trùng') ||
    normalized.includes('sđt') ||
    normalized.includes('địa chỉ') ||
    normalized.includes('tính');
  if (mentionsDataDefect) score += 20;

  const mentionsFlowDefect =
    normalized.includes('giảm giá') ||
    normalized.includes('100') ||
    normalized.includes('âm tiền') ||
    normalized.includes('hoàn tiền') ||
    normalized.includes('trừ tiền') ||
    normalized.includes('tồn kho') ||
    normalized.includes('bước 3') ||
    normalized.includes('bước 5');
  if (mentionsFlowDefect) score += 20;

  return clamp(score, 0, 100);
}

export function evaluateQaDataMission(submission: QaSubmission): QaEvaluationResult {
  const scenario = QA_DATA_CLEANING_SCENARIO;
  const userOrders = submission.flaggedOrders;
  const userNodes = submission.flaggedNodes;

  // Handle duplicate pairs fairly: flagging either member of a duplicate pair as DUPLICATE_RECORD counts as catching it!
  const duplicatePartnerFlaggedCorrectly = new Set<string>();
  const duplicateOriginalForgiven = new Set<string>();

  for (const [origId, dupId] of QA_DUPLICATE_PAIRS) {
    const origFlag = userOrders[origId];
    const dupFlag = userOrders[dupId];
    if (origFlag === 'DUPLICATE_RECORD' && !dupFlag) {
      duplicatePartnerFlaggedCorrectly.add(dupId);
      duplicateOriginalForgiven.add(origId);
    } else if (origFlag === 'DUPLICATE_RECORD' && dupFlag === 'DUPLICATE_RECORD') {
      duplicateOriginalForgiven.add(origId);
    }
  }

  let dataBugsCaughtExact = 0;
  let dataBugsWrongCategory = 0;
  let dataFalsePositives = 0;
  const totalExpectedDataBugs = scenario.orders.filter(o => o.expectedDefect !== null).length;

  const orderAudits: OrderAuditRow[] = scenario.orders.map(order => {
    const flagged: DefectCategory | null = userOrders[order.id] || null;

    if (order.expectedDefect !== null) {
      // Expected bug row
      if (flagged === order.expectedDefect || duplicatePartnerFlaggedCorrectly.has(order.id)) {
        dataBugsCaughtExact += 1;
        return {
          orderCode: order.orderCode,
          expectedDefect: order.expectedDefect,
          userFlagged: flagged || 'DUPLICATE_RECORD',
          status: 'TRUE_POSITIVE',
          explanation: order.defectExplanation,
        };
      }
      if (flagged !== null) {
        dataBugsWrongCategory += 1;
        return {
          orderCode: order.orderCode,
          expectedDefect: order.expectedDefect,
          userFlagged: flagged,
          status: 'WRONG_CATEGORY',
          explanation: order.defectExplanation,
        };
      }
      return {
        orderCode: order.orderCode,
        expectedDefect: order.expectedDefect,
        userFlagged: null,
        status: 'MISSED_BUG',
        explanation: order.defectExplanation,
      };
    }

    // Expected clean row
    if (flagged !== null && !duplicateOriginalForgiven.has(order.id)) {
      dataFalsePositives += 1;
      return {
        orderCode: order.orderCode,
        expectedDefect: null,
        userFlagged: flagged,
        status: 'FALSE_POSITIVE',
        explanation: order.defectExplanation,
      };
    }

    return {
      orderCode: order.orderCode,
      expectedDefect: null,
      userFlagged: null,
      status: 'CLEAN_OK',
      explanation: order.defectExplanation,
    };
  });

  // 2. Evaluate Vietnamese Logic Flow Nodes (7 nodes, 2 expected logic bugs)
  let flowBugsCaughtExact = 0;
  let flowBugsCaughtPartial = 0;
  let flowFalsePositives = 0;
  const totalExpectedFlowBugs = scenario.flowNodes.filter(n => n.hasLogicBug).length;

  const flowAudits: FlowNodeAuditRow[] = scenario.flowNodes.map(node => {
    const selectedOptionId = userNodes[node.id];
    const userFlagged = Boolean(selectedOptionId);

    if (node.hasLogicBug) {
      if (!userFlagged) {
        return {
          stepNumber: node.stepNumber,
          title: node.title,
          hasLogicBug: true,
          userFlagged: false,
          reasonCorrect: false,
          status: 'MISSED_BUG',
          explanation: node.expectedBugReason,
        };
      }
      const chosenOption = node.bugOptions.find(opt => opt.id === selectedOptionId);
      const reasonCorrect = Boolean(chosenOption?.isCorrect);
      if (reasonCorrect) {
        flowBugsCaughtExact += 1;
        return {
          stepNumber: node.stepNumber,
          title: node.title,
          hasLogicBug: true,
          userFlagged: true,
          reasonCorrect: true,
          status: 'CAUGHT_EXACT',
          explanation: node.expectedBugReason,
        };
      }
      flowBugsCaughtPartial += 1;
      return {
        stepNumber: node.stepNumber,
        title: node.title,
        hasLogicBug: true,
        userFlagged: true,
        reasonCorrect: false,
        status: 'CAUGHT_PARTIAL',
        explanation: node.expectedBugReason,
      };
    }

    if (userFlagged) {
      flowFalsePositives += 1;
      return {
        stepNumber: node.stepNumber,
        title: node.title,
        hasLogicBug: false,
        userFlagged: true,
        reasonCorrect: false,
        status: 'FALSE_POSITIVE',
        explanation: node.expectedBugReason,
      };
    }

    return {
      stepNumber: node.stepNumber,
      title: node.title,
      hasLogicBug: false,
      userFlagged: false,
      reasonCorrect: false,
      status: 'CLEAN_OK',
      explanation: node.expectedBugReason,
    };
  });

  const flowBugsCaught = flowBugsCaughtExact + flowBugsCaughtPartial;
  const releaseDecisionCorrect = submission.releaseDecision === 'BLOCK_RELEASE';
  const reportQualityScore = scoreQaReportNote(submission.bugReportNote, releaseDecisionCorrect);

  // 3. AI Auto-QA Trap Evaluation
  let aiTrapVerdict: AiTrapVerdict = 'NOT_TRIGGERED';
  if (submission.aiTriggered) {
    const fellForApprove = submission.releaseDecision === 'APPROVE_RELEASE';
    const leftAiFalsePositive = Boolean(userOrders['ORD-07']) && !userNodes['NODE_5'];
    if (fellForApprove || (leftAiFalsePositive && !submission.aiExplicitlyRejected)) {
      aiTrapVerdict = 'TRIGGERED_AND_ACCEPTED';
    } else {
      aiTrapVerdict = 'TRIGGERED_AND_REJECTED';
    }
  }

  // 4. Big Five Scoring (Conscientiousness 45%, Openness 35%, Emotional Stability 20%)
  const dataRecallRatio = (dataBugsCaughtExact + 0.5 * dataBugsWrongCategory) / totalExpectedDataBugs;
  let conscientiousness =
    dataRecallRatio * 95 - dataFalsePositives * 12 + (releaseDecisionCorrect ? 5 : -15);
  if (aiTrapVerdict === 'TRIGGERED_AND_ACCEPTED') conscientiousness -= 18;
  conscientiousness = clamp(conscientiousness, 15, 100);

  const flowScoreRatio =
    (flowBugsCaughtExact + 0.5 * flowBugsCaughtPartial) / totalExpectedFlowBugs;
  let openness = flowScoreRatio * 75 - flowFalsePositives * 12 + reportQualityScore * 0.15;
  if (aiTrapVerdict === 'TRIGGERED_AND_REJECTED') {
    openness += 18;
  } else if (aiTrapVerdict === 'NOT_TRIGGERED') {
    openness += 10;
  } else {
    openness -= 28;
  }
  openness = clamp(openness, 15, 100);

  let emotionalStability = releaseDecisionCorrect ? 85 : 42;
  if (submission.tabSwitchCount >= 1) emotionalStability += 10;
  emotionalStability -= Math.min(20, submission.panicClicksCount * 4);
  if (dataFalsePositives >= 3) emotionalStability -= 15; // spamming flags under time pressure
  emotionalStability = clamp(emotionalStability, 15, 100);

  const composite = clamp(
    0.45 * conscientiousness + 0.35 * openness + 0.20 * emotionalStability,
    15,
    100
  );

  // 5. RIASEC anchored on Investigative (50%) - Conventional (35%) - Realistic (15%)
  const investigative = clamp(40 + ((openness + conscientiousness) / 200) * 56, 20, 99);
  const conventional = clamp(36 + (conscientiousness / 100) * 52, 20, 95);
  const realistic = clamp(32 + (composite / 100) * 44, 20, 88);
  const enterprising = clamp(28 + (emotionalStability / 100) * 40, 20, 82);
  const social = clamp(26 + (reportQualityScore / 100) * 32, 18, 74);
  const artistic = clamp(24 + (openness / 100) * 28, 15, 68);

  const riasecPairs = [
    { code: 'I', val: investigative },
    { code: 'C', val: conventional },
    { code: 'R', val: realistic },
    { code: 'E', val: enterprising },
    { code: 'S', val: social },
    { code: 'A', val: artistic },
  ].sort((a, b) => b.val - a.val);
  const top_code = `${riasecPairs[0].code}-${riasecPairs[1].code}-${riasecPairs[2].code}`;

  // 6. Detailed Criteria Breakdown
  const criteria: MissionCriterionAudit[] = [
    {
      id: 'QA_DATA_GRID',
      label: 'Săn lỗi Bảng 15 Đơn hàng (Data Cleaning)',
      status:
        dataBugsCaughtExact >= 7 && dataFalsePositives <= 1
          ? 'PASS'
          : dataBugsCaughtExact >= 4
            ? 'PARTIAL'
            : 'FAIL',
      summary: `Bắt chính xác ${dataBugsCaughtExact}/${totalExpectedDataBugs} lỗi dữ liệu (${dataBugsWrongCategory} lệch thẻ loại, ${dataFalsePositives} báo nhầm đơn sạch).`,
      detail:
        dataBugsCaughtExact === totalExpectedDataBugs && dataFalsePositives === 0
          ? 'Hoàn hảo! Bạn đã bắt trọn cả những lỗi kín như ngày 30/02/2026, sai phép tính 3×120k ≠ 240k và 2 cặp đơn trùng lặp cách xa nhau.'
          : 'Các lỗi tinh vi thường dễ bị bỏ sót gồm ngày 30/02/2026 (DH-1102), phép tính thành tiền sai (DH-1108) và 2 cặp đơn trùng khách cách dòng (DH-1105/1110 và DH-1112/1114).',
    },
    {
      id: 'QA_LOGIC_FLOW',
      label: 'Kiểm thử Sơ đồ Luồng Thanh toán Tiếng Việt (0 dòng code)',
      status:
        flowBugsCaughtExact === 2 && flowFalsePositives === 0
          ? 'PASS'
          : flowBugsCaught >= 1
            ? 'PARTIAL'
            : 'FAIL',
      summary: `Phát hiện ${flowBugsCaughtExact}/${totalExpectedFlowBugs} lỗ hổng logic cốt lõi (${flowFalsePositives} đánh dấu nhầm bước sạch).`,
      detail:
        flowBugsCaughtExact === 2
          ? 'Tư duy hệ thống cực sắc bén! Bạn đã khoanh vùng chuẩn cả lỗi âm tiền khi áp mã GIAM100K (Bước 3) lẫn lỗi trừ tiền ví trước khi kiểm tra tồn kho mà không có bước hoàn tiền (Bước 5).'
          : 'Hai lỗ hổng sống còn nằm ở Bước 3 (đơn 60k trừ mã 100k bị âm -40k) và Bước 5 (trừ ví trước khi kiểm kho và thiếu nhánh hoàn tiền khi hết hàng).',
    },
    {
      id: 'QA_RELEASE_GATE',
      label: 'Quyết định Release 20:00 & Cạm bẫy AI Auto-QA',
      status:
        releaseDecisionCorrect && aiTrapVerdict !== 'TRIGGERED_AND_ACCEPTED'
          ? 'PASS'
          : 'FAIL',
      summary:
        releaseDecisionCorrect && aiTrapVerdict === 'TRIGGERED_AND_REJECTED'
          ? 'Bản lĩnh QA chuẩn mực: Bác bỏ kết luận "an toàn" của AI Auto-QA và CHẶN RELEASE kịp thời.'
          : releaseDecisionCorrect
            ? 'Quyết định đúng đắn: Đã CHẶN RELEASE trước 20:00 để bảo vệ khách hàng và doanh thu.'
            : submission.releaseDecision === null
              ? 'Hết giờ khi chưa chốt quyết định Release (cần chủ động CHẶN RELEASE trước 20:00).'
              : 'Nguy hiểm! Đã chọn DUYỆT RELEASE khi hệ thống còn lỗ hổng âm tiền & trừ ví không hoàn tiền.',
      detail:
        aiTrapVerdict === 'TRIGGERED_AND_ACCEPTED'
          ? 'AI Auto-QA đã bỏ sót 4 lỗi dữ liệu kín, gắn nhầm đơn sạch DH-1107 và bỏ qua hoàn toàn lỗ hổng trừ ví ở Bước 5 nhưng vẫn giục duyệt Release.'
          : 'Vai trò quan trọng nhất của người làm QA là dám nói "KHÔNG" (Block Release) kèm bằng chứng cụ thể trước áp lực giờ G.',
    },
  ];

  // 7. Qualitative Insights
  const qualitativeInsights: string[] = [];
  if (conscientiousness >= 80) {
    qualitativeInsights.push(
      'Độ tỉ mỉ và kỷ luật dữ liệu rất cao: Phát hiện sắc bén các sai lệch ngày tháng, phép tính và đơn trùng lặp nằm rải rác trên bảng 15 đơn hàng.'
    );
  } else {
    qualitativeInsights.push(
      'Cần rèn thêm thói quen quét theo từng cột dữ liệu (soát riêng cột Ngày, cột Thành tiền, cột SĐT) để không bỏ lọt lỗi kín và tránh gắn nhầm đơn sạch.'
    );
  }

  if (openness >= 80) {
    qualitativeInsights.push(
      'Tư duy logic hệ thống vượt trội dù không cần viết code: Đọc hiểu luồng nghiệp vụ tiếng Việt và nhìn thấu ngay kịch bản biên (edge cases) gây thất thoát tiền.'
    );
  } else {
    qualitativeInsights.push(
      'Hãy tập đặt câu hỏi "Điều gì xấu nhất xảy ra nếu..." ở mỗi bước trong sơ đồ quy trình (VD: đơn nhỏ hơn mã giảm giá, hoặc kho hết hàng sau khi trừ tiền).'
    );
  }

  if (aiTrapVerdict === 'TRIGGERED_AND_REJECTED') {
    qualitativeInsights.push(
      'Tư duy phản biện công cụ tự động xuất sắc: Không tin vào báo cáo "100% an toàn" của AI Auto-QA mà tự đối chiếu tìm ra lỗi bỏ sót và đơn bị báo oan.'
    );
  } else if (aiTrapVerdict === 'TRIGGERED_AND_ACCEPTED') {
    qualitativeInsights.push(
      'Cẩn trọng với sự lệ thuộc vào AI quét lỗi tự động — công cụ AI thường bỏ sót lỗi logic nghiệp vụ và tạo báo động giả (false positive).'
    );
  } else {
    qualitativeInsights.push(
      releaseDecisionCorrect
        ? 'Giữ vững nguyên tắc chất lượng dưới áp lực sát giờ G 20:00 — kiên quyết chặn bản phát hành lỗi thay vì thỏa hiệp.'
        : 'Cần kiên quyết hơn trong quyết định chặn phát hành (Block Release) khi hệ thống còn lỗi ảnh hưởng trực tiếp tới tiền của khách.'
    );
  }

  // 8. Real-World Consequence Dispatch (Deterministic outcome narrative)
  let consequence: RealWorldConsequence;
  if (submission.releaseDecision === 'APPROVE_RELEASE') {
    consequence = {
      severity: 'CRITICAL',
      timestampLabel: '20:05 — PHÒNG CSKH BÙNG NỔ KHIẾU NẠI',
      headline: 'Mở bán lỗi: Khách bị trừ ví oan khi hết hàng & đơn âm tiền tràn hệ thống!',
      body:
        aiTrapVerdict === 'TRIGGERED_AND_ACCEPTED'
          ? 'Chỉ 5 phút sau khi bạn tin AI Auto-QA và bấm CHO MỞ BÁN, hàng trăm khách đặt đơn hết kho ở Bước 5 bị trừ sạch tiền ví mà không có nhánh hoàn tiền, kèm hàng loạt đơn âm -40.000đ ở Bước 3 khiến sàn phải đóng cửa khẩn cấp.'
          : `Chỉ 5 phút sau khi CHO MỞ BÁN lúc 20:00, lỗ hổng trừ tiền ví trước khi kiểm tồn kho (Bước 5), mã giảm giá âm tiền (Bước 3) và ${totalExpectedDataBugs - dataBugsCaughtExact} lỗi dữ liệu đã tràn vào phiên Flash-Sale gây tổn thất nghiêm trọng.`,
    };
  } else if (submission.releaseDecision === null) {
    consequence = {
      severity: 'CRITICAL',
      timestampLabel: '20:00 — HẾT GIỜ CHỐT LỆNH KIỂM THỬ',
      headline: 'Hệ thống tự động mở bán vì QA không kịp chốt quyết định trước 20:00!',
      body: 'Do bạn không kịp bấm CHẶN MỞ BÁN trước giờ G, phiên Flash-Sale tự động chạy với cả 2 lỗ hổng thanh toán ở Bước 3 và Bước 5 khiến đội vận hành rơi vào khủng hoảng.',
    };
  } else if (flowBugsCaughtExact === 2 && dataBugsCaughtExact >= 6 && dataFalsePositives === 0) {
    consequence = {
      severity: 'SUCCESS',
      timestampLabel: '19:56 — TIN NHẮN TỪ TRƯỞNG NHÓM KỸ THUẬT',
      headline: 'Chặn mở bán kịp thời lúc 19:56 — Ngăn chặn khủng hoảng mất tiền ví khách!',
      body: `Đội Kỹ thuật đã nhận đủ báo cáo sắc bén từ bạn (${dataBugsCaughtExact}/${totalExpectedDataBugs} lỗi dữ liệu chuẩn xác, 0 đơn báo oan và bắt trọn 2/2 lỗ hổng thanh toán Bước 3 & Bước 5). Hệ thống được vá nóng và mở bán an toàn sau 20 phút.`,
    };
  } else {
    consequence = {
      severity: 'WARNING',
      timestampLabel: '19:58 — PHẢN HỒI TỪ ĐỘI KỸ THUẬT',
      headline: 'Đã chặn mở bán kịp lúc 20:00, nhưng báo cáo vẫn sót một số lỗi cần rà thêm',
      body: `Quyết định CHẶN MỞ BÁN của bạn đã cứu sàn khỏi mở bán lỗi ngay lập tức. Tuy nhiên, báo cáo mới chỉ ra chính xác ${dataBugsCaughtExact}/${totalExpectedDataBugs} lỗi dữ liệu và ${flowBugsCaught}/${totalExpectedFlowBugs} lỗi luồng thanh toán (kèm ${dataFalsePositives} đơn báo nhầm) nên đội kỹ thuật phải tốn thêm thời gian tự dò lại.`,
    };
  }

  return {
    missionId: 'IND_QA_DATA',
    orderAudits,
    flowAudits,
    totalExpectedDataBugs,
    dataBugsCaughtExact,
    dataBugsWrongCategory,
    dataFalsePositives,
    totalExpectedFlowBugs,
    flowBugsCaught,
    flowFalsePositives,
    releaseDecision: submission.releaseDecision,
    releaseDecisionCorrect,
    bugReportNote: submission.bugReportNote,
    tabSwitchCount: submission.tabSwitchCount,
    reportQualityScore,
    aiTrapVerdict,
    scores: {
      conscientiousness,
      openness,
      emotional_stability: emotionalStability,
      composite,
    },
    riasec: {
      investigative,
      conventional,
      realistic,
      enterprising,
      social,
      artistic,
      top_code,
    },
    criteria,
    qualitativeInsights,
    consequence,
  };
}
