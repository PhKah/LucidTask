import { IndustryRegistry } from '../registry';
import { activities, guidance, interestLabels, levels, skillLabel } from '../engine/ScoringEngine';
import { CompetencyProfile, Experience } from '../types/state';
import { MissionId } from '../types/mission';

function Evidence({ row }: { row: Experience }) {
  return <article className="page-break-inside-avoid border border-black p-4 space-y-3 min-w-0">
    <h3 className="font-black text-base">{IndustryRegistry.getIndustry(row.id).name}</h3>
    <div className="flex items-center gap-3">
      Hiệu suất
      <div className="grow bg-neutral-200 h-2"><div className="bg-accent h-full" style={{width: row.score + '%'}} /></div>
      <strong>{row.score}/100</strong>
    </div>
    {row.observations.map(item => {
      const answer = row.answers[item.activity];
      return <section key={item.activity} className="border-t border-hairline pt-3 page-break-inside-avoid space-y-1">
        <h4 className="font-bold">{skillLabel(item.activity)}</h4>
        <div className="flex flex-wrap gap-2 text-xs font-bold">
          <span className="bg-soft-gray p-1">{levels[item.level]}</span>
          {activities[item.activity].skill && <span className="p-1">Sở thích · {activities[item.activity].label}</span>}
          <span className={answer === 'EXCITED' ? 'bg-accent p-1' : 'p-1'}>{answer ? interestLabels[answer] : 'Chưa phản hồi'}</span>
        </div>
        <p>{item.fact}</p>
        {item.activity === 'cost' && row.evidence.map(line => <p key={line}>{line}</p>)}
        <p className="text-neutral-700">{guidance(item, answer)}</p>
      </section>;
    })}
    {row.id !== 'IND_LOG_COLDCHAIN' && row.evidence.map(line => <p key={line}>{line}</p>)}
    <p>{row.advice}</p>
  </article>;
}

interface Props {
  profile: CompetencyProfile;
  recommendedNextMission?: { id: MissionId; name: string } | null;
  onStartRecommendedMission?: (id: MissionId) => void;
}

export default function CompetencyRadar({profile, recommendedNextMission: next, onStartRecommendedMission}: Props) {
  const liked = profile.experiences.flatMap(row => row.observations.filter(o => o.level !== 'unknown' && row.answers[o.activity] === 'EXCITED'));
  const names = (strong: boolean) => liked.filter(item => (item.level === 'strong') === strong)
    .map(item => skillLabel(item.activity)).join(' · ');
  return <section className="card-hairline space-y-4 text-sm leading-relaxed">
    <p className="font-bold">Đã trải nghiệm {profile.experiences.length}/{profile.total} nhiệm vụ</p>
    <h2 className="text-xl font-black">Năng lực thể hiện trong trải nghiệm</h2>
    {names(true) && <p><strong>Vừa thích vừa làm tốt</strong> · {names(true)}</p>}
    {names(false) && <p><strong>Thích và có thể luyện thêm</strong> · {names(false)}</p>}
    <div className="grid gap-4 md:grid-cols-2 print:block">
      {profile.experiences.map(row => <Evidence key={row.id} row={row} />)}
    </div>
    <section className="page-break-inside-avoid">
      <h3 className="font-bold">Sở thích RIASEC ban đầu</h3>
      {profile.riasec.C && <p>C · Tổ chức theo quy tắc — {profile.riasec.C.map(k => activities[k].label).join(', ')}.</p>}
      {profile.riasec.I && <p>I · Phân tích và điều tra — {profile.riasec.I.map(k => activities[k].label).join(', ')}.</p>}
      {!profile.riasec.C && !profile.riasec.I && <p>Chưa có hoạt động được chọn “Thích” có thể liên hệ rõ với một nhóm.</p>}
      <p>Chỉ ghi nhận hoạt động bạn thích. Quyết định mở bán và chọn chuyến được giữ riêng. Chưa đủ dữ liệu để xếp mã Holland hay đánh giá tính cách Big Five. Kết quả chỉ để tham khảo.</p>
    </section>
    {next && <button className="btn-pill-dark" onClick={() => onStartRecommendedMission?.(next.id)}>Thử thêm · {next.name}</button>}
  </section>;
}
