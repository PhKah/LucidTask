import React from 'react';
import { ArrowRight, Clock, ShieldCheck, Briefcase, AlertCircle, ArrowLeft } from 'lucide-react';
import { LogisticsScenario, QaDataScenario } from '../../types/mission';

interface MissionBriefingProps {
  scenario: LogisticsScenario | QaDataScenario;
  onStartMission: () => void;
  onBack: () => void;
}

export const MissionBriefing: React.FC<MissionBriefingProps> = ({
  scenario,
  onStartMission,
  onBack,
}) => {
  const isLogistics = scenario.missionId === 'IND_LOG_COLDCHAIN';

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fadeIn">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-gray hover:text-black transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Quay lại Chọn Nhiệm Vụ</span>
      </button>

      <div className="bg-white border-2 border-black shadow-[6px_6px_0px_0px_#000] p-6 sm:p-8 space-y-6">
        {/* Top Meta */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b-2 border-black">
          <div className="flex items-center gap-2">
            <span className="bg-accent text-black border border-black px-2.5 py-0.5 text-xs font-black uppercase tracking-wider">
              {isLogistics ? 'NHIỆM VỤ 01 • LOGISTICS CHUỖI LẠNH' : 'NHIỆM VỤ 02 • QA & LÀM SẠCH DỮ LIỆU'}
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs tabular-nums font-bold text-black">
            <span className="inline-flex items-center gap-1 bg-soft-gray border border-black px-2.5 py-1">
              <Clock className="w-3.5 h-3.5 text-live-red" />
              <span>{scenario.durationMinutes} PHÚT</span>
            </span>
            <span className="bg-night-navy text-white px-2.5 py-1">
              GIỜ MÔ PHỎNG: {scenario.currentClock}
            </span>
          </div>
        </div>

        {/* Title & Role */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-muted-gray uppercase">
            <Briefcase className="w-4 h-4 text-accent" />
            <span>Vai trò nhập vai: {scenario.roleTitle}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-black leading-tight">
            {scenario.title}
          </h1>
        </div>

        {/* Context Story */}
        <div className="bg-soft-gray border-l-4 border-black p-4 space-y-2">
          <div className="text-xs font-black uppercase tracking-wider text-live-red flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>Tình Huống Sự Cố Khẩn Cấp</span>
          </div>
          <p className="text-sm text-neutral-900 leading-relaxed">{scenario.contextStory}</p>
          <p className="text-sm">Gửi thủ công cần giải trình ít nhất 10 ký tự và có chữ cái. Hết giờ, hệ thống tự nộp cả khi chưa viết xong. {isLogistics
            ? 'Chỉ công nhận khi phân bổ đủ hàng và không quá tải.'
            : 'Nếu đã chọn quyết định, bài vẫn được chấm dù chưa mở sơ đồ. Chưa quyết định thì chưa có điểm.'}</p>
          <p className="text-sm font-bold">Trợ lý AI mô phỏng chỉ đưa ra gợi ý có sẵn. Bạn tự kiểm tra và {isLogistics ? 'xếp từng lô hàng.' : 'đánh dấu lỗi rồi quyết định có mở bán hay không.'}</p>
        </div>

        {/* 3 Actionable Objectives */}
        <div className="space-y-3">
          <h2 className="text-xs font-black uppercase tracking-wider text-black">
            3 Đầu Việc Bạn Cần Trực Tiếp Thực Hiện:
          </h2>
          <div className="space-y-2.5">
            {scenario.objectives.map((obj, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3 p-3 bg-white border border-black text-xs sm:text-sm text-neutral-800"
              >
                <span className="w-6 h-6 bg-black text-white tabular-nums font-black text-xs flex items-center justify-center flex-shrink-0">
                  0{idx + 1}
                </span>
                <span className="leading-relaxed">{obj}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Micro-Scaffolding Operating Note */}
        <div className="bg-amber-50 border border-black p-4 flex items-start gap-3 text-xs text-neutral-900">
          <ShieldCheck className="w-5 h-5 text-black flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-black uppercase">Lưu ý trước khi vào bàn làm việc:</div>
            <p className="leading-relaxed">
              {isLogistics
                ? 'Xem khối lượng và nhiệt độ trên thẻ lô hàng. Sổ tay nghiệp vụ ở đầu bảng có thời hạn và mức thiệt hại. Kiểm tra cảnh báo tại xe, kho và bãi chờ trước khi chốt lệnh ở cuối bảng.'
                : 'Không cần biết lập trình. Mở cả hai bảng trước khi gửi. Dùng cùng một nhãn cho số điện thoại sai và địa chỉ bị bỏ trống.'}
            </p>
            <div className="pt-1.5 mt-1.5 border-t border-amber-300 text-xs text-neutral-800 flex flex-wrap gap-x-4 gap-y-1">
              {isLogistics ? (
                <>
                  <span><strong>Giải mã nhanh:</strong></span>
                  <span>• <strong>Phạt trễ (SLA)</strong> = Tiền phạt giao hàng sau giờ hẹn (18:00)</span>
                  <span>• <strong>Cấp đông sâu (-18°C)</strong> = Giữ đông cứng hoàn toàn</span>
                </>
              ) : (
                <>
                  <span><strong>Giải mã nhanh:</strong></span>
                  <span>• <strong>Release</strong> = Mở bán tính năng trên web cho khách</span>
                  <span>• <strong>Lỗi logic</strong> = Sai quy trình tính tiền / hoàn tiền</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Start Button */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-xs tabular-nums text-muted-gray">
            {isLogistics
              ? 'Chuyến tăng cường tiếp theo: 03:30 sáng mai → 06:00 Hà Nội'
              : 'Mốc khóa bản phát hành Flash-Sale: 20:00 hôm nay'}
          </span>
          <button
            onClick={onStartMission}
            className="btn-pill-dark text-sm px-8 py-3.5 bg-black text-white hover:bg-neutral-800 w-full sm:w-auto group"
          >
            <span>VÀO BÀN LÀM VIỆC NGAY</span>
            <ArrowRight className="w-4 h-4 ml-2 text-accent group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default MissionBriefing;
