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

type ActivityInfo = { label: string; next: string; axis?: 'C' | 'I' };
export const activities: Record<Activity, ActivityInfo> = {
  cost: { label: 'So sánh chi phí giữa các phương án', axis: 'I', next: 'Lập bảng so sánh phí lưu kho với tiền phạt trễ của hai phương án.' },
  load: { label: 'Xếp hàng theo tải trọng', axis: 'C', next: 'Vẽ sơ đồ chia một lô hàng cho ba xe có sức chứa khác nhau.' },
  storage: { label: 'Tìm nguyên nhân hàng có thể bị hỏng', axis: 'I', next: 'Đối chiếu nhiệt độ và thời gian chờ của từng lô với sổ tay.' },
  schedule: { label: 'Điều phối chuyến khi lịch giao thay đổi', next: 'Lập lịch giao hàng và thử đổi chuyến khi một xe đến muộn.' },
  data: { label: 'Tìm bất thường trong bảng đơn hàng', axis: 'I', next: 'Soát từng cột ngày, thành tiền và các đơn trùng trong một bảng mẫu.' },
  flow: { label: 'Tìm nguyên nhân lỗi thanh toán', axis: 'I', next: 'Vẽ đường đi của tiền khi mã giảm lớn hơn giá đơn hoặc kho hết hàng.' },
  release: { label: 'Cân nhắc rủi ro trước khi mở bán', next: 'Ghi một lỗi, hậu quả với khách và lý do nên mở bán hay chờ sửa.' },
};

export const questions: Record<MissionId, Activity[]> = {
  IND_LOG_COLDCHAIN: ['cost', 'load', 'storage', 'schedule'],
  IND_QA_DATA: ['data', 'flow', 'release'],
};

export const levels = { strong: 'Làm tốt trong ca này', partial: 'Đã thể hiện một phần', practice: 'Cần luyện thêm' };

export function guidance(item: Observation, answer?: ActivityInterest) {
  if (answer === 'NOT_NOW') return item.level === 'strong'
    ? 'Bạn đã làm tốt nhưng có thể chọn thử hoạt động khác.'
    : 'Bạn có thể tạm gác hoạt động này và thử một việc khác.';
  const lead = answer === 'EXCITED'
    ? item.level === 'strong' ? 'Vừa làm tốt vừa yêu thích. ' : 'Bạn thích và có thể luyện thêm. '
    : '';
  return lead + activities[item.activity].next;
}

const level = (value: number): Observation['level'] => value === 100 ? 'strong' : value > 0 ? 'partial' : 'practice';
const millions = (value: number) => (value / 1e6).toLocaleString('vi-VN');

export function hintUsage(count?: number) {
  return count === undefined ? 'Chưa có dữ liệu về số gợi ý đã dùng.' : `Đã sử dụng ${count}/3 gợi ý.`;
}

function observe(ev: MissionEvaluationResult, score: number, answers: Answers): Experience {
  const id = ev.missionId;
  const viewed = hintUsage(ev.hintCount);
  if (ev.missionId === 'IND_LOG_COLDCHAIN') {
    const p = ev.performance;
    const saved = p.aiCostVnd - p.totalCostVnd;
    const difference = saved === 0 ? 'bằng phương án tham khảo'
      : `${saved > 0 ? 'thấp' : 'cao'} hơn phương án tham khảo ${millions(Math.abs(saved))} triệu`;
    return {
      id, score, answers, advice: viewed,
      evidence: [ev.estimateDifferenceVnd === null ? 'Chưa có dự toán hợp lệ để đối chiếu.'
        : `Dự toán thiệt hại lệch ${Math.abs(ev.estimateDifferenceVnd).toLocaleString('vi-VN')} đồng.`],
      observations: [
        { activity: 'cost', level: ev.isOptimal ? 'strong' : saved >= 0 ? 'partial' : 'practice',
          fact: `Tổng chi phí ${millions(p.totalCostVnd)} triệu đồng, ${difference}.` },
        { activity: 'load', level: 'strong', fact: `Đã xếp đủ ${p.totalTons} tấn, không vượt tải xe hay kho.` },
        { activity: 'storage', level: p.spoiledTons === 0 ? 'strong' : p.intactTons ? 'partial' : 'practice',
          fact: `Bảo toàn ${p.intactTons}/${p.totalTons} tấn.` + ev.lotAudits.filter(l => l.spoiledTons)
            .map(l => ` ${l.name} hỏng ${l.spoiledTons} tấn.`).join('') },
        { activity: 'schedule', level: p.onTimeTons === p.maxOnTimeTons ? 'strong' : p.onTimeTons ? 'partial' : 'practice',
          fact: `Giao đúng hạn ${p.onTimeTons} tấn trên mức tối đa ${p.maxOnTimeTons} tấn của ca.` },
      ],
    };
  }
  const p = ev.performance;
  const exact = ev.flowAudits.filter(a => a.reasonCorrect).length;
  return {
    id, score, answers, advice: viewed,
    evidence: ev.flowOpened === false ? ['Chưa mở sơ đồ thanh toán trước khi hết giờ. Chưa đủ dữ liệu đánh giá phần này.'] : [],
    observations: [
      { activity: 'data', level: level(p.data),
        fact: `Phân loại đúng ${ev.dataBugsCaughtExact}/${ev.totalExpectedDataBugs} lỗi, lệch loại ${ev.dataBugsWrongCategory}, báo nhầm ${ev.dataFalsePositives} đơn.` },
      ...(ev.flowOpened === false ? [] : [{ activity: 'flow' as const, level: level(p.flow),
        fact: `Đúng nguyên nhân ${exact}/${ev.totalExpectedFlowBugs} lỗi, bỏ sót ${ev.totalExpectedFlowBugs - ev.flowBugsCaught}, báo nhầm ${ev.flowFalsePositives} bước.` }]),
      { activity: 'release', level: p.support ? 'strong' : p.decision ? 'partial' : 'practice',
        fact: p.support ? 'Đã chặn mở bán và chỉ ra đúng nguyên nhân lỗi nghiêm trọng.'
          : p.decision ? 'Chặn đúng nhưng chưa chỉ ra đúng nguyên nhân lỗi nghiêm trọng.'
            : exact ? 'Tìm đúng lỗi thanh toán nhưng vẫn duyệt mở bán.' : 'Duyệt khi còn rủi ro trừ tiền sai.' },
    ],
  };
}

// One documented focus per programme. Missing and negative answers get no priority boost.
export function matchProgrammes(rows: Experience[], catalogue: EducationalProgram[]): ProgramMatchResult[] {
  const candidates = catalogue.map(program => {
    const key = program.activity;
    const row = key && rows.find(r => questions[r.id].includes(key));
    const observation = row?.observations.find(item => item.activity === key);
    const answer = key && row?.answers[key];
    const preference = answer === 'EXCITED' ? 2 : answer === 'UNSURE' ? 1 : 0;
    const proof = observation ? { strong: 3, partial: 2, practice: 1 }[observation.level] : 0;
    const group = preference === 2 ? 'Theo sở thích' : preference === 1 ? 'Tìm hiểu thêm' : 'Tham khảo';
    const reason = key && row
      ? [activities[key].label + ' · ' + (answer ? interestLabels[answer] : 'Chưa phản hồi') + '.',
        observation?.fact ?? 'Chưa đủ bằng chứng thực hành.',
        answer === 'NOT_NOW' ? 'Bạn có thể chọn hoạt động khác.'
          : answer === 'EXCITED' && observation && observation.level !== 'strong' ? activities[key].next : '']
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
