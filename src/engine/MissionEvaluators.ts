import {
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

// Keep each vehicle's complete load together. Only display labels and IDs are excluded.
function dispatchKey(matrix: LogisticsAllocationMatrix) {
  const { lots, resources } = LOGISTICS_COLDCHAIN_SCENARIO;
  return JSON.stringify(resources.map(r => JSON.stringify([
    r.category, r.maxCapacityTons, r.tempRangeLabel, r.departureTime, r.arrivalTime,
    r.fixedCostVnd, r.costPerTonVnd,
    lots.map(lot => [lot.id, violatesTemperature(lot, r), matrix[lot.id][r.id]]),
  ])).sort());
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
      const expired = resource.id === 'NEXT_DAY_PORT' && lot.shelfLifeHours !== undefined && lot.shelfLifeHours < scenario.stagingHours;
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
      lossDetails.push(`${lot.name} lưu kho ở −18°C còn nguyên chất lượng. Phạt giao trễ ${lateTons} tấn × ${lot.nextDayDelayHours} giờ × ${formatMillion(lot.slaPenaltyPerTonPerHourVnd)} đồng = ${formatMillion(penaltyVnd)} đồng.`);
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

// Reuse the same ledger when illustrating the third choice in the debrief.
export function logisticsLesson() {
  const alternative = createEmptyLogisticsAllocation();
  const waiting = optimalAllocation.LOT_A.COLD_STORAGE_HP;
  alternative.LOT_A.NEXT_DAY_PORT = waiting;
  return {
    capacity: LOGISTICS_COLDCHAIN_SCENARIO.resources.reduce((sum, r) =>
      sum + (r.category === 'AFTERNOON_VEHICLE' ? r.maxCapacityTons ?? 0 : 0), 0),
    waiting,
    butterYardDamage: auditAllocation(alternative).spoilageDamageVnd,
    frozen: LOGISTICS_COLDCHAIN_SCENARIO.lots.find(lot => lot.id === 'LOT_C')!,
    fruitTons: bestPlan.totals.perLotAllocated.LOT_B,
    butterTons: bestPlan.totals.perLotAllocated.LOT_A - waiting,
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

  const { spoiledTons } = audit;
  const totalTons = scenario.lots.reduce((sum, lot) => sum + lot.totalTons, 0);
  const { raw, ...metrics } = operationalMetrics(audit);
  const delta = compareDispatch(audit, aiPlan);
  const gain = aiPlan.totalCostVnd - audit.totalCostVnd ||
    aiPlan.spoiledTons - spoiledTons || audit.onTimeTons - aiPlan.onTimeTons;
  const aiOutcome = raw === null ? 'INSUFFICIENT'
    : dispatchKey(alloc) === dispatchKey(scenario.aiCopilotTrapAllocation) ? 'EQUIVALENT'
    : delta.tradeoff ? 'TRADEOFF'
    : gain > 0 ? 'IMPROVED' : gain < 0 ? 'WORSE' : 'DIFFERENT';
  const verdict = {
    INSUFFICIENT: 'Bài chưa hợp lệ nên chưa thể so sánh hiệu quả với phương án tham khảo.',
    EQUIVALENT: `Phân bổ tương đương phương án tham khảo. ${spoiledTons} tấn trái cây bị hỏng.`,
    IMPROVED: 'Phương án của bạn cải thiện kết quả so với phương án tham khảo.',
    TRADEOFF: 'Phương án khác và có sự đánh đổi so với phương án tham khảo.',
    DIFFERENT: 'Phân bổ khác nhưng tổng chi phí, lượng hỏng và giao đúng hạn bằng phương án tham khảo.',
    WORSE: 'Phương án khác và kém hiệu quả hơn phương án tham khảo.',
  }[aiOutcome];
  const comparison = `Phương án tham khảo làm hỏng ${aiPlan.spoiledTons} tấn trái cây, thiệt hại ${formatMillion(aiPlan.totalFinancialDamageVnd)} đồng, đạt ${aiMetrics.score}/100. ` +
    `Bạn làm hỏng ${spoiledTons} tấn, thiệt hại ${formatMillion(totalFinancialDamageVnd)} đồng. ` +
    (raw === null ? 'Đây là số liệu tạm tính. ' + audit.errors.join(' ') : delta.detail);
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
      label: 'Hạng mục 4/4 — Đối chiếu phương án tham khảo',
      status: aiOutcome === 'IMPROVED' ? 'PASS' : aiOutcome === 'WORSE' ? 'FAIL' : 'PARTIAL',
      summary: verdict,
      detail: comparison,
    },
  ];

  const operationalCriteria: MissionCriterionAudit[] = criteria.map(item => {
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
    headline = `Bạn đã giảm ${formatMillion(aiPlan.totalFinancialDamageVnd - totalFinancialDamageVnd)} đồng thiệt hại và tiết kiệm tổng cộng ${formatMillion(aiPlan.totalCostVnd - audit.totalCostVnd)} đồng sau khi tính chi phí vận hành so với phương án tham khảo.`;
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
    hintCount: submission.hintCount,
    aiViewed: submission.aiTriggered,
    consequence,
  };
}

/* ============================================================================
 * MISSION 2 EVALUATOR: QA SOFTWARE TESTING & DATA CLEANING
 * ============================================================================ */

// Weighted recall minus false alarm rate on clean records.
export function detectionScore(exact: number, partial: number, falseAlarms: number, bugs: number, clean: number) {
  if (bugs <= 0) return 0;
  return clamp(100 * ((exact + partial / 2) / bugs - falseAlarms / Math.max(1, clean)));
}

export function qaTotal(data: number, flow: number, correct: boolean, supported: boolean) {
  const decision = correct ? 10 : 0;
  const support = correct && supported ? 10 : 0;
  return { decision, support, score: clamp(0.45 * data + 0.35 * flow + decision + support) };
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
  const releaseDecisionCorrect = submission.releaseDecision === scenario.expectedDecision;
  const critical = flowAudits.filter((_, i) => scenario.criticalNodes.includes(scenario.flowNodes[i].id));
  const data = detectionScore(dataBugsCaughtExact, dataBugsWrongCategory, dataFalsePositives,
    totalExpectedDataBugs, scenario.orders.length - totalExpectedDataBugs);
  const flow = detectionScore(flowBugsCaughtExact, flowBugsCaughtPartial, flowFalsePositives,
    totalExpectedFlowBugs, scenario.flowNodes.length - totalExpectedFlowBugs);
  const supported = scenario.expectedDecision === 'BLOCK_RELEASE'
    ? critical.some(row => row.reasonCorrect)
    : critical.length === 0 && data === 100 && flow === 100;
  const points = qaTotal(data, flow, releaseDecisionCorrect, supported);
  const score = submission.releaseDecision === null ? null : points.score;
  const criteria: MissionCriterionAudit[] = [
    {
      id: 'QA_DATA_GRID',
      label: 'Săn lỗi Bảng 15 Đơn hàng (Data Cleaning)',
      status:
        data === 100
          ? 'PASS'
          : data > 0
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
        flow === 100
          ? 'PASS'
          : flow > 0
            ? 'PARTIAL'
            : 'FAIL',
      summary: `Phát hiện ${flowBugsCaughtExact}/${totalExpectedFlowBugs} lỗ hổng logic cốt lõi (${flowFalsePositives} đánh dấu nhầm bước sạch).`,
      detail:
        flowBugsCaughtExact === 2
          ? 'Bạn đã khoanh vùng đúng cả lỗi âm tiền khi áp mã GIAM100K (Bước 3) lẫn lỗi trừ tiền ví trước khi kiểm tra tồn kho mà không có bước hoàn tiền (Bước 5).'
          : 'Hai lỗ hổng sống còn nằm ở Bước 3 (đơn 60k trừ mã 100k bị âm -40k) và Bước 5 (trừ ví trước khi kiểm kho và thiếu nhánh hoàn tiền khi hết hàng).',
    },
    {
      id: 'QA_RELEASE_GATE',
      label: 'Quyết định phát hành',
      status: releaseDecisionCorrect ? supported ? 'PASS' : 'PARTIAL' : 'FAIL',
      summary: releaseDecisionCorrect ? 'Đã chặn phát hành đúng lúc.' : submission.releaseDecision === null ? 'Chưa quyết định.' : 'Đã duyệt khi còn lỗi thanh toán.',
      detail: submission.releaseDecision === null ? 'Chưa có quyết định để đối chiếu với bằng chứng.'
        : supported ? releaseDecisionCorrect ? 'Bạn đã nêu đúng nguyên nhân của lỗi thanh toán nghiêm trọng.'
          : 'Bạn đã tìm đúng lỗi nghiêm trọng nhưng vẫn duyệt. Khách có thể bị trừ tiền sai.'
        : 'Hãy kiểm tra giá sau giảm và đường hoàn tiền khi hết hàng trước khi quyết định.',
    },
  ];

  // 8. Real-World Consequence Dispatch (Deterministic outcome narrative)
  let consequence: RealWorldConsequence;
  if (submission.releaseDecision === 'APPROVE_RELEASE') {
    consequence = {
      severity: 'CRITICAL',
      timestampLabel: '20:05 — PHÒNG CSKH BÙNG NỔ KHIẾU NẠI',
      headline: 'Mở bán lỗi: Khách bị trừ ví oan khi hết hàng & đơn âm tiền tràn hệ thống!',
      body:
          `Chỉ 5 phút sau khi CHO MỞ BÁN lúc 20:00, lỗ hổng trừ tiền ví trước khi kiểm tồn kho (Bước 5), mã giảm giá âm tiền (Bước 3) đã gây thiệt hại trong phiên Flash-Sale. Còn ${totalExpectedDataBugs - dataBugsCaughtExact} lỗi dữ liệu chưa phân loại đúng.`,
    };
  } else if (submission.releaseDecision === null) {
    consequence = {
      severity: 'CRITICAL',
      timestampLabel: '20:00 — HẾT GIỜ CHỐT LỆNH KIỂM THỬ',
      headline: 'Hệ thống tự động mở bán vì QA không kịp chốt quyết định trước 20:00!',
      body: 'Do bạn không kịp bấm CHẶN MỞ BÁN trước giờ G, phiên Flash-Sale tự động chạy với cả 2 lỗ hổng thanh toán ở Bước 3 và Bước 5 khiến đội vận hành rơi vào khủng hoảng.',
    };
  } else if (flow === 100 && data === 100) {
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
      headline: 'Đã chặn mở bán kịp lúc 20:00, hãy rà lại các mục chưa chính xác',
      body: `Quyết định CHẶN MỞ BÁN của bạn đã cứu sàn khỏi mở bán lỗi ngay lập tức. Tuy nhiên, báo cáo mới chỉ ra chính xác ${dataBugsCaughtExact}/${totalExpectedDataBugs} lỗi dữ liệu và ${flowBugsCaughtExact}/${totalExpectedFlowBugs} nguyên nhân lỗi thanh toán (báo nhầm ${dataFalsePositives} đơn và ${flowFalsePositives} bước) nên đội kỹ thuật phải tốn thêm thời gian tự dò lại.`,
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
    flowOpened: submission.flowOpened,
    tabSwitchCount: submission.tabSwitchCount,
    hintCount: submission.hintCount,
    aiViewed: submission.aiTriggered,
    performance: { ...points, score, data, flow, critical, criteria },
    consequence,
  };
}
