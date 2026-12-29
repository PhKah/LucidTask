import { fleetCapacity, loadStatus, releaseEvidence, smallestTrip } from './MissionEvaluators';
import { IndustryRegistry } from '../registry';
import { Answers, CompetencyProfile, Experience, Observation, ProgramMatchResult } from '../types/state';
import { MissionEvaluationResult, MissionId } from '../types/mission';
import { ActivityInterest } from '../types/telemetry';
import { Activity, EducationalProgram } from '../types/program';

export const interestLabels = {
  EXCITED: 'Thích',
  UNSURE: 'Bình thường',
  NOT_NOW: 'Không thích',
};

type ActivityInfo = { label: string; skill?: string; next: string; axis?: 'C' | 'I' };
export const activities: Record<Activity, ActivityInfo> = {
  cost: { skill: 'Lựa chọn phương án tiết kiệm chi phí', label: 'So sánh chi phí giữa các phương án', axis: 'I', next: 'Lập bảng so sánh phí lưu kho với tiền phạt trễ của hai phương án.' },
  load: { label: 'Xếp hàng theo tải trọng', axis: 'C', next: 'Vẽ sơ đồ chia một lô hàng cho ba xe có sức chứa khác nhau.' },
  storage: { skill: 'Bảo quản hàng hóa', label: 'Tìm nguyên nhân hàng có thể bị hỏng', axis: 'I', next: 'Đối chiếu nhiệt độ và thời gian chờ của từng lô với sổ tay.' },
  schedule: { skill: 'Điều phối giao hàng đúng hạn', label: 'Điều phối chuyến khi lịch giao thay đổi', next: 'Lập lịch giao hàng và thử đổi chuyến khi một xe đến muộn.' },
  data: { label: 'Tìm bất thường trong bảng đơn hàng', axis: 'I', next: 'Soát từng cột ngày, thành tiền và các đơn trùng trong một bảng mẫu.' },
  flow: { label: 'Tìm nguyên nhân lỗi thanh toán', axis: 'I', next: 'Vẽ đường đi của tiền khi mã giảm lớn hơn giá đơn hoặc kho hết hàng.' },
  release: { label: 'Cân nhắc rủi ro trước khi mở bán', next: 'Ghi một lỗi, hậu quả với khách và lý do nên mở bán hay chờ sửa.' },
};

export const questions: Record<MissionId, Activity[]> = {
  IND_LOG_COLDCHAIN: ['cost', 'load', 'storage', 'schedule'],
  IND_QA_DATA: ['data', 'flow', 'release'],
};

export const skillLabel = (key: Activity) => activities[key].skill ?? activities[key].label;

export const levels = { unknown: 'Chưa đủ dữ liệu đánh giá', strong: 'Làm tốt trong ca này', partial: 'Đã thể hiện một phần', practice: 'Cần luyện thêm' };

export function guidance(item: Observation, answer?: ActivityInterest) {
  if (answer === 'NOT_NOW') return item.level === 'strong'
    ? 'Bạn đã làm tốt nhưng có thể chọn thử hoạt động khác.'
    : 'Bạn có thể tạm gác hoạt động này và thử một việc khác.';
  if (item.level === 'unknown') return 'Hãy thử hoạt động này trong một ca mới. ' + activities[item.activity].next;
  const next = activities[item.activity].next;
  if (answer !== 'EXCITED' || item.activity === 'cost' && item.level === 'strong') return next;
  return (item.level === 'strong' ? 'Vừa làm tốt vừa yêu thích. ' : 'Bạn thích và có thể luyện thêm. ') + next;
}

const loadLevels = { UNOBSERVED: 'unknown', PASS: 'strong', PARTIAL: 'partial', FAIL: 'practice' } as const;
const level = (value: number): Observation['level'] => value === 100 ? 'strong' : value > 0 ? 'partial' : 'practice';
const millions = (value: number) => (value / 1e6).toLocaleString('vi-VN');

export function hintUsage(count?: number) {
  return count === undefined ? 'Chưa có dữ liệu về số gợi ý đã dùng.' : `Đã sử dụng ${count}/3 gợi ý.`;
}

// MVP boundaries follow the scale of this task, not a percentage of the overall score.
const scenario = IndustryRegistry.getLogisticsScenario();
const smallestLot = Math.min(...scenario.lots.map(lot => lot.totalTons));

function observe(ev: MissionEvaluationResult, score: number, answers: Answers): Experience {
  const id = ev.missionId;
  const viewed = hintUsage(ev.hintCount);
  if (ev.missionId === 'IND_LOG_COLDCHAIN') {
    const p = ev.performance;
    const loads = ev.vehicleAudits.filter(row => scenario.resources.some(r => r.id === row.resourceId && r.category === 'AFTERNOON_VEHICLE'));
    const used = loads.filter(row => row.assignedTons > 0);
    const tons = used.reduce((sum, row) => sum + row.assignedTons, 0);
    const full = used.filter(row => row.assignedTons === row.maxCapacityTons).length;
    const shortfall = p.maxOnTimeTons - p.onTimeTons;
    const causes = ev.lotAudits.filter(lot => lot.spoiledTons).map(lot =>
      `${lot.name} hỏng ${lot.spoiledTons} tấn do ${lot.storageCauses.join(' và ')}.`);
    const saved = p.aiCostVnd - p.totalCostVnd;
    const difference = saved === 0 ? 'bằng phương án tham khảo'
      : `${saved > 0 ? 'thấp' : 'cao'} hơn phương án tham khảo ${millions(Math.abs(saved))} triệu`;
    return {
      id, score, answers, advice: viewed,
      evidence: [ev.estimateDifferenceVnd === null ? 'Chưa có dự toán hợp lệ để đối chiếu.'
        : ev.estimateDifferenceVnd === 0 ? 'Bạn dự toán đúng thiệt hại của phương án đã chọn theo đơn vị đồng.' +
          (ev.isOptimal ? '' : ' Hãy so sánh thêm để giảm tổng chi phí.')
        : `Dự toán thiệt hại lệch ${Math.abs(ev.estimateDifferenceVnd).toLocaleString('vi-VN')} đồng. Hãy kiểm tra tiền phạt trễ và giá trị hàng hỏng, không cộng phí vận hành.`],
      observations: [
        { activity: 'cost', level: ev.isOptimal ? 'strong' : saved >= 0 ? 'partial' : 'practice',
          fact: ev.isOptimal ? `Bạn chọn phương án có tổng chi phí thấp nhất, ${millions(p.totalCostVnd)} triệu đồng.`
            : `Tổng chi phí ${millions(p.totalCostVnd)} triệu đồng, ${difference}.` },
        { activity: 'load', level: loadLevels[loadStatus(tons)],
          fact: tons ? `Đã xếp ${tons}/${fleetCapacity} tấn lên ${used.length} xe chiều, ${full} xe đầy tải, không xe nào quá tải.` +
            (tons < fleetCapacity ? ` Còn chỗ cho ${fleetCapacity - tons} tấn. Thử phân bổ lại hàng đang chờ.` : '')
            : 'Bạn chưa sử dụng xe chiều nên chưa đủ dữ liệu để đánh giá khả năng xếp hàng lên xe.' },
        { activity: 'storage', level: !p.spoiledTons ? 'strong' : p.spoiledTons < smallestLot ? 'partial' : 'practice',
          fact: [`Bảo toàn ${p.intactTons}/${p.totalTons} tấn.`, ...causes].join(' ') },
        { activity: 'schedule', level: !shortfall ? 'strong' : shortfall <= smallestTrip ? 'partial' : 'practice',
          fact: `Giao đúng hạn ${p.onTimeTons} tấn hàng còn tốt trên mức khả thi ${p.maxOnTimeTons} tấn.` +
            (p.intactTons > p.onTimeTons ? ` Giao trễ ${p.intactTons - p.onTimeTons} tấn còn tốt.` : '') },
      ],
    };
  }
  const p = ev.performance;
  const exact = ev.flowAudits.filter(a => a.reasonCorrect).length;
  return {
    id, score, answers, advice: viewed,
    evidence: [],
    observations: [
      { activity: 'data', level: level(p.data),
        fact: `Phân loại đúng ${ev.dataBugsCaughtExact}/${ev.totalExpectedDataBugs} lỗi, lệch loại ${ev.dataBugsWrongCategory}, báo nhầm ${ev.dataFalsePositives} đơn.` },
      { activity: 'flow', level: ev.flowOpened === false ? 'unknown' : level(p.flow),
        fact: ev.flowOpened === false ? 'Chưa mở sơ đồ thanh toán trước khi hết giờ.'
          : `Đúng vị trí ${ev.flowBugsCaught}/${ev.totalExpectedFlowBugs} bước, đúng nguyên nhân ${exact}/${ev.totalExpectedFlowBugs}, bỏ sót ${ev.totalExpectedFlowBugs - ev.flowBugsCaught}, báo nhầm ${ev.flowFalsePositives} bước.` },
      { activity: 'release', level: p.support && !ev.flowFalsePositives ? 'strong' : p.decision ? 'partial' : 'practice',
        fact: p.support ? releaseEvidence(exact, ev.totalExpectedFlowBugs, ev.flowFalsePositives)
          : p.decision ? 'Chặn đúng nhưng chưa chỉ ra đúng nguyên nhân lỗi nghiêm trọng.'
            : exact ? 'Tìm đúng lỗi thanh toán nhưng vẫn duyệt mở bán.' : 'Duyệt khi còn rủi ro trừ tiền sai.' },
    ],
  };
}

// One documented focus per programme. Interest takes precedence. ID only stabilises display within a tie.
export function matchProgrammes(rows: Experience[], catalogue: EducationalProgram[]): ProgramMatchResult[] {
  const candidates = catalogue.map(program => {
    const key = program.activity;
    const row = key && rows.find(r => questions[r.id].includes(key));
    const observation = row?.observations.find(item => item.activity === key);
    const answer = key && row?.answers[key];
    const preference = answer === 'EXCITED' ? 2 : answer === 'UNSURE' ? 1 : answer === 'NOT_NOW' ? -1 : 0;
    const proof = observation ? { strong: 2, partial: 1, practice: 0, unknown: 0 }[observation.level] : 0;
    const group = preference === 2 ? 'Theo sở thích' : preference === 1 ? 'Tìm hiểu thêm' : 'Tham khảo';
    const reason = key && row
      ? [activities[key].label + ' · ' + (answer ? interestLabels[answer] : 'Chưa phản hồi') + '.',
        observation ? `${skillLabel(observation.activity)} · ${levels[observation.level]}. ${observation.fact}` : 'Chưa đủ bằng chứng thực hành.',
        key === 'cost' ? row.evidence[0] : '',
        answer === 'NOT_NOW' ? 'Bạn có thể chọn hoạt động khác.'
          : answer === 'EXCITED' && observation && observation.level !== 'strong' ? guidance(observation, answer) : '']
        .filter(Boolean).join(' ')
      : 'Danh mục tham khảo. Chưa có dữ liệu để liên hệ hoạt động.';
    return { program, group, reason, preference, proof };
  }).sort((a,b) => b.preference - a.preference || b.proof - a.proof || a.program.id.localeCompare(b.program.id));
  let rank = 0;
  return candidates.map(({ program, group, reason, preference, proof }, i) => {
    const prev = candidates[i - 1];
    if (!prev || prev.preference !== preference || prev.proof !== proof) rank = i + 1;
    return { program, group, reason, rank };
  });
}

export class ScoringEngine {
  static buildCompetencyProfile(ev: MissionEvaluationResult, previous?: CompetencyProfile, answers: Answers = {}): CompetencyProfile {
    const industries = IndustryRegistry.getAllIndustries();
    const latest = new Map(previous?.experiences.map(row => [row.id, row]));
    const score = ev.performance.score;
    if (score !== null && Number.isFinite(score)) latest.set(ev.missionId, observe(ev, score, answers));
    const riasec: CompetencyProfile['riasec'] = {};
    const experiences = industries.flatMap(ind => {
      const row = latest.get(ind.id);
      if (!row) return [];
      for (const key of questions[row.id]) {
        const axis = activities[key].axis;
        if (axis && row.answers[key] === 'EXCITED') (riasec[axis] ??= []).push(key);
      }
      return [row];
    });
    return {
      experiences, riasec, total: industries.length,
      average: experiences.length ? Math.round(experiences.reduce((sum, row) => sum + row.score, 0) / experiences.length) : null,
    };
  }

  static rankPrograms(profile: CompetencyProfile): ProgramMatchResult[] {
    return matchProgrammes(profile.experiences, profile.experiences.flatMap(row => IndustryRegistry.getPrograms(row.id)));
  }
}
