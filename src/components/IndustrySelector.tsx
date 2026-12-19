import React, { useState } from 'react';
import {
  ArrowRight,
  Clock,
  CheckCircle2,
  Truck,
  Bug,
  Compass,
  X,
  BarChart3,
  RotateCcw,
} from 'lucide-react';
import { IndustryRegistry } from '../registry/index';
import {
  FAKE_DOOR_INDUSTRIES,
  FakeDoorIndustry,
  getFakeDoorCounts,
  recordFakeDoorClick,
  resetFakeDoorCounts,
} from '../registry/fakeDoors';
import { telemetryBus } from '../engine/TelemetryBus';
import { MissionId } from '../types/mission';

interface IndustrySelectorProps {
  onSelectMission: (missionId: MissionId) => void;
  completedMissionIds?: MissionId[];
}

export const IndustrySelector: React.FC<IndustrySelectorProps> = ({
  onSelectMission,
  completedMissionIds = [],
}) => {
  const industries = IndustryRegistry.getAllIndustries();
  const [fakeDoorCounts, setFakeDoorCounts] = useState<Record<string, number>>(() =>
    getFakeDoorCounts()
  );
  const [activeFakeDoor, setActiveFakeDoor] = useState<FakeDoorIndustry | null>(null);
  const [showStatsDrawer, setShowStatsDrawer] = useState<boolean>(false);

  const handleFakeDoorClick = (item: FakeDoorIndustry) => {
    const updated = recordFakeDoorClick(item.code);
    setFakeDoorCounts(updated);
    setActiveFakeDoor(item);

    telemetryBus.publish('fake_door_clicked', {
      industry_code: item.code,
      industry_name: item.name,
      total_clicks_for_industry: updated[item.code] || 1,
    });
  };

  const totalFakeDoorClicks = Object.values(fakeDoorCounts).reduce((sum, n) => sum + n, 0);

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Focused Pain-Point Hook (Tier 1: Zero decorative filler boxes) */}
      <section className="bg-white border-2 border-black p-6 sm:p-7 space-y-3">
        <div className="flex items-center gap-2">
          <span className="eyebrow-marker" />
          <span className="text-xs font-black uppercase tracking-widest text-muted-gray">
            THỬ ÁP LỰC NGHỀ THẬT — KHÔNG TRẮC NGHIỆM, KHÔNG CẦN KIẾN THỨC NỀN
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-black leading-tight">
          Nếm Thử 1 Ca Làm Việc Thật Trước Khi Chọn Nguyện Vọng Đại Học
        </h1>

        <p className="text-sm text-neutral-800 leading-relaxed max-w-3xl">
          Đừng đánh cược 4 năm học phí vào những mô tả ngành trên giấy. Chọn 1 nhiệm vụ bên dưới để trực tiếp điều phối hàng lạnh hoặc săn lỗi dữ liệu — sớm biết mình <strong>thực sự hợp nghề</strong> hay <strong>cần loại trừ sớm</strong>, và xem bạn có tỉnh táo hơn đề xuất của <strong>AI Co-pilot</strong> không.
        </p>
      </section>

      {/* 2 Flagship Active Missions */}
      <section className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-accent inline-block" />
            <h2 className="text-sm font-black uppercase tracking-wider text-black">
              2 Ca Trực Đang Mở Trải Nghiệm Ngay
            </h2>
          </div>
          {completedMissionIds.length > 0 && (
            <span className="text-xs font-mono font-black bg-black text-white px-2.5 py-1">
              ĐÃ HOÀN THÀNH: {completedMissionIds.length} / 2
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {industries.map(ind => {
            const isLogistics = ind.id === 'IND_LOG_COLDCHAIN';
            const isCompleted = completedMissionIds.includes(ind.id);

            return (
              <div
                key={ind.id}
                className="bg-white border-2 border-black p-5 hover:border-accent transition-colors flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[10px] font-black bg-accent text-black px-2 py-0.5 border border-black uppercase tracking-wider">
                      {ind.shortTag}
                    </span>
                    <div className="flex items-center gap-1 text-xs font-mono font-bold text-black">
                      <Clock className="w-3.5 h-3.5 text-live-red" />
                      <span>{ind.durationLabel}</span>
                    </div>
                  </div>

                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 bg-night-navy text-accent border border-black flex items-center justify-center flex-shrink-0">
                        {isLogistics ? <Truck className="w-5 h-5" /> : <Bug className="w-5 h-5" />}
                      </div>
                      <h3 className="text-lg font-black uppercase text-black leading-tight">
                        {ind.name}
                      </h3>
                    </div>

                    {isCompleted && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-black text-black bg-soft-gray px-2 py-0.5 border border-black flex-shrink-0">
                        <CheckCircle2 className="w-3 h-3 text-accent" />
                        ĐÃ XONG
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-neutral-800 leading-relaxed mb-4">
                    {ind.headline}
                  </p>

                  <div className="flex items-center gap-1.5 text-[11px] font-mono text-muted-gray mb-5">
                    <Compass className="w-3.5 h-3.5 text-accent flex-shrink-0" />
                    <span>{ind.riasecFocusLabel}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectMission(ind.id)}
                  className="btn-pill-dark w-full justify-between text-xs py-3"
                >
                  <span>
                    {isLogistics
                      ? 'VÀO BẢNG ĐIỀU PHỐI LOGISTICS'
                      : 'VÀO TRẠM SĂN LỖI QA & DỮ LIỆU'}
                  </span>
                  <ArrowRight className="w-4 h-4 ml-2 text-accent group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5 Clickable Fake Door Cards (Hypothesis H4 — Expansion Demand Validation) */}
      <section className="space-y-3 pt-2 border-t border-hairline">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h2 className="text-xs font-black uppercase tracking-wider text-black">
              Ngành Bạn Quan Tâm Chưa Có Ở Trên? Bấm Bình Chọn Mở Sớm:
            </h2>
            <p className="text-[11px] text-muted-gray">
              Mỗi lượt bấm giúp nhóm ưu tiên xây dựng đúng ngành học sinh cần nhất ở đợt tiếp theo.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowStatsDrawer(prev => !prev)}
            className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold text-muted-gray hover:text-black border border-hairline hover:border-black px-2.5 py-1 bg-white"
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Thống kê H4 ({totalFakeDoorClicks})</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {FAKE_DOOR_INDUSTRIES.map(item => {
            const clicks = fakeDoorCounts[item.code] || 0;
            return (
              <button
                key={item.code}
                type="button"
                data-testid={`fake-door-${item.code}`}
                onClick={() => handleFakeDoorClick(item)}
                className="text-left bg-soft-gray hover:bg-white border border-black p-3.5 transition-colors flex flex-col justify-between gap-2 group"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[10px] font-mono font-bold uppercase text-muted-gray">
                      ĐANG PHÁT TRIỂN
                    </span>
                    <span className="text-[10px] font-mono font-black text-black">
                      {item.riasecTag}
                    </span>
                  </div>
                  <div className="text-xs font-black text-black group-hover:text-accent transition-colors">
                    {item.name}
                  </div>
                  <p className="text-[11px] text-muted-gray leading-snug">
                    {item.frictionPreview}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-hairline text-[10px] font-black uppercase text-black">
                  <span>Bình chọn mở sớm</span>
                  {clicks > 0 && <span className="font-mono text-accent">+{clicks}</span>}
                </div>
              </button>
            );
          })}
        </div>

        {/* Compact H4 Stats Panel for ĐMST Facilitators */}
        {showStatsDrawer && (
          <div
            data-testid="fake-door-stats-panel"
            className="bg-white border-2 border-black p-4 space-y-3 animate-fadeIn"
          >
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-hairline">
              <span className="text-xs font-black uppercase text-black">
                Bảng Đếm Nhu Cầu Mở Rộng Ngành (Fake Door — H4)
              </span>
              <button
                type="button"
                onClick={() => setFakeDoorCounts(resetFakeDoorCounts())}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-live-red hover:underline"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Đặt lại số đếm</span>
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
              {FAKE_DOOR_INDUSTRIES.map(item => (
                <div key={item.code} className="p-2 bg-soft-gray border border-hairline">
                  <div className="font-bold text-[11px] text-black truncate">{item.name}</div>
                  <div className="font-mono font-black text-sm text-black mt-0.5">
                    {fakeDoorCounts[item.code] || 0} lượt
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Fake Door Modal: Confirm Vote & Invite to Try 1 of the 2 Active Missions */}
      {activeFakeDoor && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Đã ghi nhận ngành ${activeFakeDoor.name}`}
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setActiveFakeDoor(null)}
        >
          <div
            className="bg-white border-2 border-black shadow-[6px_6px_0px_0px_#000] max-w-md w-full p-5 space-y-4"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b-2 border-black">
              <div>
                <span className="text-[10px] font-black uppercase bg-accent text-black px-2 py-0.5 border border-black">
                  ĐÃ GHI NHẬN LƯỢT BÌNH CHỌN (H4)
                </span>
                <h3 className="text-lg font-black uppercase text-black mt-2">
                  {activeFakeDoor.name}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Đóng thông báo"
                onClick={() => setActiveFakeDoor(null)}
                className="p-1 border border-transparent hover:border-black"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-neutral-800 leading-relaxed">
              Nhiệm vụ mô phỏng cho ngành <strong>{activeFakeDoor.name}</strong> đang được xây dựng. Trong lúc chờ bản chính thức, mời bạn thử trải nghiệm cơ chế mô phỏng thật của LucidTask qua 1 trong 2 ca trực đã mở sẵn:
            </p>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  setActiveFakeDoor(null);
                  onSelectMission('IND_LOG_COLDCHAIN');
                }}
                className="btn-pill-dark w-full justify-between text-xs py-2.5"
              >
                <span>Thử ca trực Logistics Chuỗi Lạnh</span>
                <ArrowRight className="w-4 h-4 text-accent" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveFakeDoor(null);
                  onSelectMission('IND_QA_DATA');
                }}
                className="btn-pill-outline w-full justify-between text-xs py-2.5"
              >
                <span>Thử trạm Săn lỗi QA &amp; Dữ liệu</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default IndustrySelector;
