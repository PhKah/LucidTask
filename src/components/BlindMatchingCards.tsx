import React from 'react';
import { Lock, Unlock, Sparkles, Building2, CheckCircle2, ArrowRight } from 'lucide-react';
import confetti from 'canvas-confetti';
import { ProgramMatchResult } from '../types/state';

interface BlindMatchingCardsProps {
  matchedPrograms: ProgramMatchResult[];
  selectedProgramId: string | null;
  onSelectProgram: (programId: string) => void;
  isRevealed: boolean;
  onReveal: () => void;
  onProceedToReport: () => void;
}

const GREEK_LABELS = ['ALPHA', 'BETA', 'GAMMA', 'DELTA', 'EPSILON', 'ZETA', 'ETA', 'THETA'];

export const BlindMatchingCards: React.FC<BlindMatchingCardsProps> = ({
  matchedPrograms,
  selectedProgramId,
  onSelectProgram,
  isRevealed,
  onReveal,
  onProceedToReport,
}) => {

  const previouslyRevealed = React.useRef(isRevealed);
  React.useEffect(() => {
    if (isRevealed && !previouslyRevealed.current && selectedProgramId) {
      document.getElementById(selectedProgramId)?.scrollIntoView?.({block:'start'});
    }
    previouslyRevealed.current = isRevealed;
  }, [isRevealed, selectedProgramId]);

  const handleTriggerReveal = () => {
    try {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch {
      // Ignore in environments without canvas
    }
    onReveal();
  };


  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header Banner */}
      <div className="card-hairline">
        <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span className="eyebrow-marker" />
            <span className="text-xs font-bold uppercase tracking-widest text-muted-gray">
              GỢI Ý THEO HOẠT ĐỘNG ĐÃ THỬ</span>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold border border-hairline bg-soft-gray rounded-[18px]">
            {isRevealed ? (
              <>
                <Unlock className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700 font-black">DANH TÍNH ĐÃ MỞ KHÓA</span>
              </>
            ) : (
              <>
                <Lock className="w-3.5 h-3.5 text-accent" />
                <span className="text-black font-black">CHẾ ĐỘ ẨN DANH (BLIND MODE)</span>
              </>
            )}
          </div>
        </div>

        <h2 className="text-2xl font-black uppercase tracking-tight text-black mb-2">
          {isRevealed
            ? 'Danh Tính Cơ Sở Đào Tạo Bạn Đang Khám Phá'
            : 'Các Chương Trình Đào Tạo Tham Khảo (Đã Che Tên Trường)'}
        </h2>
        <p className="text-xs text-muted-gray leading-relaxed max-w-3xl">
          {isRevealed
            ? 'Hãy kiểm tra thông tin đào tạo trực tiếp với trường.'
            : 'Ưu tiên Thích, Bình thường, Chưa phản hồi rồi Không thích. Trong mỗi nhóm, xét bằng chứng thực hành. Các thẻ đồng hạng có cùng mức ưu tiên. Khi chưa có phản hồi, thẻ chỉ để tham khảo. Chọn một thẻ để mở tên trường.'}
        </p>
      </div>

      {/* Programme cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {matchedPrograms.map((item, index) => {
          const { program, reason } = item;
          const isSelected = selectedProgramId === program.id;
          const labelCode = GREEK_LABELS[index] || `CHƯƠNG TRÌNH #${index + 1}`;

          return (
            <div
              id={program.id}
              key={program.id}
              className={`card-hairline scroll-mt-16 min-w-0 break-words flex flex-col justify-between transition-all bg-white relative ${
                isSelected
                  ? 'border-2 border-black shadow-md ring-1 ring-black'
                  : 'border border-hairline hover:border-gray-400'
              }`}
            >
              {/* Top Meta Header */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs tabular-nums font-black text-muted-gray uppercase tracking-widest">
                    THẺ {labelCode}
                  </span>

                  <div className="flex items-center gap-1 bg-accent/10 border border-accent/30 text-black px-2 py-0.5 rounded tabular-nums text-xs font-black">
                    <Sparkles className="w-3 h-3 text-accent" />
                    <span>{item.group}</span>
                  </div>
                </div>
                {matchedPrograms.some(other => other !== item && other.rank === item.rank) &&
                  <p className="text-xs font-semibold">Đồng hạng {item.rank}</p>}
                <p className="mb-3 text-sm">{reason}</p>
                {/* Identity: Blind vs. Revealed */}
                {isRevealed ? (
                  <div className="mb-4 pb-3 border-b border-hairline animate-fadeIn">
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <Building2 className="w-4 h-4 text-accent flex-shrink-0" />
                      <h3 className="font-black text-base text-black uppercase leading-snug">
                        {program.revealed_profile.institution_name}
                      </h3>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap text-xs">
                      <span className="text-muted-gray">
                        {program.revealed_profile.campus_location}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="mb-4 pb-3 border-b border-hairline">
                    <p className="text-sm font-bold">{program.anonymous_profile.industry_cluster}</p>
                    <p className="text-xs text-muted-gray italic">
                      {program.anonymous_profile.focus_headline}
                    </p>
                  </div>
                )}

                {/* Core Curriculum Pillars (Always visible) */}
                <div className="space-y-2 mb-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-black block">
                    3 Trụ Cột Đào Tạo Cốt Lõi:
                  </span>
                  <ul className="space-y-1.5 text-xs text-gray-700">
                    {program.anonymous_profile.core_curriculum_pillars.map((pillar, pIdx) => (
                      <li key={pIdx} className="flex items-start gap-1.5 leading-tight">
                        <span className="text-accent font-black">•</span>
                        <span>{pillar}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Practical Capstone Project */}
                <div className="bg-soft-gray p-3 border border-hairline mb-4 rounded-none text-xs">
                  <span className="font-bold text-black uppercase text-xs block mb-1">
                    Đồ Án Tốt Nghiệp Tiêu Biểu:
                  </span>
                  <p className="text-xs text-muted-gray leading-normal">
                    {program.anonymous_profile.practical_project_example}
                  </p>
                </div>

                {isRevealed && <p className="my-3 font-bold">{program.anonymous_profile.code_name}</p>}
              </div>

              {/* Bottom Card Action */}
              <div className="pt-4 border-t border-hairline">
                <button
                  aria-pressed={isSelected}
                  onClick={() => onSelectProgram(program.id)}
                  className={`w-full text-xs py-2 rounded-[18px] font-bold transition-all flex items-center justify-center gap-1.5 ${
                    isSelected
                      ? 'bg-black text-white'
                      : 'bg-white text-black border border-black hover:bg-neutral-50'
                  }`}
                >
                  {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-accent" />}
                  <span>{isSelected ? 'ĐÃ CHỌN CHƯƠNG TRÌNH NÀY' : 'CHỌN CHƯƠNG TRÌNH NÀY'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Central Unlock Bar & Next Step Action */}
      <div className="card-hairline bg-soft-gray p-6 text-center space-y-4 border border-hairline">
        {!isRevealed ? (
          <div className="max-w-xl mx-auto space-y-4">
            <p className="text-xs text-muted-gray leading-relaxed">
              Chọn một thẻ dựa trên hoạt động bạn muốn thử. Thông tin chương trình trong demo chỉ mang tính minh họa.
            </p>

            <button
              disabled={!selectedProgramId}
              onClick={handleTriggerReveal}
              className="btn-pill-dark text-sm px-8 py-3.5 bg-black hover:bg-neutral-800 text-white shadow-lg mx-auto"
            >
              <Unlock className="w-4 h-4 mr-2 text-accent" />
              <span>MỞ KHÓA DANH TÍNH CƠ SỞ ĐÀO TẠO</span>
            </button>
          </div>
        ) : (
          <div className="max-w-xl mx-auto space-y-4 animate-fadeIn">
            <div className="flex items-center justify-center gap-2 text-emerald-700 text-sm font-black uppercase">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <span>Danh Tính Đã Lộ Diện — Sẵn Sàng Đối Thoại Gia Đình</span>
            </div>

            <p className="text-xs text-muted-gray leading-relaxed">
              Xem lại kết quả của bạn và chương trình đã chọn cùng gia đình.
            </p>

            <button
              onClick={onProceedToReport}
              className="btn-pill-dark text-sm px-8 py-3.5 bg-black hover:bg-neutral-800 text-white shadow-lg mx-auto group"
            >
              <span>TIẾN VÀO BÁO CÁO ĐỒNG THUẬN GIA ĐÌNH</span>
              <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default BlindMatchingCards;

