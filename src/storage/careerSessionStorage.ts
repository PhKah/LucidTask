import { IndustryRegistry } from '../registry';
import { questions, ScoringEngine } from '../engine/ScoringEngine';
import { QA_DUPLICATE_PAIRS } from '../registry/qa_data_cleaning/scenario';
import { detectionScore, evaluateLogisticsMission, evaluateQaDataMission, qaTotal } from '../engine/MissionEvaluators';
import type { LogisticsSubmission, MissionId, QaSubmission } from '../types/mission';
import type { Answers, CompetencyProfile, ProgramMatchResult } from '../types/state';

export const sessionKey = 'lucidtask.careerSession.v1';

export function makeRecord(sub: LogisticsSubmission | QaSubmission, score: number, answers: Answers = {}) {
  const common = { scoringVersion: 2, score, answers, aiTriggered: sub.aiTriggered, hintCount: sub.hintCount };
  if ('allocation' in sub) return {
    ...common, missionId: 'IND_LOG_COLDCHAIN' as const, allocation: sub.allocation,
    estimatedDamageMillionVnd: sub.estimatedDamageMillionVnd,
    invalidEstimateAtTimeout: sub.invalidEstimateAtTimeout === true,
  };
  return {
    ...common, missionId: 'IND_QA_DATA' as const, flaggedOrders: sub.flaggedOrders,
    flaggedNodes: sub.flaggedNodes, releaseDecision: sub.releaseDecision, flowOpened: sub.flowOpened ?? true,
  };
}

export interface CareerSession {
  records: Partial<Record<MissionId, ReturnType<typeof makeRecord>>>;
  profile: CompetencyProfile | null;
  matched: ProgramMatchResult[];
  selectedProgramId: string | null;
  isRevealed: boolean;
}

export function emptySession(): CareerSession {
  return { records: {}, profile: null, matched: [], selectedProgramId: null, isRevealed: false };
}

function dictionary(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

// Re-evaluate the evidence. The saved score is only a consistency check.
function replay(id: MissionId, row: unknown) {
  if (!dictionary(row) || row.missionId !== id || typeof row.aiTriggered !== 'boolean' ||
      typeof row.score !== 'number' || !Number.isFinite(row.score) || row.score < 0 || row.score > 100) return;
  const answers: Answers = {};
  if (dictionary(row.answers)) {
    for (const key of questions[id]) {
      const answer = row.answers[key];
      if (answer === 'EXCITED' || answer === 'UNSURE' || answer === 'NOT_NOW') answers[key] = answer;
    }
  }
  const hintCount = typeof row.hintCount === 'number' && Number.isInteger(row.hintCount) &&
    row.hintCount >= 0 && row.hintCount <= 3 && (row.hintCount > 0) === row.aiTriggered
    ? row.hintCount : undefined;
  const common = { hintCount, aiTriggered: row.aiTriggered, elapsedSeconds: 0, rapidClicksCount: 0 };
  let sub: LogisticsSubmission | QaSubmission;
  if (id === 'IND_LOG_COLDCHAIN') {
    const { allocation, estimatedDamageMillionVnd: estimate, invalidEstimateAtTimeout } = row;
    if (!dictionary(allocation) || !Object.values(allocation).every(dictionary) ||
        typeof invalidEstimateAtTimeout !== 'boolean' || (invalidEstimateAtTimeout && estimate !== null) ||
        (estimate !== null && (typeof estimate !== 'number' || estimate < 0 ||
          !Number.isSafeInteger(Math.round(estimate * 1e6))))) return;
    // The evaluator checks lot/resource keys, cell values, totals and capacity.
    sub = { ...common, editCount: 0, contingencyPlanText: '', invalidEstimateAtTimeout,
      allocation: allocation as LogisticsSubmission['allocation'], estimatedDamageMillionVnd: estimate };
  } else {
    const { flaggedNodes, flaggedOrders, releaseDecision, flowOpened } = row;
    if (!dictionary(flaggedNodes) || !dictionary(flaggedOrders) || typeof flowOpened !== 'boolean' ||
        (!flowOpened && Object.keys(flaggedNodes).length) ||
        (releaseDecision !== 'BLOCK_RELEASE' && releaseDecision !== 'APPROVE_RELEASE')) return;
    const scenario = IndustryRegistry.getQaScenario();
    for (const [key, category] of Object.entries(flaggedOrders)) {
      if (!scenario.orders.some(o => o.id === key) || !scenario.rules.some(r => r.id === category)) return;
    }
    for (const [key, reason] of Object.entries(flaggedNodes)) {
      if (!scenario.flowNodes.find(n => n.id === key)?.bugOptions.some(o => o.id === reason)) return;
    }
    sub = { ...common, bugReportNote: '', tabSwitchCount: 0, releaseDecision, flowOpened,
      flaggedNodes: flaggedNodes as QaSubmission['flaggedNodes'],
      flaggedOrders: flaggedOrders as QaSubmission['flaggedOrders'] };
  }
  const evaluation = 'allocation' in sub ? evaluateLogisticsMission(sub) : evaluateQaDataMission(sub);
  const score = evaluation.performance.score;
  if (score === null) return;
  if (score !== row.score) {
    // Only unversioned records from before group I can use the previous calculation.
    if (row.scoringVersion !== undefined) return;
    if (evaluation.missionId === 'IND_LOG_COLDCHAIN') {
      const p = evaluation.performance;
      const old = Math.round(0.50 * p.financial! + 0.35 * p.preservation! + 0.15 * p.delivery!);
      if (score !== old + 1 || row.score !== old) return;
    } else {
      if (!('flaggedOrders' in sub)) return;
      // Previously the first member was treated as a clean order unless
      // its duplicate tag was accepted on behalf of the second member.
      const orders = IndustryRegistry.getQaScenario().orders;
      const flags = sub.flaggedOrders;
      let exact = 0, partial = 0, falseAlarms = 0;
      for (const order of orders) {
        const pair = QA_DUPLICATE_PAIRS.find(ids => ids.includes(order.id));
        const transferred = pair && flags[pair[0]] === 'DUPLICATE_RECORD' &&
          (!flags[pair[1]] || flags[pair[1]] === 'DUPLICATE_RECORD');
        const tag = transferred ? (order.id === pair[1] ? 'DUPLICATE_RECORD' : null) : flags[order.id];
        if (!tag) continue;
        if (tag === order.expectedDefect) exact++;
        else if (order.expectedDefect) partial++;
        else falseAlarms++;
      }
      const bugs = evaluation.totalExpectedDataBugs;
      const data = detectionScore(exact, partial, falseAlarms, bugs, orders.length - bugs);
      const p = evaluation.performance;
      if (qaTotal(data, p.flow, !!p.decision, !!p.support).score !== row.score) return;
    }
  }
  return { evaluation, record: makeRecord(sub, score, answers) };
}

export function loadSession(): CareerSession {
  const session = emptySession();
  let data: unknown;
  try { data = JSON.parse(sessionStorage.getItem(sessionKey) ?? 'null'); }
  catch { return session; }
  if (!dictionary(data) || data.schemaVersion !== 1 || !dictionary(data.records)) return session;
  for (const { id } of IndustryRegistry.getAllIndustries()) {
    try {
      const result = replay(id, data.records[id]);
      if (!result) continue;
      session.profile = ScoringEngine.buildCompetencyProfile(result.evaluation, session.profile ?? undefined, result.record.answers);
      session.records[id] = result.record;
    } catch { /* A damaged mission must not invalidate the other result. */ }
  }
  if (session.profile) session.matched = ScoringEngine.rankPrograms(session.profile);
  const selected = data.selectedProgramId;
  if (typeof selected === 'string' && session.matched.some(match => match.program.id === selected)) {
    session.selectedProgramId = selected;
    session.isRevealed = data.revealedProgramId === selected;
  }
  return session;
}

export function removeSession() {
  try { sessionStorage.removeItem(sessionKey); return true; }
  catch { return false; }
}

export function saveSession({ records, selectedProgramId, isRevealed }: CareerSession) {
  try {
    sessionStorage.setItem(sessionKey, JSON.stringify({
      schemaVersion: 1, records, selectedProgramId, revealedProgramId: isRevealed ? selectedProgramId : null,
    }));
    return true;
  } catch {
    removeSession();
    return false;
  }
}

const qaGuideKey = 'lucidtask.qa.guide.v1';
export function resetQaGuide() {
  try { sessionStorage.removeItem(qaGuideKey); }
  catch { /* Legacy guide keys are ignored. */ }
}
