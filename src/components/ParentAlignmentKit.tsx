import { useState } from 'react';
import { CompetencyProfile, ProgramMatchResult } from '../types/state';
import { IndustryRegistry } from '../registry';
import { activities, levels, interestLabels, questions, skillLabel } from '../engine/ScoringEngine';
import CompetencyRadar from './CompetencyRadar';

interface Props {
  profile: CompetencyProfile;
  matchedPrograms: ProgramMatchResult[];
  selectedProgramId: string | null;
  onBackToBlindMatching: () => void;
  onResetSession: () => void;
}

export default function ParentAlignmentKit({profile, matchedPrograms, selectedProgramId, onBackToBlindMatching, onResetSession}: Props) {
  const [copyMessage, setCopyMessage] = useState('');
  const selected = matchedPrograms.find(item => item.program.id === selectedProgramId);
  const steps = profile.experiences.map(row => {
    const keys = questions[row.id];
    const liked = keys.filter(key => row.answers[key] === 'EXCITED');
    const level = (key: typeof keys[number]) => row.observations.find(o => o.activity === key)?.level ?? 'unknown';
    const target = liked.find(key => level(key) === 'unknown') ?? liked.find(key => level(key) !== 'strong') ?? liked[0];
    if (target) {
      if (level(target) === 'unknown') return `Con thích “${activities[target].label}” nhưng chưa đủ dữ liệu thực hành. Gia đình có thể cùng con thử lại hoạt động này.`;
      return (level(target) === 'strong' ? 'Cùng con thử một tình huống mới. ' : 'Cùng con luyện từng bước, chưa cần tính giờ. ') + activities[target].next;
    }
    const other = keys.find(key => row.answers[key] === 'UNSURE');
    if (other) return 'Nếu con muốn, gia đình có thể cùng thử. ' + activities[other].next;
    return keys.some(key => row.answers[key] === 'NOT_NOW')
      ? 'Hãy tôn trọng những việc con không thích và để con chọn hoạt động khác, dù kết quả ra sao.'
      : 'Con chưa chia sẻ sở thích. Hãy hỏi con muốn thử lại bước nào và vì sao.';
  });
  const copySummary = async () => {
    if (!selected) return;
    const summary = [
      'LucidTask · Kết quả tham khảo',
      'Đã trải nghiệm ' + profile.experiences.length + '/' + profile.total + ' nhiệm vụ',
      ...profile.experiences.flatMap(row => [
        IndustryRegistry.getIndustry(row.id).name + ' · ' + row.score + '/100',
        ...row.observations.map(item => {
          const answer = row.answers[item.activity];
          return [skillLabel(item.activity), levels[item.level], item.fact,
            activities[item.activity].skill ? 'Sở thích về “' + activities[item.activity].label + '”' : 'Sở thích',
            answer ? interestLabels[answer] : 'Chưa phản hồi'].join(' · ');
        }),
        ...row.evidence, row.advice,
      ]),
      'Gợi ý trải nghiệm tiếp theo', ...steps, selected.reason,
      selected.program.anonymous_profile.code_name,
      selected.program.revealed_profile.institution_name,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(summary);
      setCopyMessage('Đã sao chép tóm tắt.');
    } catch {
      setCopyMessage('Không thể sao chép. Bạn có thể lưu PDF.');
    }
  };
  return <div className="space-y-5 print:space-y-2">
    <div className="flex flex-wrap gap-3 no-print">
      <button className="btn-pill-outline" onClick={onBackToBlindMatching}>Quay lại chương trình</button>
      {selected && <button className="btn-pill-outline" onClick={copySummary}>Sao chép tóm tắt</button>}
      <span role="status">{copyMessage}</span>
      <button className="btn-pill-dark" onClick={() => window.print()}>In A4 / Lưu PDF</button>
      <button className="btn-pill-outline" onClick={onResetSession}>Chọn nhiệm vụ</button>
    </div>
    <h1 className="text-2xl font-black"><span className="hidden print:inline">LucidTask · </span>Báo cáo đồng thuận định hướng nghề nghiệp</h1>
    <p className="no-print">LucidTask — Báo cáo kết quả trải nghiệm nghề nghiệp</p>
    <CompetencyRadar profile={profile} />
    <section className="card-hairline page-break-inside-avoid space-y-2">
      <h2 className="font-black">Gợi ý trải nghiệm tiếp theo</h2>
      {steps.map((step,i) => <p key={profile.experiences[i].id}><strong>{profile.experiences[i].id === 'IND_QA_DATA' ? 'QA' : 'Logistics'}</strong> · {step}</p>)}
    </section>
    {selected && <section className="card-hairline space-y-2 text-sm page-break-inside-avoid">
      <h2 className="font-bold">Chương trình con chọn tìm hiểu</h2>
      <p>{selected.program.anonymous_profile.code_name} · {selected.program.revealed_profile.institution_name}</p>
      <p>{selected.reason}</p>
      <p>{selected.program.anonymous_profile.practical_project_example}</p>
      <p className="hidden print:block">Hãy xác minh thông tin đào tạo với trường.</p>
      <p className="no-print">Gia đình có thể cùng hỏi con thích bước nào nhất, điều gì còn khó và muốn thử gì tiếp theo. Hãy kiểm tra thông tin chương trình với trường trước khi quyết định.</p>
    </section>}
  </div>;
}
